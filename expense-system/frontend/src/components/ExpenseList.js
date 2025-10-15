import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function ExpenseList({ currentUser }) {
  const [expenses, setExpenses] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (currentUser) {
      fetchExpenses();
    }
  }, [currentUser, filter]);

  const fetchExpenses = async () => {
    try {
      let url = `${API_URL}/expenses?user_id=${currentUser.id}`;
      if (filter !== 'all') {
        url += `&status=${filter}`;
      }
      const response = await axios.get(url);
      setExpenses(response.data);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    }
  };

  const getStatusDisplay = (status) => {
    const statusMap = {
      'pending_manager': 'Pending Manager Approval',
      'pending_finance': 'Pending Finance Approval',
      'approved': 'Approved',
      'rejected': 'Rejected'
    };
    return statusMap[status] || status;
  };

  const handleDelete = async (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await axios.delete(`${API_URL}/expenses/${expenseId}`);
        fetchExpenses();
      } catch (error) {
        console.error('Error deleting expense:', error);
        alert('Failed to delete expense');
      }
    }
  };

  if (!currentUser) {
    return <div className="card">Please select a user to view expenses</div>;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>My Expenses</h2>
        <div>
          <label style={{ marginRight: '0.5rem' }}>Filter: </label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ padding: '0.5rem', borderRadius: '8px', border: '2px solid #e5e7eb' }}
          >
            <option value="all">All</option>
            <option value="pending_manager">Pending Manager</option>
            <option value="pending_finance">Pending Finance</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {expenses.length === 0 ? (
        <p>No expenses found.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Description</th>
              <th>Status</th>
              <th>Submitted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map(expense => (
              <tr key={expense.id}>
                <td>{new Date(expense.date).toLocaleDateString()}</td>
                <td>{expense.category}</td>
                <td>
                  {expense.currency} ${expense.amount.toFixed(2)}
                </td>
                <td>{expense.description}</td>
                <td>
                  <span className={`status-badge status-${expense.status}`}>
                    {getStatusDisplay(expense.status)}
                  </span>
                  {expense.status === 'rejected' && expense.rejection_reason && (
                    <p style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.25rem' }}>
                      Reason: {expense.rejection_reason}
                    </p>
                  )}
                </td>
                <td>{new Date(expense.submitted_at).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    {expense.receipt_path && (
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                        onClick={() => window.open(`${API_URL}/receipt/${expense.receipt_path.split('/').pop()}`, '_blank')}
                      >
                        View Receipt
                      </button>
                    )}
                    {expense.status === 'pending_manager' && (
                      <button
                        className="btn btn-danger"
                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                        onClick={() => handleDelete(expense.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ExpenseList;
