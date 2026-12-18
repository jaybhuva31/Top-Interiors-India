import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../services/api';
import Header from '../components/Header';
import MobileDrawer from '../components/MobileDrawer';
import Footer from '../components/Footer';

const PAGE_COPY = {
  'about-us': {
    title: 'About Top Interiors India',
    body: 'Top Interiors India connects verified interior suppliers, turnkey execution contractors, architects, and interior designers across India through a curated directory and open quotation marketplace.',
  },
  'ranking-algorithm': {
    title: 'Ranking Algorithm',
    body: 'Directory placement reflects profile completeness, verified business documentation, active membership tier, category relevance, and authentic customer reviews.',
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    body: 'Vendor business profiles, contact details, and quotation submissions are stored securely and shared only to facilitate genuine project inquiries between vendors and clients.',
  },
  'terms-conditions': {
    title: 'Terms & Conditions',
    body: 'Registered vendors and architects agree to provide accurate business credentials, adhere to quotation timelines, and maintain professional conduct on the platform.',
  },
  'refund-cancellation-policy': {
    title: 'Refund & Cancellation Policy',
    body: 'Paid annual vendor memberships and magazine subscriptions carry 365-day validity. For billing assistance or cancellation requests, please raise a ticket from Help & Support.',
  },
};

export default function InfoPage({ slug }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const content = PAGE_COPY[slug] || PAGE_COPY['about-us'];

  useEffect(() => {
    api
      .get('/api/meta/categories')
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  return (
    <div className="editorial-theme page-transition" style={{ backgroundColor: 'var(--cream)' }}>
      <Header variant="editorial" onOpenMobileDrawer={() => setDrawerOpen(true)} />
      <MobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '56px 20px 80px', minHeight: '60vh' }}>
        <Link
          to="/"
          className="editorial-text-cta"
          style={{ marginBottom: 22 }}
        >
          <ArrowLeft size={15} /> Back to Home
        </Link>
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid var(--border-card)',
            borderRadius: 16,
            padding: 36,
            boxShadow: '0 14px 34px -20px rgba(56, 39, 31, 0.16)',
          }}
        >
          <h1 style={{ fontFamily: 'var(--font-editorial)', fontSize: 38, fontWeight: 600, marginBottom: 14, color: 'var(--dark-brown)' }}>
            {content.title}
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--text-muted)', margin: 0 }}>{content.body}</p>
        </div>
      </main>

      <Footer categories={categories} />
    </div>
  );
}
