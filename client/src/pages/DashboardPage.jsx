import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { changePassword, disable2FA, enable2FA, verify2FA } from '../services/api';

export default function DashboardPage() {
  const { currentUser, logout, refreshUser } = useAuth();
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const response = await changePassword(passwordForm);
      setMessage(response.data.message);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Unable to change your password.');
    } finally {
      setLoading(false);
    }
  };

  const handleEnable2FA = async () => {
    setMessage('');
    setError('');
    try {
      const response = await enable2FA();
      setQrCode(response.data.qrCodeDataUrl);
      setMessage(response.data.message);
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Unable to enable two-factor authentication.');
    }
  };

  const handleVerify2FA = async () => {
    setMessage('');
    setError('');
    try {
      const response = await verify2FA(twoFactorCode);
      setTwoFactorCode('');
      setQrCode('');
      await refreshUser();
      setMessage(response.data.message);
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Unable to verify your authenticator code.');
    }
  };

  const handleDisable2FA = async () => {
    setMessage('');
    setError('');
    try {
      const response = await disable2FA(window.prompt('Enter your current password to disable 2FA:') || '');
      await refreshUser();
      setMessage(response.data.message);
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Unable to disable two-factor authentication.');
    }
  };

  if (!currentUser) {
    return <div className="loading-panel">Loading account details...</div>;
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div>
          <h3>Secure Login</h3>
        </div>
        <nav>
          <span className="nav-pill">Dashboard</span>
        </nav>
        <button className="secondary-btn full-width" onClick={handleLogout}>Logout</button>
      </aside>

      <main className="dashboard-main">
        <section className="dashboard-header">
          <div>
            <p className="eyebrow">Welcome</p>
            <h1>{currentUser.name}</h1>
          </div>
          <div className="status-badge">{currentUser.isTwoFactorEnabled ? '2FA enabled' : '2FA disabled'}</div>
        </section>

        {message && <div className="form-success">{message}</div>}
        {error && <div className="form-error">{error}</div>}

        <div className="dashboard-grid">
          <div className="panel">
            <h3>Profile</h3>
            <ul className="info-list">
              <li><strong>Name:</strong> {currentUser.name}</li>
              <li><strong>Email:</strong> {currentUser.email}</li>
              <li><strong>Created:</strong> {new Date(currentUser.createdAt).toLocaleDateString()}</li>
              <li><strong>Auth status:</strong> {currentUser ? 'Authenticated' : 'Not authenticated'}</li>
              <li><strong>2FA status:</strong> {currentUser.isTwoFactorEnabled ? 'Enabled' : 'Disabled'}</li>
            </ul>
          </div>

          <div className="panel">
            <h3>Change password</h3>
            <form onSubmit={handlePasswordChange} className="auth-form compact-form">
              <label>
                Current Password
                <input type="password" value={passwordForm.currentPassword} onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} required />
              </label>
              <label>
                New Password
                <input type="password" value={passwordForm.newPassword} onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} required />
              </label>
              <label>
                Confirm New Password
                <input type="password" value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })} required />
              </label>
              <button className="primary-btn full-width" type="submit" disabled={loading}>
                {loading ? 'Updating...' : 'Update password'}
              </button>
            </form>
          </div>
        </div>

        <div className="panel twofa-panel">
          <h3>Two-Factor Authentication</h3>
          {!currentUser.isTwoFactorEnabled ? (
            <>
              <button className="primary-btn" onClick={handleEnable2FA}>Enable 2FA</button>
              {qrCode && (
                <div className="qr-box">
                  <img src={qrCode} alt="2FA QR code" />
                  <input
                    type="text"
                    value={twoFactorCode}
                    onChange={(event) => setTwoFactorCode(event.target.value)}
                    placeholder="123456"
                    maxLength="6"
                  />
                  <button className="primary-btn" onClick={handleVerify2FA}>Verify code</button>
                </div>
              )}
            </>
          ) : (
            <button className="secondary-btn" onClick={handleDisable2FA}>Disable 2FA</button>
          )}
        </div>
      </main>
    </div>
  );
}
