import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import './App.css';
import Dashboard from './components/Dashboard';
import ExpenseSubmission from './components/ExpenseSubmission';
import ExpenseList from './components/ExpenseList';
import ApprovalQueue from './components/ApprovalQueue';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/users`);
      setUsers(response.data);
      if (!currentUser && response.data.length > 0) {
        setCurrentUser(response.data[2]); // Default to first employee (Charlie)
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleUserChange = (userId) => {
    const user = users.find(u => u.id === parseInt(userId));
    setCurrentUser(user);
  };

  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <div className="nav-brand">
              <span className="brand-icon">💰</span>
              <h1>Expense Manager</h1>
            </div>
            <div className="nav-links">
              <Link to="/" className="nav-link">Dashboard</Link>
              <Link to="/submit" className="nav-link">Submit Expense</Link>
              <Link to="/expenses" className="nav-link">My Expenses</Link>
              {currentUser && (currentUser.role === 'manager' || currentUser.role === 'finance_manager') && (
                <Link to="/approvals" className="nav-link">Approvals</Link>
              )}
            </div>
            <div className="user-selector">
              <label>User: </label>
              <select 
                value={currentUser?.id || ''} 
                onChange={(e) => handleUserChange(e.target.value)}
                className="user-dropdown"
              >
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </nav>

        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard currentUser={currentUser} />} />
            <Route path="/submit" element={<ExpenseSubmission currentUser={currentUser} />} />
            <Route path="/expenses" element={<ExpenseList currentUser={currentUser} />} />
            <Route path="/approvals" element={<ApprovalQueue currentUser={currentUser} />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
