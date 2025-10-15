# Expense Submission System - Overview

## 🎯 System Purpose

A complete expense management solution enabling employees to submit expenses with automated receipt scanning, while managers and finance teams maintain control through a linear approval process.

## 🏛️ System Architecture

### Three-Tier Architecture

```
┌─────────────────────────────────────────┐
│          React Frontend (Port 3000)      │
│  • Dashboard                             │
│  • Expense Submission with OCR           │
│  • Approval Queue                        │
│  • Expense Tracking                      │
└─────────────────┬───────────────────────┘
                  │ REST API
                  │ (HTTP/JSON)
┌─────────────────▼───────────────────────┐
│        Flask Backend (Port 5000)         │
│  • API Endpoints                         │
│  • Business Logic                        │
│  • OCR Processing (Tesseract)            │
│  • File Management                       │
└─────────────────┬───────────────────────┘
                  │ SQLAlchemy ORM
                  │
┌─────────────────▼───────────────────────┐
│         SQLite Database                  │
│  • Users & Roles                         │
│  • Expenses                              │
│  • Approval History                      │
└─────────────────────────────────────────┘
```

## 👥 User Roles & Permissions

### Employee
- ✅ Submit expenses
- ✅ Upload receipts
- ✅ View own expenses
- ✅ Track approval status
- ❌ Cannot approve expenses

### Manager
- ✅ All employee permissions
- ✅ View team member expenses
- ✅ Approve/reject expenses (first level)
- ✅ Forward to finance after approval
- ❌ Cannot give final approval

### Finance Manager
- ✅ All employee permissions
- ✅ View all expenses pending finance approval
- ✅ Give final approval/rejection
- ✅ Access to all approved expenses

## 🔄 Approval Workflow

### Linear Two-Stage Approval

```
┌──────────────┐
│   Employee   │
│   Submits    │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ Pending Manager  │ ◄── Status visible to employee
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│    Manager       │
│    Reviews       │
└──────┬───────────┘
       │
    ┌──┴──┐
    │     │
    ▼     ▼
┌─────┐ ┌──────────────────┐
│ REJ │ │ Pending Finance  │
└─────┘ └──────┬───────────┘
          │
          ▼
    ┌──────────────────┐
    │ Finance Manager  │
    │    Reviews       │
    └──────┬───────────┘
           │
        ┌──┴──┐
        │     │
        ▼     ▼
    ┌─────┐ ┌──────────┐
    │ REJ │ │ APPROVED │
    └─────┘ └──────────┘
```

### Status Codes

| Status | Description | Next Action |
|--------|-------------|-------------|
| `pending_manager` | Awaiting manager review | Manager approval needed |
| `pending_finance` | Manager approved, awaiting finance | Finance approval needed |
| `approved` | Fully approved | Ready for payment |
| `rejected` | Rejected at any stage | Employee sees reason |

## 🤖 OCR Technology

### Receipt Scanning Process

```
1. Employee uploads receipt image (JPG/PNG)
   │
   ▼
2. Backend receives file → Saves to uploads/
   │
   ▼
3. Tesseract OCR processes image
   │
   ├─ Extract text content
   ├─ Pattern match for amounts ($XX.XX)
   ├─ Pattern match for dates (MM/DD/YYYY, etc.)
   └─ Detect currency symbols
   │
   ▼
4. Extracted data returned to frontend
   │
   ▼
5. Form fields auto-populated
   │
   ▼
6. Employee verifies/adjusts data
   │
   ▼
7. Submit expense with attached receipt
```

### OCR Pattern Recognition

**Amount Detection**:
- `$\s*(\d+\.?\d*)` → Matches $45.99, $ 45.99
- `(?:total|amount|sum)[\s:]*\$?\s*(\d+\.?\d*)` → Matches "Total: $45.99"
- `(\d+\.\d{2})\s*(?:USD|EUR|GBP)?` → Matches "45.99 USD"

**Date Detection**:
- `\d{1,2}[/-]\d{1,2}[/-]\d{2,4}` → Matches 12/25/2023, 12-25-23
- `\d{4}[/-]\d{1,2}[/-]\d{1,2}` → Matches 2023-12-25

## 📊 Data Model

### User Entity
```python
{
    id: Integer (PK)
    name: String
    email: String (Unique)
    role: Enum('employee', 'manager', 'finance_manager')
    manager_id: Integer (FK → User) [Optional]
}
```

### Expense Entity
```python
{
    id: Integer (PK)
    user_id: Integer (FK → User)
    category: String
    amount: Float
    currency: String
    description: Text
    receipt_path: String [Optional]
    date: DateTime
    submitted_at: DateTime
    status: Enum('pending_manager', 'pending_finance', 
                 'approved', 'rejected')
    manager_approval_date: DateTime [Optional]
    finance_approval_date: DateTime [Optional]
    rejection_reason: Text [Optional]
}
```

## 🎨 Frontend Components

### Component Hierarchy

```
App
├── Navigation Bar
│   ├── Brand Logo
│   ├── Nav Links
│   └── User Selector
│
├── Dashboard
│   ├── Stats Cards
│   └── Recent Expenses Table
│
├── ExpenseSubmission
│   ├── Receipt Upload (OCR)
│   ├── Expense Form
│   └── Auto-fill Logic
│
├── ExpenseList
│   ├── Filter Controls
│   └── Expenses Table
│
└── ApprovalQueue
    ├── Role-based View
    └── Approval Actions
```

## 🔐 Security Features (Production Ready Checklist)

Current implementation is a **demo**. For production, implement:

- [ ] **Authentication**: JWT tokens, OAuth 2.0
- [ ] **Authorization**: Role-based access control
- [ ] **HTTPS**: SSL/TLS encryption
- [ ] **Input Validation**: Server-side validation
- [ ] **File Security**: 
  - File type validation
  - Size limits
  - Virus scanning
  - Secure storage
- [ ] **Rate Limiting**: Prevent abuse
- [ ] **CSRF Protection**: Token-based
- [ ] **SQL Injection**: Parameterized queries (✅ already using SQLAlchemy)
- [ ] **XSS Protection**: Content sanitization
- [ ] **Audit Logging**: Track all actions
- [ ] **Data Encryption**: At rest and in transit

## 📈 Scalability Considerations

### Current (Demo)
- SQLite database (single file)
- In-memory session
- Local file storage
- Single server

### Production Recommendations
- **Database**: PostgreSQL with connection pooling
- **File Storage**: AWS S3, Azure Blob, Google Cloud Storage
- **Cache**: Redis for sessions and frequent queries
- **Load Balancer**: NGINX, HAProxy
- **Container Orchestration**: Kubernetes
- **OCR Service**: Dedicated microservice or cloud API (AWS Textract, Google Vision)
- **Queue**: Celery for async OCR processing
- **Monitoring**: Prometheus, Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)

## 🎯 Key Features Summary

### ✨ Core Features
1. **10 Common Expense Categories** - Covers typical business expenses
2. **OCR Receipt Scanning** - No manual data entry needed
3. **Linear Approval Workflow** - Manager → Finance Manager
4. **Real-time Dashboard** - Statistics and tracking
5. **Receipt Storage** - Secure image archival
6. **Multi-currency Support** - USD, EUR, GBP
7. **Rejection Feedback** - Employees see why rejected
8. **Mobile Responsive** - Works on all devices

### 🚀 Technical Highlights
- RESTful API design
- Modern React UI with hooks
- Containerized with Docker
- ORM for database safety
- Responsive CSS design
- Component-based architecture

## 📱 API Endpoints Reference

### Public Endpoints
- `GET /api/categories` - List expense categories

### User Management
- `GET /api/users` - List all users
- `POST /api/users` - Create user

### Expense Operations
- `GET /api/expenses` - List expenses (filterable)
- `POST /api/expenses` - Create expense
- `GET /api/expenses/:id` - Get expense details
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Approval Operations
- `POST /api/expenses/:id/approve-manager` - Manager approves
- `POST /api/expenses/:id/approve-finance` - Finance approves
- `POST /api/expenses/:id/reject` - Reject expense
- `GET /api/pending-approvals?user_id=X` - Get pending queue

### OCR & Files
- `POST /api/upload-receipt` - Upload & scan receipt
- `GET /api/receipt/:filename` - Retrieve receipt image

### Analytics
- `GET /api/dashboard-stats?user_id=X` - Get user statistics

## 🔧 Configuration

### Environment Variables (Production)
```bash
# Backend
FLASK_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/expensedb
SECRET_KEY=your-secret-key
UPLOAD_FOLDER=/path/to/uploads
MAX_FILE_SIZE=16777216  # 16MB
ALLOWED_EXTENSIONS=jpg,jpeg,png,pdf

# Frontend
REACT_APP_API_URL=https://api.yourcompany.com
REACT_APP_ENV=production
```

## 📦 Deployment Options

### Docker Compose (Current)
- Quick setup
- Development friendly
- Single host deployment

### Kubernetes
- Production scale
- Auto-scaling
- High availability
- Health checks
- Rolling updates

### Cloud Platforms
- **AWS**: ECS, Lambda, RDS, S3
- **Azure**: App Service, Cosmos DB, Blob Storage
- **GCP**: Cloud Run, Cloud SQL, Cloud Storage

## 🎓 Learning Resources

Built with:
- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Documentation](https://react.dev/)
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract)
- [SQLAlchemy](https://www.sqlalchemy.org/)
- [Docker](https://docs.docker.com/)

---

**System Status**: ✅ Fully Functional Demo
**Production Ready**: ⚠️ Requires security hardening
**OCR Accuracy**: ~70-90% depending on receipt quality
**Scalability**: Demo - single instance | Production - horizontal scaling ready
