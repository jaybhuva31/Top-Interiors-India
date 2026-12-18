import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { saveSession } = useAuth();
  const { showToast } = useToast();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Forgot Password 3-step modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [fpStep, setFpStep] = useState(1);
  const [fpMobile, setFpMobile] = useState('');
  const [fpOtp, setFpOtp] = useState('');
  const [fpDemoOtp, setFpDemoOtp] = useState('');
  const [fpNewPassword, setFpNewPassword] = useState('');
  const [fpLoading, setFpLoading] = useState(false);
  const [fpError, setFpError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your email/mobile number and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authService.login({
        identifier: identifier.trim(),
        password,
        remember_me: rememberMe,
      });
      saveSession(data.access_token, data.user, rememberMe);
      showToast('Logged in successfully.');
      const redirect = searchParams.get('redirect');
      navigate(redirect || '/my-account/manage-listing', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid login credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  const openForgotModal = () => {
    setFpStep(1);
    setFpMobile('');
    setFpOtp('');
    setFpDemoOtp('');
    setFpNewPassword('');
    setFpError('');
    setForgotOpen(true);
  };

  const handleSendOtp = async () => {
    setFpError('');
    if (!/^\d{10}$/.test(fpMobile.trim())) {
      setFpError('Please enter a valid 10-digit registered mobile number.');
      return;
    }
    setFpLoading(true);
    try {
      const res = await authService.sendResetOtp(fpMobile.trim());
      setFpDemoOtp(res.demo_otp || '');
      setFpStep(2);
      showToast('OTP generated for password reset.', 'info');
    } catch (err) {
      setFpError(extractErrorMessage(err));
    } finally {
      setFpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setFpError('');
    if (!fpOtp.trim()) {
      setFpError('Please enter the 6-digit OTP.');
      return;
    }
    setFpLoading(true);
    try {
      await authService.verifyResetOtp(fpMobile.trim(), fpOtp.trim());
      setFpStep(3);
    } catch (err) {
      setFpError(extractErrorMessage(err));
    } finally {
      setFpLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setFpError('');
    if (fpNewPassword.length < 8) {
      setFpError('Password must be at least 8 characters.');
      return;
    }
    setFpLoading(true);
    try {
      await authService.resetPassword(fpMobile.trim(), fpOtp.trim(), fpNewPassword);
      setForgotOpen(false);
      showToast('Password updated! Please log in with your new password.');
    } catch (err) {
      setFpError(extractErrorMessage(err));
    } finally {
      setFpLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <button type="button" className="auth-back-link" onClick={() => navigate('/')}>
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <h1 className="auth-heading">Login</h1>
        <p className="auth-subtitle">Welcome back! Please enter your details.</p>

        {error && <div className="auth-error-banner">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="form-label" htmlFor="login-identifier">
              Email / Mobile Number <span className="req-star">*</span>
            </label>
            <div className="auth-input-wrap">
              <Mail size={16} className="auth-input-icon" />
              <input
                id="login-identifier"
                type="text"
                className="auth-input has-left-icon"
                placeholder="Enter email or mobile number"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="login-password">
              Password <span className="req-star">*</span>
            </label>
            <div className="auth-input-wrap">
              <Lock size={16} className="auth-input-icon" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="auth-input has-left-icon has-right-icon"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div className="auth-row-between">
            <label className="auth-checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <button type="button" className="auth-link-btn" onClick={openForgotModal}>
              Forgot password?
            </button>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="auth-footer-text">
          Don&apos;t have an account? <Link to="/sign-up">Create Account</Link>
        </p>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Forgot Password"
        maxWidth={440}
        footer={
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setForgotOpen(false)}>
              Cancel
            </button>
            {fpStep === 1 && (
              <button type="button" className="btn btn-primary btn-sm" onClick={handleSendOtp} disabled={fpLoading}>
                {fpLoading ? 'Sending...' : 'Send OTP'}
              </button>
            )}
            {fpStep === 2 && (
              <button type="button" className="btn btn-primary btn-sm" onClick={handleVerifyOtp} disabled={fpLoading}>
                {fpLoading ? 'Verifying...' : 'Verify OTP'}
              </button>
            )}
            {fpStep === 3 && (
              <button type="button" className="btn btn-primary btn-sm" onClick={handleResetPassword} disabled={fpLoading}>
                {fpLoading ? 'Updating...' : 'Update Password'}
              </button>
            )}
          </>
        }
      >
        <p style={{ marginTop: 0, fontSize: 13, color: 'var(--text-muted)' }}>
          Step {fpStep} of 3 &middot;{' '}
          {fpStep === 1 && 'Enter your registered 10-digit mobile number to receive an OTP.'}
          {fpStep === 2 && 'Enter the 6-digit OTP to verify your account.'}
          {fpStep === 3 && 'Set a new password (minimum 8 characters).'}
        </p>

        {fpError && <div className="auth-error-banner">{fpError}</div>}

        {fpStep === 1 && (
          <div>
            <label className="form-label">
              Registered Mobile Number <span className="req-star">*</span>
            </label>
            <input
              type="tel"
              className="form-control"
              placeholder="Enter 10-digit mobile number"
              value={fpMobile}
              onChange={(e) => setFpMobile(e.target.value)}
            />
          </div>
        )}

        {fpStep === 2 && (
          <div>
            {fpDemoOtp && (
              <div className="info-banner" style={{ marginBottom: 12 }}>
                Demo OTP for local testing: <strong>{fpDemoOtp}</strong>
              </div>
            )}
            <label className="form-label">
              OTP Code <span className="req-star">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter 6-digit OTP"
              value={fpOtp}
              onChange={(e) => setFpOtp(e.target.value)}
            />
          </div>
        )}

        {fpStep === 3 && (
          <div>
            <label className="form-label">
              New Password <span className="req-star">*</span>
            </label>
            <input
              type="password"
              className="form-control"
              placeholder="Min. 8 characters"
              value={fpNewPassword}
              onChange={(e) => setFpNewPassword(e.target.value)}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
