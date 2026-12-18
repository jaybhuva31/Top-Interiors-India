import api from './api';

export const authService = {
  async login(payload) {
    const { data } = await api.post('/api/auth/login', payload);
    return data;
  },
  async register(payload) {
    const { data } = await api.post('/api/auth/register', payload);
    return data;
  },
  async getMe() {
    const { data } = await api.get('/api/auth/me');
    return data;
  },
  async sendResetOtp(mobile) {
    const { data } = await api.post('/api/auth/forgot-password/send-otp', { mobile });
    return data;
  },
  async verifyResetOtp(mobile, otp_code) {
    const { data } = await api.post('/api/auth/forgot-password/verify-otp', { mobile, otp_code });
    return data;
  },
  async resetPassword(mobile, otp_code, new_password) {
    const { data } = await api.post('/api/auth/forgot-password/reset', {
      mobile,
      otp_code,
      new_password,
    });
    return data;
  },
};
