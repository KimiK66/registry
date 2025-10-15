from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.utils import secure_filename
import os
import pytesseract
from PIL import Image
import re
from decimal import Decimal

app = Flask(__name__)
CORS(app)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///expenses.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

db = SQLAlchemy(app)

# Ensure upload folder exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Common expense categories
EXPENSE_CATEGORIES = [
    'Travel',
    'Meals & Entertainment',
    'Office Supplies',
    'Accommodation',
    'Transportation',
    'Software & Subscriptions',
    'Training & Development',
    'Client Meetings',
    'Marketing',
    'Other'
]

# Models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    role = db.Column(db.String(50), nullable=False)  # 'employee', 'manager', 'finance_manager'
    manager_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'role': self.role,
            'manager_id': self.manager_id
        }

class Expense(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    category = db.Column(db.String(100), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    currency = db.Column(db.String(10), default='USD')
    description = db.Column(db.Text, nullable=False)
    receipt_path = db.Column(db.String(500), nullable=True)
    date = db.Column(db.DateTime, nullable=False)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(50), default='pending_manager')  # pending_manager, pending_finance, approved, rejected
    manager_approval_date = db.Column(db.DateTime, nullable=True)
    finance_approval_date = db.Column(db.DateTime, nullable=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    
    user = db.relationship('User', backref='expenses')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_name': self.user.name if self.user else None,
            'category': self.category,
            'amount': self.amount,
            'currency': self.currency,
            'description': self.description,
            'receipt_path': self.receipt_path,
            'date': self.date.isoformat() if self.date else None,
            'submitted_at': self.submitted_at.isoformat() if self.submitted_at else None,
            'status': self.status,
            'manager_approval_date': self.manager_approval_date.isoformat() if self.manager_approval_date else None,
            'finance_approval_date': self.finance_approval_date.isoformat() if self.finance_approval_date else None,
            'rejection_reason': self.rejection_reason
        }

# OCR Service
def extract_receipt_data(image_path):
    """Extract text and data from receipt image using OCR"""
    try:
        image = Image.open(image_path)
        text = pytesseract.image_to_string(image)
        
        # Extract amount (looking for currency patterns)
        amount_patterns = [
            r'\$\s*(\d+\.?\d*)',
            r'(?:total|amount|sum)[\s:]*\$?\s*(\d+\.?\d*)',
            r'(\d+\.\d{2})\s*(?:USD|EUR|GBP)?'
        ]
        
        amount = None
        for pattern in amount_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                try:
                    amount = float(match.group(1))
                    break
                except ValueError:
                    continue
        
        # Extract date
        date_patterns = [
            r'(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
            r'(\d{4}[/-]\d{1,2}[/-]\d{1,2})'
        ]
        
        date_str = None
        for pattern in date_patterns:
            match = re.search(pattern, text)
            if match:
                date_str = match.group(1)
                break
        
        return {
            'raw_text': text,
            'amount': amount,
            'date': date_str,
            'currency': 'USD'  # Default, could be improved with better detection
        }
    except Exception as e:
        return {
            'error': str(e),
            'raw_text': '',
            'amount': None,
            'date': None,
            'currency': 'USD'
        }

# Routes
@app.route('/api/categories', methods=['GET'])
def get_categories():
    """Get list of expense categories"""
    return jsonify(EXPENSE_CATEGORIES)

@app.route('/api/users', methods=['GET', 'POST'])
def users():
    """Get all users or create a new user"""
    if request.method == 'GET':
        users = User.query.all()
        return jsonify([user.to_dict() for user in users])
    
    elif request.method == 'POST':
        data = request.json
        user = User(
            name=data['name'],
            email=data['email'],
            role=data['role'],
            manager_id=data.get('manager_id')
        )
        db.session.add(user)
        db.session.commit()
        return jsonify(user.to_dict()), 201

@app.route('/api/upload-receipt', methods=['POST'])
def upload_receipt():
    """Upload and OCR scan a receipt"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file:
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"{timestamp}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Perform OCR
        ocr_data = extract_receipt_data(filepath)
        
        return jsonify({
            'filename': filename,
            'filepath': filepath,
            'ocr_data': ocr_data
        })

@app.route('/api/expenses', methods=['GET', 'POST'])
def expenses():
    """Get all expenses or create a new expense"""
    if request.method == 'GET':
        user_id = request.args.get('user_id')
        status = request.args.get('status')
        
        query = Expense.query
        
        if user_id:
            query = query.filter_by(user_id=user_id)
        if status:
            query = query.filter_by(status=status)
        
        expenses = query.order_by(Expense.submitted_at.desc()).all()
        return jsonify([expense.to_dict() for expense in expenses])
    
    elif request.method == 'POST':
        data = request.json
        
        # Parse date
        expense_date = datetime.fromisoformat(data['date']) if data.get('date') else datetime.utcnow()
        
        expense = Expense(
            user_id=data['user_id'],
            category=data['category'],
            amount=float(data['amount']),
            currency=data.get('currency', 'USD'),
            description=data['description'],
            receipt_path=data.get('receipt_path'),
            date=expense_date,
            status='pending_manager'
        )
        db.session.add(expense)
        db.session.commit()
        return jsonify(expense.to_dict()), 201

@app.route('/api/expenses/<int:expense_id>', methods=['GET', 'PUT', 'DELETE'])
def expense_detail(expense_id):
    """Get, update, or delete a specific expense"""
    expense = Expense.query.get_or_404(expense_id)
    
    if request.method == 'GET':
        return jsonify(expense.to_dict())
    
    elif request.method == 'PUT':
        data = request.json
        
        if 'category' in data:
            expense.category = data['category']
        if 'amount' in data:
            expense.amount = float(data['amount'])
        if 'description' in data:
            expense.description = data['description']
        if 'date' in data:
            expense.date = datetime.fromisoformat(data['date'])
        
        db.session.commit()
        return jsonify(expense.to_dict())
    
    elif request.method == 'DELETE':
        db.session.delete(expense)
        db.session.commit()
        return '', 204

@app.route('/api/expenses/<int:expense_id>/approve-manager', methods=['POST'])
def approve_manager(expense_id):
    """Manager approves an expense"""
    expense = Expense.query.get_or_404(expense_id)
    
    if expense.status != 'pending_manager':
        return jsonify({'error': 'Expense is not pending manager approval'}), 400
    
    expense.status = 'pending_finance'
    expense.manager_approval_date = datetime.utcnow()
    db.session.commit()
    
    return jsonify(expense.to_dict())

@app.route('/api/expenses/<int:expense_id>/approve-finance', methods=['POST'])
def approve_finance(expense_id):
    """Finance Manager approves an expense"""
    expense = Expense.query.get_or_404(expense_id)
    
    if expense.status != 'pending_finance':
        return jsonify({'error': 'Expense is not pending finance approval'}), 400
    
    expense.status = 'approved'
    expense.finance_approval_date = datetime.utcnow()
    db.session.commit()
    
    return jsonify(expense.to_dict())

@app.route('/api/expenses/<int:expense_id>/reject', methods=['POST'])
def reject_expense(expense_id):
    """Reject an expense (Manager or Finance Manager)"""
    expense = Expense.query.get_or_404(expense_id)
    data = request.json
    
    expense.status = 'rejected'
    expense.rejection_reason = data.get('reason', 'No reason provided')
    db.session.commit()
    
    return jsonify(expense.to_dict())

@app.route('/api/pending-approvals', methods=['GET'])
def pending_approvals():
    """Get expenses pending approval based on user role"""
    user_id = request.args.get('user_id')
    user = User.query.get_or_404(user_id)
    
    if user.role == 'manager':
        # Get expenses from employees under this manager
        employees = User.query.filter_by(manager_id=user_id).all()
        employee_ids = [emp.id for emp in employees]
        expenses = Expense.query.filter(
            Expense.user_id.in_(employee_ids),
            Expense.status == 'pending_manager'
        ).all()
    elif user.role == 'finance_manager':
        # Get all expenses pending finance approval
        expenses = Expense.query.filter_by(status='pending_finance').all()
    else:
        expenses = []
    
    return jsonify([expense.to_dict() for expense in expenses])

@app.route('/api/receipt/<path:filename>', methods=['GET'])
def get_receipt(filename):
    """Serve receipt image"""
    return send_file(os.path.join(app.config['UPLOAD_FOLDER'], filename))

@app.route('/api/dashboard-stats', methods=['GET'])
def dashboard_stats():
    """Get dashboard statistics"""
    user_id = request.args.get('user_id')
    
    if user_id:
        user = User.query.get(user_id)
        user_expenses = Expense.query.filter_by(user_id=user_id).all()
        
        stats = {
            'total_submitted': len(user_expenses),
            'pending': len([e for e in user_expenses if e.status in ['pending_manager', 'pending_finance']]),
            'approved': len([e for e in user_expenses if e.status == 'approved']),
            'rejected': len([e for e in user_expenses if e.status == 'rejected']),
            'total_amount': sum(e.amount for e in user_expenses if e.status == 'approved')
        }
        
        if user and user.role == 'manager':
            employees = User.query.filter_by(manager_id=user_id).all()
            employee_ids = [emp.id for emp in employees]
            pending_manager = Expense.query.filter(
                Expense.user_id.in_(employee_ids),
                Expense.status == 'pending_manager'
            ).count()
            stats['pending_my_approval'] = pending_manager
        
        if user and user.role == 'finance_manager':
            pending_finance = Expense.query.filter_by(status='pending_finance').count()
            stats['pending_my_approval'] = pending_finance
        
        return jsonify(stats)
    
    return jsonify({})

# Initialize database
@app.before_request
def create_tables():
    db.create_all()

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        
        # Create sample users if database is empty
        if User.query.count() == 0:
            finance_mgr = User(name='Alice Johnson', email='alice@company.com', role='finance_manager')
            manager = User(name='Bob Smith', email='bob@company.com', role='manager')
            employee1 = User(name='Charlie Brown', email='charlie@company.com', role='employee')
            employee2 = User(name='Diana Prince', email='diana@company.com', role='employee')
            
            db.session.add_all([finance_mgr, manager, employee1, employee2])
            db.session.commit()
            
            # Set manager for employees
            employee1.manager_id = manager.id
            employee2.manager_id = manager.id
            db.session.commit()
            
            print("Sample users created!")
            print("Finance Manager: alice@company.com")
            print("Manager: bob@company.com")
            print("Employees: charlie@company.com, diana@company.com")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
