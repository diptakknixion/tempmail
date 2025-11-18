import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Copy, RefreshCw, Trash2, Mail, Clock, Send } from 'lucide-react';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [currentAddress, setCurrentAddress] = useState(null);
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [testMode, setTestMode] = useState(false);
  const [testData, setTestData] = useState({ sender: '', subject: '', body: '' });

  const generateNewAddress = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/generate`);
      setCurrentAddress(response.data);
      setEmails([]);
      setSelectedEmail(null);
    } catch (error) {
      alert('Error generating address: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchInbox = async () => {
    if (!currentAddress) return;
    try {
      const response = await axios.get(`${API_BASE}/inbox/${currentAddress.id}`);
      setEmails(response.data.emails);
    } catch (error) {
      alert('Error fetching inbox: ' + error.message);
    }
  };

  const fetchEmailContent = async (emailId) => {
    try {
      const response = await axios.get(`${API_BASE}/email/${emailId}`);
      setSelectedEmail(response.data);
    } catch (error) {
      alert('Error fetching email: ' + error.message);
    }
  };

  const deleteAddress = async () => {
    if (!window.confirm('Delete this address and all emails?')) return;
    try {
      await axios.delete(`${API_BASE}/delete/${currentAddress.id}`);
      setCurrentAddress(null);
      setEmails([]);
      setSelectedEmail(null);
    } catch (error) {
      alert('Error deleting address: ' + error.message);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentAddress.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sendTestEmail = async () => {
    if (!currentAddress || !testData.sender || !testData.subject) {
      alert('Please fill in sender and subject');
      return;
    }
    try {
      await axios.post(`${API_BASE}/email/${currentAddress.id}`, testData);
      setTestData({ sender: '', subject: '', body: '' });
      setTestMode(false);
      await fetchInbox();
    } catch (error) {
      alert('Error sending test email: ' + error.message);
    }
  };

  useEffect(() => {
    const interval = currentAddress ? setInterval(fetchInbox, 3000) : null;
    return () => clearInterval(interval);
  }, [currentAddress]);

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="header-content">
            <Mail className="logo-icon" size={32} />
            <h1>TempMail</h1>
            <p>Disposable Email Addresses</p>
          </div>
        </header>

        <div className="main-content">
          {!currentAddress ? (
            <div className="welcome-section">
              <div className="welcome-card">
                <Mail size={48} className="welcome-icon" />
                <h2>Create a Temporary Email</h2>
                <p>Generate a disposable email address instantly</p>
                <button
                  onClick={generateNewAddress}
                  disabled={loading}
                  className="btn btn-primary"
                >
                  {loading ? 'Generating...' : 'Generate New Address'}
                </button>
              </div>
            </div>
          ) : (
            <div className="email-section">
              <div className="address-card">
                <div className="address-header">
                  <div>
                    <h3>Your Temporary Email</h3>
                    <div className="email-display">
                      <code>{currentAddress.email}</code>
                      <button
                        onClick={copyToClipboard}
                        className="btn-icon"
                        title="Copy to clipboard"
                      >
                        <Copy size={18} />
                      </button>
                    </div>
                    {copied && <span className="copied-text">Copied!</span>}
                  </div>
                  <div className="address-info">
                    <div className="info-item">
                      <Clock size={16} />
                      <span>Expires in 1 hour</span>
                    </div>
                  </div>
                </div>

                <div className="address-actions">
                  <button
                    onClick={fetchInbox}
                    className="btn btn-secondary"
                    title="Refresh inbox"
                  >
                    <RefreshCw size={16} />
                    Refresh
                  </button>
                  <button
                    onClick={() => setTestMode(!testMode)}
                    className="btn btn-secondary"
                    title="Send test email"
                  >
                    <Send size={16} />
                    Test Email
                  </button>
                  <button
                    onClick={deleteAddress}
                    className="btn btn-danger"
                    title="Delete address"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                  <button
                    onClick={generateNewAddress}
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    <RefreshCw size={16} />
                    New Address
                  </button>
                </div>
              </div>

              {testMode && (
                <div className="test-email-card">
                  <h4>Send Test Email</h4>
                  <input
                    type="email"
                    placeholder="Sender email"
                    value={testData.sender}
                    onChange={(e) =>
                      setTestData({ ...testData, sender: e.target.value })
                    }
                    className="input"
                  />
                  <input
                    type="text"
                    placeholder="Subject"
                    value={testData.subject}
                    onChange={(e) =>
                      setTestData({ ...testData, subject: e.target.value })
                    }
                    className="input"
                  />
                  <textarea
                    placeholder="Email body"
                    value={testData.body}
                    onChange={(e) =>
                      setTestData({ ...testData, body: e.target.value })
                    }
                    className="input textarea"
                    rows="4"
                  />
                  <div className="test-actions">
                    <button onClick={sendTestEmail} className="btn btn-primary">
                      Send
                    </button>
                    <button
                      onClick={() => setTestMode(false)}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="inbox-section">
                <h3>Inbox ({emails.length})</h3>
                {emails.length === 0 ? (
                  <div className="empty-inbox">
                    <Mail size={32} />
                    <p>No emails yet</p>
                  </div>
                ) : (
                  <div className="email-list">
                    {emails.map((email) => (
                      <div
                        key={email.id}
                        className={`email-item ${
                          selectedEmail?.id === email.id ? 'selected' : ''
                        }`}
                        onClick={() => fetchEmailContent(email.id)}
                      >
                        <div className="email-item-header">
                          <strong>{email.sender}</strong>
                          <span className="email-time">
                            {new Date(email.received_at).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="email-item-subject">{email.subject}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedEmail && (
                <div className="email-detail">
                  <h3>{selectedEmail.subject}</h3>
                  <div className="email-meta">
                    <div>
                      <strong>From:</strong> {selectedEmail.sender}
                    </div>
                    <div>
                      <strong>Date:</strong>{' '}
                      {new Date(selectedEmail.received_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="email-body">{selectedEmail.body}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
