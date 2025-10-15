# Quick Start Guide

## 🎯 Get Started in 3 Steps

### Step 1: Start the Application

#### Using Docker (Recommended)
```bash
cd expense-system
docker-compose up --build
```

Or use the start script:
```bash
cd expense-system
chmod +x start.sh
./start.sh
```

#### Manual Setup
See the main [README.md](README.md) for manual installation instructions.

### Step 2: Access the Application

Once the containers are running:
- **Frontend**: Open http://localhost:3000 in your browser
- **Backend API**: http://localhost:5000

### Step 3: Try It Out!

#### As an Employee (Charlie Brown)
1. Select "Charlie Brown (employee)" from the user dropdown
2. Click "Submit Expense" in navigation
3. Try the OCR feature:
   - Upload a receipt image (any receipt photo)
   - Click "Scan Receipt with OCR"
   - Watch the form auto-fill!
4. Complete the form and submit

#### As a Manager (Bob Smith)
1. Switch to "Bob Smith (manager)" from dropdown
2. Click "Approvals" in navigation
3. Review Charlie's expense
4. Click "✓ Approve" to forward to Finance
   - Or click "✗ Reject" to send back with a reason

#### As Finance Manager (Alice Johnson)
1. Switch to "Alice Johnson (finance_manager)"
2. Go to "Approvals"
3. Review manager-approved expenses
4. Give final approval or rejection

## 📊 What You'll See

### Dashboard Features
- 📈 Real-time statistics
- 💰 Total approved amounts
- ⏳ Pending approvals count
- 📝 Recent expenses list

### Expense Submission Features
- 📸 Receipt upload with drag & drop
- 🤖 OCR automatic data extraction
- 📋 Common expense categories
- 💵 Multi-currency support

### Approval Workflow
- 👔 Manager approval queue
- 💼 Finance manager final review
- ✅ Two-level validation
- 📝 Rejection with reasons

## 🎨 Expense Categories Available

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

## 🔄 Testing the Complete Workflow

1. **Submit** (as Employee):
   ```
   Employee → Submit Expense → Status: "Pending Manager"
   ```

2. **Manager Approval** (as Manager):
   ```
   Manager → Approvals → Approve → Status: "Pending Finance"
   ```

3. **Finance Approval** (as Finance Manager):
   ```
   Finance → Approvals → Approve → Status: "Approved"
   ```

4. **View Results** (as Employee):
   ```
   Employee → My Expenses → See "Approved" status
   ```

## 🧪 Testing OCR with Sample Receipts

For best OCR results, use receipt images with:
- ✅ Clear text
- ✅ Good lighting
- ✅ High resolution
- ✅ Visible total amount
- ✅ Visible date

The OCR will attempt to extract:
- Total amount (looks for $XX.XX patterns)
- Date (various formats)
- Currency (defaults to USD)

## 🛑 Stopping the Application

### Docker
Press `Ctrl+C` in the terminal where docker-compose is running, then:
```bash
docker-compose down
```

### Manual
Press `Ctrl+C` in both backend and frontend terminal windows.

## 🐛 Quick Troubleshooting

### Port Already in Use
If ports 3000 or 5000 are in use:
```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9
```

### Docker Issues
```bash
# Clean up and restart
docker-compose down
docker-compose up --build --force-recreate
```

### OCR Not Working
- Ensure image is JPG or PNG
- Check image quality
- Try a different receipt image
- Verify Tesseract is installed (in Docker, it's automatic)

## 📚 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the API endpoints
- Customize expense categories
- Add more users
- Integrate with your company's systems

## 💡 Tips

1. **Receipt Quality**: Better image quality = better OCR results
2. **Categories**: Customize categories in `backend/app.py`
3. **User Hierarchy**: Set manager_id to create reporting structure
4. **Workflow**: Each approval level provides validation layer

---

**Need Help?** Check the main README.md or the troubleshooting section!
