import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function Dashboard({ currentUser }) {
  const [stats, setStats] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);

  useEffect(() => {
    if (currentUser) {
      fetchDashboardData();
    }
  }, [currentUser]);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, expensesResponse] = await Promise.all([
        axios.get(`${API_URL}/dashboard-stats?user_id=${currentUser.id}`),
        axios.get(`${API_URL}/expenses?user_id=${currentUser.id}`)
      ]);
      
      setStats(statsResponse.data);
      setRecentExpenses(expensesResponse.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const getStatusDisplay = (status) => {
    const statusMap = {
      'pending_manager': 'Pending Manager',
      'pending_finance': 'Pending Finance',
      'approved': 'Approved',
      'rejected': 'Rejected'
    };
    return statusMap[status] || status;
  };

  if (!currentUser) {
    return <div className="card">Please select a user to view dashboard</div>;
  }

  return (
    <div>
      <h1 style={{ marginBottom: '2rem', color: '#333' }}>
        Welcome, {currentUser.name}
      </h1>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Submitted</h3>
            <div className="stat-value">{stats.total_submitted || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Pending</h3>
            <div className="stat-value" style={{ color: '#f59e0b' }}>
              {stats.pending || 0}
            </div>
          </div>
          <div className="stat-card">
            <h3>Approved</h3>
            <div className="stat-value" style={{ color: '#10b981' }}>
              {stats.approved || 0}
            </div>
          </div>
          <div className="stat-card">
            <h3>Rejected</h3>
            <div className="stat-value" style={{ color: '#ef4444' }}>
              {stats.rejected || 0}
            </div>
          </div>
          <div className="stat-card">
            <h3>Total Approved Amount</h3>
            <div className="stat-value" style={{ fontSize: '1.5rem' }}>
              ${(stats.total_amount || 0).toFixed(2)}
            </div>
          </div>
          {stats.pending_my_approval !== undefined && (
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
              <h3 style={{ color: 'white' }}>Pending My Approval</h3>
              <div className="stat-value" style={{ color: 'white' }}>
                {stats.pending_my_approval}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <h2>Recent Expenses</h2>
        {recentExpenses.length === 0 ? (
          <p>No expenses submitted yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentExpenses.map(expense => (
                <tr key={expense.id}>
                  <td>{new Date(expense.date).toLocaleDateString()}</td>
                  <td>{expense.category}</td>
                  <td>${expense.amount.toFixed(2)}</td>
                  <td>{expense.description}</td>
                  <td>
                    <span className={`status-badge status-${expense.status}`}>
                      {getStatusDisplay(expense.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
