import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

function ExpenseSubmission({ currentUser }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    currency: 'USD',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [ocrData, setOcrData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      setCategories(response.data);
      if (response.data.length > 0) {
        setFormData(prev => ({ ...prev, category: response.data[0] }));
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setMessage(null);
    }
  };

  const handleUploadReceipt = async () => {
    if (!selectedFile) {
      setMessage({ type: 'error', text: 'Please select a receipt image first' });
      return;
    }

    setUploading(true);
    setMessage(null);

    const formDataUpload = new FormData();
    formDataUpload.append('file', selectedFile);

    try {
      const response = await axios.post(`${API_URL}/upload-receipt`, formDataUpload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setOcrData(response.data);
      
      // Auto-fill form with OCR data
      if (response.data.ocr_data.amount) {
        setFormData(prev => ({
          ...prev,
          amount: response.data.ocr_data.amount
        }));
      }
      
      if (response.data.ocr_data.date) {
        try {
          const parsedDate = new Date(response.data.ocr_data.date);
          if (!isNaN(parsedDate.getTime())) {
            setFormData(prev => ({
              ...prev,
              date: parsedDate.toISOString().split('T')[0]
            }));
          }
        } catch (e) {
          console.error('Error parsing date:', e);
        }
      }

      setMessage({ type: 'success', text: 'Receipt scanned successfully! Data has been auto-filled.' });
    } catch (error) {
      console.error('Error uploading receipt:', error);
      setMessage({ type: 'error', text: 'Failed to scan receipt. Please try again.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      setMessage({ type: 'error', text: 'Please select a user first' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const expenseData = {
        ...formData,
        user_id: currentUser.id,
        receipt_path: ocrData?.filepath || null
      };

      await axios.post(`${API_URL}/expenses`, expenseData);
      
      setMessage({ type: 'success', text: 'Expense submitted successfully!' });
      
      // Reset form
      setFormData({
        category: categories[0] || '',
        amount: '',
        currency: 'USD',
        description: '',
        date: new Date().toISOString().split('T')[0]
      });
      setSelectedFile(null);
      setOcrData(null);

      // Redirect to expenses list after 2 seconds
      setTimeout(() => {
        navigate('/expenses');
      }, 2000);
    } catch (error) {
      console.error('Error submitting expense:', error);
      setMessage({ type: 'error', text: 'Failed to submit expense. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!currentUser) {
    return <div className="card">Please select a user to submit expenses</div>;
  }

  return (
    <div className="card">
      <h2>Submit New Expense</h2>
      
      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="form-group">
        <label>Upload Receipt (Optional)</label>
        <div className="file-upload" onClick={() => document.getElementById('file-input').click()}>
          <input
            id="file-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
          <div>
            <p style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📸</p>
            <p>{selectedFile ? selectedFile.name : 'Click to upload receipt image'}</p>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
              Supports JPG, PNG - OCR will auto-extract data
            </p>
          </div>
        </div>
        {selectedFile && !ocrData && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleUploadReceipt}
            disabled={uploading}
            style={{ marginTop: '1rem' }}
          >
            {uploading ? 'Scanning Receipt...' : 'Scan Receipt with OCR'}
          </button>
        )}
      </div>

      {ocrData && (
        <div className="ocr-preview">
          <h4>✅ Receipt Scanned Successfully</h4>
          <p><strong>Extracted Amount:</strong> ${ocrData.ocr_data.amount || 'Not found'}</p>
          <p><strong>Extracted Date:</strong> {ocrData.ocr_data.date || 'Not found'}</p>
          <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
            Data has been auto-filled below. Please verify and adjust if needed.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ marginTop: '2rem' }}>
        <div className="form-group">
          <label>Category *</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            required
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Amount *</label>
          <input
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
            placeholder="0.00"
          />
        </div>

        <div className="form-group">
          <label>Currency</label>
          <select
            value={formData.currency}
            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>

        <div className="form-group">
          <label>Date *</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label>Description *</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
            placeholder="Describe the expense..."
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
          style={{ width: '100%' }}
        >
          {submitting ? 'Submitting...' : 'Submit Expense'}
        </button>
      </form>
    </div>
  );
}

export default ExpenseSubmission;
