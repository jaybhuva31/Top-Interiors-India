import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { toArray } from '../services/api';
import { useToast } from '../context/ToastContext';
import Reveal from './Reveal';

const EXPLORE_LINKS = [
  { label: 'Modular Kitchen & Wardrobe', categoryName: 'Modular Kitchen & Wardrobe' },
  { label: 'Furniture', categoryName: 'Furniture' },
  { label: 'Lighting', categoryName: 'Lighting' },
  { label: 'Door & Frame', query: 'Doors' },
  { label: 'Plywood Supplier', categoryName: 'Ply, Laminates & Veneer' },
  { label: 'Home Automation', categoryName: 'Home Automation' },
];

const COMPANY_LINKS = [
  { label: 'About Us', to: '/about-us' },
  { label: 'Blogs', href: 'https://vendor.topinteriorsindia.com/in/' },
  { label: 'Ranking Algorithm', to: '/ranking-algorithm' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-conditions' },
  { label: 'Refund & Cancellation Policy', to: '/refund-cancellation-policy' },
];

const SOCIAL_LINKS = [
  { name: 'Instagram', href: 'https://www.instagram.com/topinteriorsindia', icon: Instagram },
  { name: 'Facebook', href: 'https://www.facebook.com/topinteriorsindia', icon: Facebook },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/top-interiors-india', icon: Linkedin },
  { name: 'YouTube', href: 'https://www.youtube.com/@topinteriorsindia', icon: Youtube },
];

export default function Footer({ categories = [] }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [newsletterNotice, setNewsletterNotice] = useState('');

  const handleExploreClick = (item) => {
    if (item.categoryName) {
      const match = toArray(categories).find(
        (c) => c.name?.toLowerCase() === item.categoryName.toLowerCase()
      );
      if (match) {
        navigate(`/listing?category_id=${match.id}`);
        return;
      }
    }
    navigate(`/listing?q=${encodeURIComponent(item.query || item.label)}`);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterNotice('Please enter a valid email address.');
      return;
    }
    setNewsletterNotice(
      'Newsletter endpoint is not configured yet. Form is ready for backend/Zoho integration.'
    );
    showToast('Newsletter integration is not configured yet.', 'info');
  };

  return (
    <footer className="luxury-footer" role="contentinfo">
      <div className="luxury-footer-inner">
        <Reveal>
          <div className="luxury-footer-grid">
            {/* Column 1 — Brand */}
            <div>
              <Link to="/" className="editorial-brand" aria-label="Top Interiors India Home">
                <span className="editorial-brand-mark" style={{ backgroundColor: '#684632', color: '#F7F3EC' }}>
                  TI
                </span>
                <span className="editorial-brand-text">
                  <span className="editorial-brand-name" style={{ color: '#FFFFFF' }}>
                    Top Interiors
                  </span>
                  <span className="editorial-brand-sub" style={{ color: '#E8D9C5' }}>
                    India
                  </span>
                </span>
              </Link>

              <p className="luxury-footer-desc">
                India&apos;s curated interior-architecture marketplace &ndash; connecting architects,
                designers, and homeowners with verified material suppliers in one click.
              </p>
            </div>

            {/* Column 2 — Explore */}
            <div>
              <h4 className="luxury-footer-heading">Explore</h4>
              <ul className="luxury-footer-list">
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      className="luxury-footer-link"
                      onClick={() => handleExploreClick(item)}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3 — Company */}
            <div>
              <h4 className="luxury-footer-heading">Company</h4>
              <ul className="luxury-footer-list">
                {COMPANY_LINKS.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="luxury-footer-link"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link to={item.to} className="luxury-footer-link">
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4 — Newsletter & Social */}
            <div>
              <h4 className="luxury-footer-heading">Newsletter</h4>
              <p style={{ fontSize: 13.5, color: '#E8D9C5', lineHeight: 1.6, margin: 0 }}>
                Want to stay up to date with TII? Please Subscribe.
              </p>

              <form className="luxury-newsletter-form" onSubmit={handleNewsletterSubmit} noValidate>
                <input
                  type="email"
                  className="luxury-newsletter-input"
                  placeholder="Enter your email"
                  aria-label="Newsletter email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (newsletterNotice) setNewsletterNotice('');
                  }}
                />
                <button type="submit" className="luxury-newsletter-btn">
                  Subscribe
                </button>
              </form>

              {newsletterNotice && (
                <div style={{ fontSize: 12.5, color: '#E8D9C5', marginBottom: 12 }} role="status">
                  {newsletterNotice}
                </div>
              )}

              <div className="luxury-social-row">
                {SOCIAL_LINKS.map((social) => {
                  const IconComponent = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="luxury-social-btn"
                      aria-label={social.name}
                      title={social.name}
                    >
                      <IconComponent size={16} />
                    </a>
                  );
                })}
                <a
                  href="https://x.com/topinteriorsin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="luxury-social-btn"
                  aria-label="X"
                  title="X"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="luxury-footer-bottom">
          <span>&copy; Top Interiors India 2026 | All Rights Reserved</span>
          <span>Editorial Interior &amp; Architecture Marketplace</span>
        </div>
      </div>
    </footer>
  );
}
