# Installation & Verification Checklist ✅

## Pre-Installation Checklist

### System Requirements
- [ ] Docker installed (run: `docker --version`)
- [ ] Docker Compose installed (run: `docker-compose --version`)
- [ ] Port 3000 available (frontend)
- [ ] Port 5000 available (backend)
- [ ] At least 2GB free disk space

### Alternative: Manual Installation
- [ ] Python 3.11+ installed
- [ ] Node.js 18+ installed
- [ ] Tesseract OCR installed
- [ ] npm or yarn installed

## Installation Steps

### Step 1: Navigate to Project
```bash
cd /workspace/expense-system
```

### Step 2: Start with Docker
```bash
# Option A: Use docker-compose directly
docker-compose up --build

# Option B: Use the start script
chmod +x start.sh
./start.sh
```

**Expected Output**:
- ✅ Backend container building
- ✅ Frontend container building
- ✅ Backend running on port 5000
- ✅ Frontend running on port 3000
- ✅ "Compiled successfully!" message

## Verification Checklist

### Backend Verification

1. **Check Backend Health**
```bash
curl http://localhost:5000/api/categories
```

Expected: JSON array of expense categories
```json
["Travel", "Meals & Entertainment", "Office Supplies", ...]
```

2. **Check Users Endpoint**
```bash
curl http://localhost:5000/api/users
```

Expected: JSON array with 4 users (Alice, Bob, Charlie, Diana)

3. **Check Database Initialized**
```bash
curl http://localhost:5000/api/expenses
```

Expected: Empty array `[]` (no expenses yet)

### Frontend Verification

1. **Access Frontend**
   - [ ] Open browser to http://localhost:3000
   - [ ] Page loads without errors
   - [ ] Navigation bar appears
   - [ ] User dropdown shows 4 users

2. **Check Navigation**
   - [ ] "Dashboard" link works
   - [ ] "Submit Expense" link works
   - [ ] "My Expenses" link works
   - [ ] "Approvals" link appears for Manager/Finance roles

3. **Test User Switching**
   - [ ] Can switch to "Charlie Brown (employee)"
   - [ ] Can switch to "Bob Smith (manager)"
   - [ ] Can switch to "Alice Johnson (finance_manager)"
   - [ ] Dashboard updates when switching users

### Feature Verification

#### Test 1: OCR Receipt Scanning
- [ ] Navigate to "Submit Expense"
- [ ] See "Upload Receipt" section
- [ ] Can click to upload image
- [ ] Select a receipt image (JPG/PNG)
- [ ] "Scan Receipt with OCR" button appears
- [ ] Click button and see "Scanning Receipt..."
- [ ] OCR data displays after processing
- [ ] Form fields auto-fill with extracted data

#### Test 2: Expense Submission
- [ ] As Charlie Brown (employee)
- [ ] Fill out expense form
- [ ] Select category from dropdown
- [ ] Enter amount
- [ ] Enter description
- [ ] Click "Submit Expense"
- [ ] See success message
- [ ] Redirects to "My Expenses"
- [ ] New expense appears in list with "Pending Manager" status

#### Test 3: Manager Approval
- [ ] Switch to Bob Smith (manager)
- [ ] Navigate to "Approvals" tab
- [ ] See Charlie's submitted expense
- [ ] Can view receipt (if uploaded)
- [ ] Click "✓ Approve"
- [ ] See success message
- [ ] Expense disappears from queue

#### Test 4: Finance Approval
- [ ] Switch to Alice Johnson (finance_manager)
- [ ] Navigate to "Approvals" tab
- [ ] See Bob-approved expense
- [ ] Click "✓ Approve"
- [ ] See success message
- [ ] Expense marked as approved

#### Test 5: Complete Workflow Verification
- [ ] Switch back to Charlie Brown
- [ ] Go to "My Expenses"
- [ ] See expense with "Approved" status (green badge)
- [ ] Dashboard shows updated statistics

#### Test 6: Rejection Flow
- [ ] Submit another expense as Charlie
- [ ] As Bob (manager), go to Approvals
- [ ] Click "✗ Reject"
- [ ] Enter rejection reason
- [ ] Confirm rejection
- [ ] As Charlie, see rejected expense with reason

### Dashboard Verification
- [ ] Dashboard shows stat cards
- [ ] "Total Submitted" displays correctly
- [ ] "Pending" count is accurate
- [ ] "Approved" count is accurate
- [ ] "Rejected" count is accurate
- [ ] "Total Approved Amount" calculates correctly
- [ ] Managers see "Pending My Approval" card
- [ ] Recent expenses table displays

### UI/UX Verification
- [ ] Beautiful gradient navigation bar
- [ ] Responsive design (resize browser)
- [ ] Status badges color-coded:
  - Yellow for pending_manager
  - Blue for pending_finance
  - Green for approved
  - Red for rejected
- [ ] Buttons have hover effects
- [ ] Forms are well-styled
- [ ] Tables are readable

## Common Issues & Solutions

### Issue: Port Already in Use
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Restart containers
docker-compose down
docker-compose up --build
```

### Issue: Docker Build Fails
```bash
# Clean up Docker
docker-compose down -v
docker system prune -f

# Rebuild
docker-compose up --build --force-recreate
```

### Issue: OCR Not Extracting Data
**Possible Causes**:
- Tesseract not installed (Docker handles this automatically)
- Poor image quality
- Receipt text not clear
- Unsupported image format

**Solutions**:
- Use clear, high-resolution images
- Ensure JPG or PNG format
- Check that total amount is visible
- Verify Tesseract in container: `docker-compose exec backend tesseract --version`

### Issue: Frontend Can't Connect to Backend
**Check**:
1. Backend is running: `curl http://localhost:5000/api/categories`
2. CORS is enabled (already configured in app.py)
3. Frontend is using correct API URL (http://localhost:5000/api)

### Issue: Database Not Initializing
```bash
# Check backend logs
docker-compose logs backend

# Recreate database
docker-compose down -v
docker-compose up --build
```

## Performance Verification

### Response Time Checks
```bash
# Should respond in < 100ms
time curl http://localhost:5000/api/categories

# Should respond in < 500ms
time curl http://localhost:5000/api/expenses
```

### OCR Processing Time
- Upload receipt → Should process in 2-5 seconds
- Larger images take longer
- First request may be slower (container warm-up)

## Security Verification (Production)

**Note**: This is a DEMO system. For production:
- [ ] Add authentication
- [ ] Add HTTPS
- [ ] Validate all inputs server-side
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Sanitize file uploads
- [ ] Add audit logging

## Files Created Checklist

### Backend Files (5)
- [x] `backend/app.py` (390 lines)
- [x] `backend/requirements.txt`
- [x] `backend/Dockerfile`
- [x] `backend/uploads/.gitkeep`

### Frontend Files (10)
- [x] `frontend/package.json`
- [x] `frontend/Dockerfile`
- [x] `frontend/public/index.html`
- [x] `frontend/src/index.js`
- [x] `frontend/src/index.css`
- [x] `frontend/src/App.js` (84 lines)
- [x] `frontend/src/App.css` (300+ lines)
- [x] `frontend/src/components/Dashboard.js`
- [x] `frontend/src/components/ExpenseSubmission.js`
- [x] `frontend/src/components/ExpenseList.js`
- [x] `frontend/src/components/ApprovalQueue.js`

### Configuration Files (2)
- [x] `docker-compose.yml`
- [x] `.gitignore`

### Documentation Files (5)
- [x] `README.md` (342 lines)
- [x] `QUICKSTART.md`
- [x] `SYSTEM_OVERVIEW.md`
- [x] `PROJECT_SUMMARY.md`
- [x] `INSTALLATION_CHECKLIST.md` (this file)

### Scripts (1)
- [x] `start.sh`

**Total: 23 files created**

## Success Criteria

✅ **System is working if**:
1. Both containers start without errors
2. Frontend accessible at http://localhost:3000
3. Backend API responds to requests
4. Can submit expenses
5. OCR scans receipts
6. Approval workflow functions
7. Dashboard displays statistics
8. All 4 users can be selected
9. Status updates correctly through workflow
10. Receipts can be uploaded and viewed

## Next Steps After Verification

Once everything is verified:

1. **Read Documentation**
   - Start with `QUICKSTART.md`
   - Then read `README.md` for details
   - Check `SYSTEM_OVERVIEW.md` for architecture

2. **Customize**
   - Modify expense categories in `backend/app.py`
   - Add more users via API or database
   - Adjust UI styles in `frontend/src/App.css`

3. **Extend**
   - Add email notifications
   - Integrate with accounting software
   - Add budget tracking
   - Implement advanced OCR

4. **Deploy**
   - Review security checklist
   - Set up production database (PostgreSQL)
   - Configure cloud storage for receipts
   - Add authentication layer
   - Deploy to cloud platform

---

## 🎉 Congratulations!

If all checks pass, your Expense Submission System is fully operational!

**Access the system**: http://localhost:3000

**Pre-loaded test users**:
- Charlie Brown (employee) - Try submitting expenses
- Bob Smith (manager) - Try approving expenses  
- Alice Johnson (finance_manager) - Give final approvals

**Happy expense managing! 💰**
