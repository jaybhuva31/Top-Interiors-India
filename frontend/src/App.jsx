import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import Landing from './pages/Landing';
import InfoPage from './pages/InfoPage';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import VendorDirectory from './pages/VendorDirectory';
import Dashboard from './pages/Dashboard';
import ManageListing from './pages/ManageListing';
import Profile from './pages/Profile';
import OpenInquiries from './pages/OpenInquiries';
import YourInquiries from './pages/YourInquiries';
import UpgradeMembership from './pages/UpgradeMembership';
import Reviews from './pages/Reviews';
import GetQuotation from './pages/GetQuotation';
import MyFavorites from './pages/MyFavorites';
import ReferralProgram from './pages/ReferralProgram';
import { MagazineHistory, MagazineSubscribe, MagazineSubscription } from './pages/MagazinePages';
import SupportTickets from './pages/SupportTickets';

function AccountPage({ children }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/sign-up" element={<SignUp />} />
            <Route path="/listing" element={<VendorDirectory />} />
            <Route
              path="/interior-designers-and-architects"
              element={<VendorDirectory roleFilter="Architect/Designer" />}
            />
            <Route path="/about-us" element={<InfoPage slug="about-us" />} />
            <Route path="/ranking-algorithm" element={<InfoPage slug="ranking-algorithm" />} />
            <Route path="/privacy-policy" element={<InfoPage slug="privacy-policy" />} />
            <Route path="/terms-conditions" element={<InfoPage slug="terms-conditions" />} />
            <Route path="/refund-cancellation-policy" element={<InfoPage slug="refund-cancellation-policy" />} />

            <Route path="/my-account" element={<Navigate to="/my-account/manage-listing" replace />} />
            <Route path="/my-account/dashboard" element={<AccountPage><Dashboard /></AccountPage>} />
            <Route path="/my-account/manage-listing" element={<AccountPage><ManageListing /></AccountPage>} />
            <Route path="/my-account/profile" element={<AccountPage><Profile /></AccountPage>} />
            <Route path="/my-account/tenders" element={<AccountPage><OpenInquiries /></AccountPage>} />
            <Route path="/my-account/inquiries" element={<AccountPage><YourInquiries /></AccountPage>} />
            <Route path="/my-account/upgrade-membership" element={<AccountPage><UpgradeMembership /></AccountPage>} />
            <Route path="/my-account/reviews" element={<AccountPage><Reviews /></AccountPage>} />
            <Route path="/my-account/rfq" element={<AccountPage><GetQuotation /></AccountPage>} />
            <Route path="/my-account/favorites" element={<AccountPage><MyFavorites /></AccountPage>} />
            <Route path="/my-account/referrals" element={<AccountPage><ReferralProgram /></AccountPage>} />
            <Route path="/my-account/magazine/subscription" element={<AccountPage><MagazineSubscription /></AccountPage>} />
            <Route path="/my-account/magazine/subscribe" element={<AccountPage><MagazineSubscribe /></AccountPage>} />
            <Route path="/my-account/magazine/history" element={<AccountPage><MagazineHistory /></AccountPage>} />
            <Route path="/my-account/support-tickets" element={<AccountPage><SupportTickets /></AccountPage>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
