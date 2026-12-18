import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import api, { extractErrorMessage, toArray, toPlainObject } from '../services/api';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SignUp() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { saveSession } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [states, setStates] = useState([]);
  const [citiesByState, setCitiesByState] = useState({});

  const [form, setForm] = useState({
    role: 'Vendor/Supplier',
    full_name: '',
    category_id: '',
    state: '',
    city: '',
    mobile: '',
    email: '',
    password: '',
    confirm_password: '',
    referral_code: searchParams.get('ref') || '',
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [catsRes, locsRes] = await Promise.all([
          api.get('/api/meta/categories'),
          api.get('/api/meta/locations'),
        ]);
        setCategories(toArray(catsRes.data));
        setStates(toArray(locsRes.data?.states));
        setCitiesByState(toPlainObject(locsRes.data?.cities_by_state));
      } catch (err) {
        setError((prev) =>
          prev || extractErrorMessage(err, 'Unable to load registration categories and locations.')
        );
      }
    };
    loadMeta();
  }, []);

  const availableCities = form.state ? toArray(citiesByState[form.state]) : [];

  const updateField = (name, value) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'state' ? { city: '' } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.full_name.trim() || !form.state || !form.city || !form.mobile.trim() || !form.email.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    if (!/^\d{10}$/.test(form.mobile.trim())) {
      setError('Mobile number must be 10 digits.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.agreeTerms) {
      setError('Please agree to the Terms & Conditions and Privacy Policy.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        role: form.role,
        full_name: form.full_name.trim(),
        category_id: form.category_id ? Number(form.category_id) : null,
        state: form.state,
        city: form.city,
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        password: form.password,
        referral_code: form.referral_code.trim() || null,
      };
      const data = await authService.register(payload);
      saveSession(data.access_token, data.user, true);
      showToast('Account created successfully! Welcome to Top Interiors India.');
      navigate('/my-account/manage-listing', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not create account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container auth-container-wide">
        <button type="button" className="auth-back-link" onClick={() => navigate('/')}>
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <h1 className="auth-heading">Create Account</h1>
        <p className="auth-subtitle">Please fill in all details to get started.</p>

        {error && <div className="auth-error-banner">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-grid-2">
            <div className="auth-field">
              <label className="form-label" htmlFor="signup-role">
                Sign-up as <span className="req-star">*</span>
              </label>
              <select
                id="signup-role"
                className="form-select"
                style={{ height: 44, borderRadius: 12 }}
                value={form.role}
                onChange={(e) => updateField('role', e.target.value)}
              >
                <option value="Vendor/Supplier">Vendor/Supplier</option>
                <option value="Architect/Designer">Architect/Designer</option>
                <option value="User">User</option>
              </select>
            </div>

            <div className="auth-field">
              <label className="form-label" htmlFor="signup-category">
                Category <span className="req-star">*</span>
              </label>
              <select
                id="signup-category"
                className="form-select"
                style={{ height: 44, borderRadius: 12 }}
                value={form.category_id}
                onChange={(e) => updateField('category_id', e.target.value)}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="signup-name">
              Name <span className="req-star">*</span>
            </label>
            <input
              id="signup-name"
              type="text"
              className="auth-input"
              placeholder="Enter full name"
              value={form.full_name}
              onChange={(e) => updateField('full_name', e.target.value)}
              required
            />
          </div>

          <div className="auth-grid-2">
            <div className="auth-field">
              <label className="form-label" htmlFor="signup-state">
                State <span className="req-star">*</span>
              </label>
              <select
                id="signup-state"
                className="form-select"
                style={{ height: 44, borderRadius: 12 }}
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                required
              >
                <option value="">Select State</option>
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="auth-field">
              <label className="form-label" htmlFor="signup-city">
                City <span className="req-star">*</span>
              </label>
              <select
                id="signup-city"
                className="form-select"
                style={{ height: 44, borderRadius: 12 }}
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                disabled={!form.state}
                required
              >
                <option value="">{form.state ? 'Select City' : 'Select State first'}</option>
                {availableCities.map((ct) => (
                  <option key={ct} value={ct}>
                    {ct}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="auth-grid-2">
            <div className="auth-field">
              <label className="form-label" htmlFor="signup-mobile">
                Mobile No <span className="req-star">*</span>
              </label>
              <input
                id="signup-mobile"
                type="tel"
                className="auth-input"
                placeholder="1234567890"
                value={form.mobile}
                onChange={(e) => updateField('mobile', e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label className="form-label" htmlFor="signup-email">
                Email ID <span className="req-star">*</span>
              </label>
              <input
                id="signup-email"
                type="email"
                className="auth-input"
                placeholder="admin@gmail.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-grid-2">
            <div className="auth-field">
              <label className="form-label" htmlFor="signup-password">
                Password <span className="req-star">*</span>
              </label>
              <div className="auth-input-wrap">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input has-right-icon"
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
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

            <div className="auth-field">
              <label className="form-label" htmlFor="signup-confirm-password">
                Confirm Password <span className="req-star">*</span>
              </label>
              <input
                id="signup-confirm-password"
                type={showPassword ? 'text' : 'password'}
                className="auth-input"
                placeholder="Confirm password"
                value={form.confirm_password}
                onChange={(e) => updateField('confirm_password', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="signup-referral">
              Referral Code (Optional)
            </label>
            <input
              id="signup-referral"
              type="text"
              className="auth-input"
              placeholder="Enter referral code if invited"
              value={form.referral_code}
              onChange={(e) => updateField('referral_code', e.target.value)}
            />
          </div>

          <div className="auth-field" style={{ marginTop: 12 }}>
            <label className="auth-checkbox-label">
              <input
                type="checkbox"
                checked={form.agreeTerms}
                onChange={(e) => updateField('agreeTerms', e.target.checked)}
              />
              <span>I agree to the Terms &amp; Conditions and Privacy Policy</span>
            </label>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
