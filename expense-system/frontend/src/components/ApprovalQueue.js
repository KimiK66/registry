import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function ApprovalQueue({ currentUser }) {
  const [pendingExpenses, setPendingExpenses] = useState([]);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectingId, setRejectingId] = useState(null);

  useEffect(() => {
    if (currentUser && (currentUser.role === 'manager' || currentUser.role === 'finance_manager')) {
      fetchPendingApprovals();
    }
  }, [currentUser]);

  const fetchPendingApprovals = async () => {
    try {
      const response = await axios.get(`${API_URL}/pending-approvals?user_id=${currentUser.id}`);
      setPendingExpenses(response.data);
    } catch (error) {
      console.error('Error fetching pending approvals:', error);
    }
  };

  const handleApprove = async (expenseId) => {
    try {
      const endpoint = currentUser.role === 'manager' 
        ? 'approve-manager' 
        : 'approve-finance';
      
      await axios.post(`${API_URL}/expenses/${expenseId}/${endpoint}`);
      alert('Expense approved successfully!');
      fetchPendingApprovals();
    } catch (error) {
      console.error('Error approving expense:', error);
      alert('Failed to approve expense');
    }
  };

  const handleReject = async (expenseId) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      await axios.post(`${API_URL}/expenses/${expenseId}/reject`, {
        reason: rejectionReason
      });
      alert('Expense rejected');
      setRejectingId(null);
      setRejectionReason('');
      fetchPendingApprovals();
    } catch (error) {
      console.error('Error rejecting expense:', error);
      alert('Failed to reject expense');
    }
  };

  if (!currentUser || (currentUser.role !== 'manager' && currentUser.role !== 'finance_manager')) {
    return (
      <div className="card">
        <p>You don't have permission to view approvals. Only Managers and Finance Managers can approve expenses.</p>
      </div>
    );
  }

  const approvalLevel = currentUser.role === 'manager' ? 'Manager' : 'Finance Manager';

  return (
    <div className="card">
      <h2>Pending Approvals - {approvalLevel}</h2>
      <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
        {currentUser.role === 'manager' 
          ? 'Review and approve expenses from your team members'
          : 'Review and approve expenses that have been approved by managers'}
      </p>

      {pendingExpenses.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</p>
          <p>No expenses pending your approval</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Date</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Description</th>
              <th>Receipt</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingExpenses.map(expense => (
              <React.Fragment key={expense.id}>
                <tr>
                  <td>{expense.user_name}</td>
                  <td>{new Date(expense.date).toLocaleDateString()}</td>
                  <td>{expense.category}</td>
                  <td>
                    <strong>{expense.currency} ${expense.amount.toFixed(2)}</strong>
                  </td>
                  <td>{expense.description}</td>
                  <td>
                    {expense.receipt_path ? (
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                        onClick={() => window.open(`${API_URL}/receipt/${expense.receipt_path.split('/').pop()}`, '_blank')}
                      >
                        View Receipt
                      </button>
                    ) : (
                      <span style={{ color: '#6b7280' }}>No receipt</span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn btn-success"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                        onClick={() => handleApprove(expense.id)}
                      >
                        ✓ Approve
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                        onClick={() => setRejectingId(expense.id)}
                      >
                        ✗ Reject
                      </button>
                    </div>
                  </td>
                </tr>
                {rejectingId === expense.id && (
                  <tr>
                    <td colSpan="7" style={{ background: '#fef3c7', padding: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                          Rejection Reason:
                        </label>
                        <textarea
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder="Please provide a reason for rejection..."
                          style={{
                            width: '100%',
                            padding: '0.5rem',
                            borderRadius: '8px',
                            border: '2px solid #e5e7eb',
                            minHeight: '80px'
                          }}
                        />
                        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleReject(expense.id)}
                          >
                            Confirm Rejection
                          </button>
                          <button
                            className="btn btn-secondary"
                            onClick={() => {
                              setRejectingId(null);
                              setRejectionReason('');
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ApprovalQueue;
