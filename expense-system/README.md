# Expense Submission System

A comprehensive expense management system with receipt scanning OCR capabilities and linear approval workflow (Manager → Finance Manager).

## 🌟 Features

### Core Functionality
- **Expense Submission**: Submit expenses with common business categories
- **Receipt Scanning**: Upload receipt images with automatic OCR data extraction
- **Linear Approval Workflow**: 
  1. Employee submits expense
  2. Manager reviews and approves/rejects
  3. Finance Manager provides final approval/rejection
- **Dashboard**: Real-time statistics and expense tracking
- **Expense Management**: View, filter, and track all submitted expenses

### Common Expense Categories
- Travel
- Meals & Entertainment
- Office Supplies
- Accommodation
- Transportation
- Software & Subscriptions
- Training & Development
- Client Meetings
- Marketing
- Other

### OCR Capabilities
- Automatic receipt text extraction using Tesseract OCR
- Auto-extraction of:
  - Amount
  - Date
  - Currency
- Auto-fill form fields from scanned data
- Support for JPG, PNG images

## 🏗️ Technology Stack

### Backend
- **Flask**: Python web framework
- **SQLAlchemy**: Database ORM
- **Tesseract OCR**: Receipt text extraction
- **PIL (Pillow)**: Image processing
- **SQLite**: Database (development)

### Frontend
- **React**: UI framework
- **React Router**: Navigation
- **Axios**: HTTP client
- **Modern CSS**: Beautiful, responsive design

## 📋 Prerequisites

- **Docker & Docker Compose** (recommended)
  
OR for manual installation:
- Python 3.11+
- Node.js 18+
- Tesseract OCR

## 🚀 Quick Start

### Option 1: Docker (Recommended)

1. Clone and navigate to the directory:
```bash
cd expense-system
```

2. Start the application:
```bash
docker-compose up --build
```

3. Access the application:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Option 2: Manual Installation

#### Backend Setup

1. Navigate to backend directory:
```bash
cd expense-system/backend
```

2. Install Tesseract OCR:
```bash
# Ubuntu/Debian
sudo apt-get install tesseract-ocr tesseract-ocr-eng

# macOS
brew install tesseract

# Windows
# Download installer from: https://github.com/UB-Mannheim/tesseract/wiki
```

3. Create virtual environment and install dependencies:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

4. Run the backend:
```bash
python app.py
```

Backend will be available at http://localhost:5000

#### Frontend Setup

1. Navigate to frontend directory:
```bash
cd expense-system/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

Frontend will be available at http://localhost:3000

## 👥 Default Users

The system comes with pre-configured users for testing:

| Name | Email | Role | Password |
|------|-------|------|----------|
| Alice Johnson | alice@company.com | Finance Manager | N/A |
| Bob Smith | bob@company.com | Manager | N/A |
| Charlie Brown | charlie@company.com | Employee | N/A |
| Diana Prince | diana@company.com | Employee | N/A |

*Note: This is a demo system without authentication. Select users from the dropdown.*

## 📱 User Workflows

### Employee Workflow
1. **Submit Expense**:
   - Upload receipt image (optional)
   - System automatically extracts data via OCR
   - Verify/edit auto-filled information
   - Select category and submit

2. **Track Expenses**:
   - View all submitted expenses
   - See approval status
   - View rejection reasons if applicable

### Manager Workflow
1. **Review Pending Expenses**:
   - Access "Approvals" tab
   - Review expenses from team members
   - View receipt images

2. **Approve/Reject**:
   - Approve to forward to Finance Manager
   - Reject with reason to return to employee

### Finance Manager Workflow
1. **Final Review**:
   - Review manager-approved expenses
   - View all details and receipts

2. **Final Approval**:
   - Approve for payment processing
   - Reject with reason if issues found

## 🔄 Approval Status Flow

```
Submitted → Pending Manager → Pending Finance → Approved
                ↓                    ↓
              Rejected            Rejected
```

## 📊 API Endpoints

### Categories
- `GET /api/categories` - Get expense categories

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user

### Expenses
- `GET /api/expenses` - Get expenses (filter by user_id, status)
- `POST /api/expenses` - Create new expense
- `GET /api/expenses/:id` - Get expense details
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Approvals
- `POST /api/expenses/:id/approve-manager` - Manager approval
- `POST /api/expenses/:id/approve-finance` - Finance approval
- `POST /api/expenses/:id/reject` - Reject expense
- `GET /api/pending-approvals` - Get pending approvals by role

### OCR
- `POST /api/upload-receipt` - Upload and scan receipt

### Dashboard
- `GET /api/dashboard-stats` - Get user statistics

## 🎨 Features Showcase

### OCR Auto-Fill
1. Upload a receipt image
2. Click "Scan Receipt with OCR"
3. System extracts:
   - Total amount
   - Date
   - Currency
4. Form fields auto-populated
5. Verify and submit

### Approval Workflow
- **Two-level approval** ensures proper expense validation
- **Manager approval** validates business necessity
- **Finance approval** ensures budget compliance
- **Rejection reasons** provide feedback to employees

### Dashboard Analytics
- Total submitted expenses
- Pending, approved, rejected counts
- Total approved amount
- Pending approvals (for managers)

## 🛠️ Development

### Backend Structure
```
backend/
├── app.py              # Main Flask application
├── requirements.txt    # Python dependencies
├── Dockerfile         # Docker configuration
└── uploads/           # Receipt storage
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── Dashboard.js
│   │   ├── ExpenseSubmission.js
│   │   ├── ExpenseList.js
│   │   └── ApprovalQueue.js
│   ├── App.js
│   ├── App.css
│   └── index.js
├── public/
├── package.json
└── Dockerfile
```

## 🔒 Security Considerations

This is a demo application. For production use, add:
- User authentication (JWT, OAuth)
- Role-based access control (RBAC)
- HTTPS encryption
- Input validation and sanitization
- File upload security
- Rate limiting
- CSRF protection
- Audit logging

## 📝 Database Schema

### User
- id (Primary Key)
- name
- email (Unique)
- role (employee, manager, finance_manager)
- manager_id (Foreign Key → User)

### Expense
- id (Primary Key)
- user_id (Foreign Key → User)
- category
- amount
- currency
- description
- receipt_path
- date
- submitted_at
- status (pending_manager, pending_finance, approved, rejected)
- manager_approval_date
- finance_approval_date
- rejection_reason

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use for your organization

## 🐛 Troubleshooting

### OCR not working
- Ensure Tesseract is installed: `tesseract --version`
- Check image quality and format (JPG, PNG)
- Verify receipt has clear, readable text

### Backend connection issues
- Check if backend is running on port 5000
- Verify CORS is enabled
- Check network/firewall settings

### Frontend not loading
- Ensure Node.js dependencies are installed
- Check if port 3000 is available
- Clear browser cache

## 📞 Support

For issues and questions:
- Check the troubleshooting section
- Review API documentation
- Check console logs for errors

---

**Built with ❤️ for efficient expense management**
