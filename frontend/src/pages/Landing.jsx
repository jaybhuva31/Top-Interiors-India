import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
  Quote,
  Search,
} from 'lucide-react';
import api, { extractErrorMessage, toArray, toPlainObject } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Header from '../components/Header';
import MobileDrawer from '../components/MobileDrawer';
import Footer from '../components/Footer';
import Reveal from '../components/Reveal';
import VendorCard from '../components/VendorCard';
import Modal from '../components/Modal';

import heroLivingImg from '../assets/images/hero-living.jpg';
import catKitchenImg from '../assets/images/cat-kitchen.jpg';
import catFurnitureImg from '../assets/images/cat-furniture.jpg';
import catLightingImg from '../assets/images/cat-lighting.jpg';
import catStoneImg from '../assets/images/cat-stone.jpg';
import catBedroomImg from '../assets/images/cat-bedroom.jpg';
import catDecorImg from '../assets/images/cat-decor.jpg';
import catOutdoorImg from '../assets/images/cat-outdoor.jpg';
import catWorkspaceImg from '../assets/images/cat-workspace.jpg';

const BENTO_CATEGORIES = [
  { label: 'Modular Kitchen & Wardrobe', match: 'Modular Kitchen & Wardrobe', sub: 'Bespoke cabinetry & islands', image: catKitchenImg, span: 'span-6' },
  { label: 'Furniture', match: 'Furniture', sub: 'Dining, seating & sculptural wood', image: catFurnitureImg, span: 'span-6' },
  { label: 'Lighting', match: 'Lighting', sub: 'Architectural fixtures & sconces', image: catLightingImg, span: '' },
  { label: 'Tiles & Marble', match: 'Flooring & Tiles', sub: 'Travertine, stone & porcelain', image: catStoneImg, span: '' },
  { label: 'Hardware & Accessories', match: 'Hardware & Fittings', sub: 'Architectural brass & fittings', image: catKitchenImg, span: '' },
  { label: 'Paint & Finishes', match: 'Paints & Wall Finishes', sub: 'Limewash, textures & coatings', image: catDecorImg, span: '' },
  { label: 'Curtains & Blinds', match: 'Curtains & Upholstery', sub: 'Belgian linen & motorized shades', image: catBedroomImg, span: 'span-4' },
  { label: 'Home Automation', match: 'Home Automation', sub: 'Smart lighting & climate control', image: catWorkspaceImg, span: 'span-4' },
  { label: 'Glass & Mirror', match: 'Glass & Aluminium', sub: 'Fluted glass & partitions', image: catWorkspaceImg, span: 'span-4' },
  { label: 'Doors & Frames', match: 'Glass & Aluminium', queryFallback: 'Doors', sub: 'Solid timber & sliding systems', image: catOutdoorImg, span: 'span-4' },
  { label: 'Art & Decor', match: 'Art & Decor', sub: 'Curated objects & sculptures', image: catDecorImg, span: 'span-4' },
  { label: 'Plumbing & Sanitary', match: 'Plumbing & Sanitary', sub: 'Spa bath & brassware', image: catStoneImg, span: 'span-4' },
];

const INSPIRATION_SPACES = [
  { tag: 'Living Architecture', title: 'Modern Living Spaces', image: heroLivingImg, match: 'Furniture', span: 'span-6' },
  { tag: 'Culinary Joinery', title: 'Luxury Kitchens', image: catKitchenImg, match: 'Modular Kitchen & Wardrobe', span: 'span-3' },
  { tag: 'Restful Suites', title: 'Contemporary Bedrooms', image: catBedroomImg, match: 'Curtains & Upholstery', span: 'span-3' },
  { tag: 'Ambient Glow', title: 'Lighting & Decor', image: catLightingImg, match: 'Lighting', span: '' },
  { tag: 'Courtyard Living', title: 'Outdoor Spaces', image: catOutdoorImg, match: 'Landscape & Outdoor', span: '' },
  { tag: 'Private Study', title: 'Workspace Interiors', image: catWorkspaceImg, match: 'Interior Turnkey Contractor', span: '' },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Explore',
    desc: 'Discover interior products, services and suppliers.',
  },
  {
    num: '02',
    title: 'Connect',
    desc: 'Find the right vendors and explore their offerings.',
  },
  {
    num: '03',
    title: 'Create',
    desc: 'Connect with professionals and bring your interior project to life.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Rajesh Patel',
    handle: '@rajesh_patel',
    initials: 'RP',
    quote:
      'Finding verified modular kitchen and furniture suppliers in Ahmedabad became effortless with Top Interiors India.',
  },
  {
    name: 'Anjali Sharma',
    handle: '@anjali_sharma',
    initials: 'AS',
    quote:
      'The Open Inquiries board connects our interior studio directly with responsive turnkey contractors and lighting vendors.',
  },
  {
    name: 'Vikram Malhotra',
    handle: '@vikram_malhotra',
    initials: 'VM',
    quote:
      'Listing our business brought steady architect inquiries and streamlined how we manage quotations.',
  },
];

const TRENDING_CLUSTERS = [
  {
    title: 'Kitchen, Storage & Furniture',
    items: [
      'Kitchen Cabinets', 'Kitchen Accessories', 'Wardrobe', 'Chairs', 'Dining Table',
      'Bed', 'Sofa', 'Furniture Fittings', 'Installation Services', 'Shifting', 'Packing Services',
    ],
  },
  {
    title: 'Lighting, Stone & Surfaces',
    items: [
      'Lights', 'Chandeliers', 'Lamps', 'Marble', 'Granite', 'Tiles',
      'Paints', 'Finish', 'Wallpaper', 'PU Coating',
    ],
  },
  {
    title: 'Doors, Glass & Hardware',
    items: [
      'Door Hardware', 'Locks', 'Decorative Glass', 'Glass Doors', 'Frameless Glass',
      'Wooden Doors', 'Sliding Doors', 'Panel Doors',
    ],
  },
  {
    title: 'Decor, Ceilings & Soft Furnishings',
    items: [
      'Window Curtains', 'Roller Blinds', 'Curtain Fabrics', 'Wall Art', 'Sculptures',
      'Decor Items', 'POP', 'Acoustic Panels', 'PVC Ceiling',
    ],
  },
  {
    title: 'Bath, Outdoors & MEP Services',
    items: [
      'Garden Landscaping', 'Outdoor Lighting', 'Water Features', 'Sanitaryware',
      'Shower Systems', 'Plumbing Services', 'Home Electrical Services', 'Wiring Work', 'Leakage Repair',
    ],
  },
  {
    title: 'Automation, Design, Vastu & HVAC',
    items: [
      'Automation Systems', 'Security Systems', '3D Modeling', 'Design Visualization',
      'Vastu Planning', 'Energy Balancing', 'Wooden Swings', 'Metal Swings', 'Jhula',
      'Structural Design', 'Air Conditioning', 'HVAC Systems', 'Central Air Conditioning',
    ],
  },
];

const POPULAR_CATEGORIES = [
  { label: 'Modular Kitchen & Wardrobe', match: 'Modular Kitchen & Wardrobe', image: catKitchenImg },
  { label: 'Furniture', match: 'Furniture', image: catFurnitureImg },
  { label: 'Lighting', match: 'Lighting', image: catLightingImg },
  { label: 'Tile & Marble', match: 'Flooring & Tiles', image: catStoneImg },
  { label: 'Plywood Supplier', match: 'Ply, Laminates & Veneer', image: catKitchenImg },
  { label: 'Hardware & Accessories', match: 'Hardware & Fittings', image: catKitchenImg },
  { label: 'Paint & Finishes', match: 'Paints & Wall Finishes', image: catDecorImg },
  { label: 'Curtains & Blinds', match: 'Curtains & Upholstery', image: catBedroomImg },
  { label: 'Home Automation', match: 'Home Automation', image: catWorkspaceImg },
  { label: 'Glass & Mirror', match: 'Glass & Aluminium', image: catWorkspaceImg },
  { label: 'Doors & Frames', match: 'Glass & Aluminium', queryFallback: 'Doors', image: catOutdoorImg },
  { label: 'Art & Décor', match: 'Art & Decor', image: catDecorImg },
  { label: 'False Ceiling & Partitions', match: 'False Ceiling & Partitions', image: heroLivingImg },
  { label: 'Landscape & Outdoor', match: 'Landscape & Outdoor', image: catOutdoorImg },
  { label: 'Plumbing & Sanitary', match: 'Plumbing & Sanitary', image: catStoneImg },
  { label: 'Movers & Installers', match: 'Movers & Installers', image: catFurnitureImg },
  { label: '3D & Visualization', match: '3D & Visualization', image: catWorkspaceImg },
  { label: 'Vastu Consultant', match: 'Vastu Consultant', image: heroLivingImg },
  { label: 'Swings Manufacturer', match: 'Swings Manufacturer', image: catOutdoorImg },
  { label: 'Carpenter', match: 'Carpenter', image: catFurnitureImg },
  { label: 'Civil Engineer', match: 'Civil Engineer', image: catStoneImg },
  { label: 'Electrician', match: 'Electrician', image: catLightingImg },
  { label: 'Waterproofing Contractor', match: 'Waterproofing Contractor', image: catOutdoorImg },
  { label: 'HVAC & Air Conditioning', match: 'HVAC & Ventilation', image: catBedroomImg },
];

const POPULAR_CITIES = [
  { label: 'Ahmedabad', state: 'Gujarat', city: 'Ahmedabad', region: 'Gujarat' },
  { label: 'Mumbai', state: 'Maharashtra', city: 'Mumbai', region: 'Maharashtra' },
  { label: 'Bangalore', state: 'Karnataka', city: 'Bengaluru', region: 'Karnataka' },
  { label: 'Delhi', state: 'Delhi', city: '', region: 'NCR' },
  { label: 'Pune', state: 'Maharashtra', city: 'Pune', region: 'Maharashtra' },
  { label: 'Chennai', state: 'Tamil Nadu', city: 'Chennai', region: 'Tamil Nadu' },
  { label: 'Hyderabad', state: 'Telangana', city: 'Hyderabad', region: 'Telangana' },
  { label: 'Kolkata', state: 'West Bengal', city: 'Kolkata', region: 'West Bengal' },
];

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [citiesByState, setCitiesByState] = useState({});

  const [keyword, setKeyword] = useState('');
  const [catVal, setCatVal] = useState('');
  const [cityVal, setCityVal] = useState('');

  const [vendors, setVendors] = useState([]);
  const [vendorsLoading, setVendorsLoading] = useState(true);
  const [vendorsError, setVendorsError] = useState('');

  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Vendor quick modal states
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [inquiryVendor, setInquiryVendor] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({
    sender_name: user?.full_name || '',
    sender_email: user?.email || '',
    sender_mobile: user?.mobile || '',
    subject: '',
    message: '',
  });
  const [sendingInquiry, setSendingInquiry] = useState(false);

  const loadHomepageData = useCallback(async () => {
    setVendorsLoading(true);
    setVendorsError('');
    try {
      const [catsRes, locsRes, listingsRes] = await Promise.all([
        api.get('/api/meta/categories'),
        api.get('/api/meta/locations'),
        api.get('/api/listings', { params: { page_size: 6 } }),
      ]);
      setCategories(toArray(catsRes.data));
      setCitiesByState(toPlainObject(locsRes.data?.cities_by_state));
      setVendors(toArray(listingsRes.data?.items));
    } catch (err) {
      setVendorsError(
        extractErrorMessage(err, 'Unable to load live marketplace listings right now.')
      );
    } finally {
      setVendorsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomepageData();
  }, [loadHomepageData]);

  const allCities = Array.from(
    new Set(Object.values(toPlainObject(citiesByState)).flatMap((list) => toArray(list)))
  ).sort();

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (catVal) params.set('category_id', catVal);
    if (cityVal) params.set('city', cityVal);
    navigate(`/listing?${params.toString()}`);
  };

  const navigateByCategoryMatch = (item) => {
    const matched = categories.find(
      (c) => c.name.toLowerCase() === (item.match || '').toLowerCase()
    );
    if (matched) {
      navigate(`/listing?category_id=${matched.id}`);
      return;
    }
    navigate(`/listing?q=${encodeURIComponent(item.queryFallback || item.label)}`);
  };

  const handleTrendingClick = (term) => {
    const directCat = categories.find(
      (c) => c.name.toLowerCase() === term.toLowerCase()
    );
    if (directCat) {
      navigate(`/listing?category_id=${directCat.id}`);
      return;
    }
    navigate(`/listing?q=${encodeURIComponent(term)}`);
  };

  const handleCityClick = (cityObj) => {
    const params = new URLSearchParams();
    if (cityObj.state) params.set('state', cityObj.state);
    if (cityObj.city) params.set('city', cityObj.city);
    navigate(`/listing?${params.toString()}`);
  };

  const toggleFavorite = async (item) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (item.is_favorited) {
        await api.delete(`/api/favorites/${item.id}`);
        showToast('Removed from My Favorites.', 'info');
      } else {
        await api.post(`/api/favorites/${item.id}`);
        showToast('Added to My Favorites.');
      }
      setVendors((prev) =>
        toArray(prev).map((v) => (v.id === item.id ? { ...v, is_favorited: !v.is_favorited } : v))
      );
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const openProfileModal = async (item) => {
    try {
      const { data } = await api.get(`/api/listings/${item.id}`);
      setSelectedVendor(data);
    } catch {
      setSelectedVendor(item);
    }
  };

  const openInquiryModal = (item) => {
    setInquiryForm({
      sender_name: user?.full_name || '',
      sender_email: user?.email || '',
      sender_mobile: user?.mobile || '',
      subject: `Inquiry for ${item.company_name}`,
      message: '',
    });
    setInquiryVendor(item);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!inquiryVendor) return;
    setSendingInquiry(true);
    try {
      await api.post('/api/inquiries', {
        vendor_listing_id: inquiryVendor.id,
        ...inquiryForm,
      });
      showToast('Inquiry sent to vendor!');
      setInquiryVendor(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSendingInquiry(false);
    }
  };

  const currentTestimonial = TESTIMONIALS[activeTestimonial];

  return (
    <div className="editorial-theme page-transition">
      <Header variant="editorial" onOpenMobileDrawer={() => setDrawerOpen(true)} />
      <MobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* 1. NEW EDITORIAL HERO SECTION */}
      <section className="hero-editorial">
        <div className="hero-editorial-grid">
          <div>
            <div className="hero-kicker">
              <span className="hero-kicker-line" />
              <span>Interior &amp; Architecture Marketplace</span>
            </div>

            <h1 className="hero-headline">
              Discover Spaces. <em>Connect with the Experts.</em>
            </h1>

            <p className="hero-supporting">
              Explore India&apos;s finest interior suppliers, furniture manufacturers and design
              professionals &ndash; all in one destination.
            </p>

            <form onSubmit={handleHeroSearch} className="hero-search-panel">
              <div className="hero-search-input-wrap">
                <Search size={15} className="hero-search-icon" />
                <input
                  type="text"
                  className="form-control"
                  aria-label="Search keywords"
                  placeholder="Search keywords..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>

              <select
                className="form-select"
                aria-label="Select Category"
                value={catVal}
                onChange={(e) => setCatVal(e.target.value)}
              >
                <option value="">All Categories</option>
                {toArray(categories).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                className="form-select"
                aria-label="Select City"
                value={cityVal}
                onChange={(e) => setCityVal(e.target.value)}
              >
                <option value="">All Cities</option>
                {toArray(allCities).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button type="submit" className="btn-editorial-primary">
                <span>Search</span>
                <ArrowRight size={15} className="btn-arrow" />
              </button>
            </form>

            <div className="hero-cta-row">
              <a href="#categories" className="btn-editorial-primary">
                <span>Browse Categories</span>
                <ArrowRight size={15} className="btn-arrow" />
              </a>
              <Link
                to={user ? '/my-account/manage-listing' : '/sign-up'}
                className="btn-editorial-outline"
              >
                <span>{user ? 'Manage Vendor Listing' : 'Join as Vendor'}</span>
                <ArrowUpRight size={15} className="btn-arrow" />
              </Link>
            </div>
          </div>

          <div className="hero-visual-col">
            <div className="hero-photo-frame">
              <img src={heroLivingImg} alt="Contemporary luxury living room architecture" />
              <div className="hero-floating-caption">
                <div>
                  <strong>Curated Material &amp; Design Network</strong>
                  <span>28 Disciplines &middot; Verified Indian Suppliers</span>
                </div>
                <Link to="/listing" className="editorial-text-cta" style={{ whiteSpace: 'nowrap' }}>
                  <span>Explore</span>
                  <ArrowRight size={13} className="btn-arrow" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. IMAGE-BASED CATEGORY DISCOVERY */}
      <section id="categories" className="section-wrap">
        <Reveal>
          <div className="section-header-row">
            <div>
              <div className="editorial-eyebrow">Curated Disciplines</div>
              <h2 className="editorial-section-title">Category Discovery</h2>
              <p className="editorial-section-lead">
                Source architectural surfaces, bespoke joinery, lighting, and turnkey execution from
                verified trade partners.
              </p>
            </div>
            <Link to="/listing" className="editorial-text-cta">
              <span>View All Categories</span>
              <ArrowRight size={15} className="btn-arrow" />
            </Link>
          </div>
        </Reveal>

        <div className="category-bento-grid">
          {BENTO_CATEGORIES.map((item, idx) => (
            <Reveal
              key={item.label}
              variant="scale"
              delay={(idx % 4) * 70}
              className={`category-bento-card ${item.span}`}
            >
              <button
                type="button"
                onClick={() => navigateByCategoryMatch(item)}
                style={{
                  position: 'absolute',
                  inset: 0,
                  border: 'none',
                  background: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-end',
                  textAlign: 'left',
                  width: '100%',
                  height: '100%',
                }}
              >
                <img src={item.image} alt={item.label} loading="lazy" />
                <div className="category-bento-overlay" />
                <div className="category-bento-content">
                  <div>
                    <div className="category-bento-label">{item.label}</div>
                    <span className="category-bento-sub">{item.sub}</span>
                  </div>
                  <span className="category-bento-arrow" aria-hidden="true">
                    <ArrowRight size={15} />
                  </span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 3. FEATURED VENDORS / SUPPLIERS */}
      <div className="section-cream">
        <section className="section-wrap">
          <Reveal>
            <div className="section-header-row">
              <div>
                <div className="editorial-eyebrow">Verified Trade Directory</div>
                <h2 className="editorial-section-title">Featured Vendors &amp; Studios</h2>
                <p className="editorial-section-lead">
                  Live supplier and studio profiles stored in our directory. Sample seed listings are
                  badged as Demo.
                </p>
              </div>
              <Link to="/listing" className="editorial-text-cta">
                <span>View Full Directory</span>
                <ArrowRight size={15} className="btn-arrow" />
              </Link>
            </div>
          </Reveal>

          {vendorsLoading ? (
            <div className="editorial-vendor-grid">
              {[1, 2, 3].map((n) => (
                <div key={n} className="skeleton-card">
                  <div className="skeleton-shimmer" style={{ height: 200 }} />
                  <div style={{ padding: 20 }}>
                    <div className="skeleton-shimmer" style={{ height: 14, width: '45%', borderRadius: 6, marginBottom: 12 }} />
                    <div className="skeleton-shimmer" style={{ height: 22, width: '80%', borderRadius: 6, marginBottom: 10 }} />
                    <div className="skeleton-shimmer" style={{ height: 42, width: '100%', borderRadius: 8 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : vendorsError ? (
            <div className="empty-state-box" style={{ background: '#FFFFFF' }}>
              <h3>Could Not Load Featured Vendors</h3>
              <p>{vendorsError}</p>
              <button type="button" className="btn-editorial-primary" onClick={loadHomepageData}>
                Retry
              </button>
            </div>
          ) : vendors.length === 0 ? (
            <div className="empty-state-box" style={{ background: '#FFFFFF' }}>
              <h3>No Published Vendors Yet</h3>
              <p>Create your business profile to appear in the Featured Vendors directory.</p>
              <Link to="/sign-up" className="btn-editorial-primary">
                Join as Vendor
              </Link>
            </div>
          ) : (
            <div className="editorial-vendor-grid">
              {vendors.map((vendor, idx) => (
                <Reveal key={vendor.id} delay={idx * 70}>
                  <VendorCard
                    item={vendor}
                    onViewProfile={openProfileModal}
                    onContact={openInquiryModal}
                    onToggleFavorite={toggleFavorite}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 4. INTERIOR INSPIRATION SECTION */}
      <section className="section-wrap">
        <Reveal>
          <div className="section-header-row">
            <div>
              <div className="editorial-eyebrow">Editorial Gallery</div>
              <h2 className="editorial-section-title">Inspiration for Every Space</h2>
              <p className="editorial-section-lead">
                Explore curated spatial themes and jump directly to matching material specialists.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="inspiration-grid">
          {INSPIRATION_SPACES.map((space, idx) => (
            <Reveal
              key={space.title}
              variant="scale"
              delay={idx * 65}
              className={`inspiration-card ${space.span}`}
            >
              <button
                type="button"
                onClick={() => navigateByCategoryMatch({ label: space.title, match: space.match })}
                style={{
                  position: 'absolute',
                  inset: 0,
                  border: 'none',
                  background: 'none',
                  padding: 0,
                  width: '100%',
                  height: '100%',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <img src={space.image} alt={space.title} loading="lazy" />
                <div className="inspiration-card-overlay">
                  <span className="inspiration-card-tag">{space.tag}</span>
                  <h3 className="inspiration-card-title">{space.title}</h3>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 5. HOW IT WORKS SECTION */}
      <div className="section-cream">
        <section className="section-wrap">
          <Reveal>
            <div className="section-header-row">
              <div>
                <div className="editorial-eyebrow">Seamless Process</div>
                <h2 className="editorial-section-title">How It Works</h2>
              </div>
              <Link to="/my-account/rfq" className="editorial-text-cta">
                <span>Request Quotations</span>
                <ArrowRight size={15} className="btn-arrow" />
              </Link>
            </div>
          </Reveal>

          <div className="process-grid">
            {PROCESS_STEPS.map((step, idx) => (
              <Reveal key={step.num} delay={idx * 90}>
                <div className="process-step-card">
                  <div className="process-step-num">{step.num}</div>
                  <h3 className="process-step-title">{step.title}</h3>
                  <p className="process-step-desc">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </div>

      {/* 6. TESTIMONIALS REDESIGN (CAROUSEL) */}
      <section className="section-wrap">
        <Reveal>
          <div className="section-header-row">
            <div>
              <div className="editorial-eyebrow">Community Feedback</div>
              <h2 className="editorial-section-title">Trusted Across Studios &amp; Suppliers</h2>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="testimonial-stage">
            <div key={currentTestimonial.handle} className="testimonial-slide-content">
              <Quote size={26} style={{ color: '#927054' }} />
              <blockquote className="testimonial-big-quote">
                &ldquo;{currentTestimonial.quote}&rdquo;
              </blockquote>
              <div className="testimonial-person-row">
                <div className="testimonial-initials">{currentTestimonial.initials}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--dark-brown)' }}>
                    {currentTestimonial.name}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--secondary-brown)' }}>
                    {currentTestimonial.handle}
                  </div>
                </div>
              </div>
            </div>

            <div className="testimonial-controls">
              <div className="testimonial-arrow-group">
                <button
                  type="button"
                  className="carousel-arrow-btn"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setActiveTestimonial((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                  }
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  className="carousel-arrow-btn"
                  aria-label="Next testimonial"
                  onClick={() => setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length)}
                >
                  <ArrowRight size={16} />
                </button>
              </div>

              <div className="carousel-dots" role="tablist" aria-label="Testimonial slides">
                {TESTIMONIALS.map((item, idx) => (
                  <button
                    key={item.handle}
                    type="button"
                    role="tab"
                    aria-selected={activeTestimonial === idx}
                    aria-label={`Show testimonial from ${item.name}`}
                    className={`carousel-dot ${activeTestimonial === idx ? 'active' : ''}`}
                    onClick={() => setActiveTestimonial(idx)}
                  />
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 7. SECTIONS BELOW TESTIMONIALS (REDESIGNED) */}
      <div className="section-cream">
        <section className="section-wrap" style={{ display: 'flex', flexDirection: 'column', gap: 60 }}>
          {/* A. TRENDING SEARCHES (ORGANIZED CLUSTERS + SEARCH CHIPS) */}
          <Reveal>
            <div>
              <div className="editorial-eyebrow">Curated Keywords</div>
              <h2 className="editorial-section-title" style={{ marginBottom: 24 }}>
                Trending Searches
              </h2>
              <div className="trending-clusters-grid">
                {TRENDING_CLUSTERS.map((cluster) => (
                  <div key={cluster.title} className="trending-cluster-card">
                    <h3 className="trending-cluster-title">{cluster.title}</h3>
                    <div className="trending-chips-wrap">
                      {cluster.items.map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="trending-chip-btn"
                          onClick={() => handleTrendingClick(term)}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* B. POPULAR CATEGORIES (COMPACT IMAGE-BASED CARDS) */}
          <Reveal>
            <div>
              <div className="editorial-eyebrow">All Disciplines</div>
              <h2 className="editorial-section-title" style={{ marginBottom: 24 }}>
                Popular Categories
              </h2>
              <div className="compact-categories-grid">
                {POPULAR_CATEGORIES.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className="compact-category-card"
                    onClick={() => navigateByCategoryMatch(item)}
                  >
                    <div className="compact-category-thumb">
                      <img src={item.image} alt={item.label} loading="lazy" />
                    </div>
                    <span className="compact-category-name">{item.label}</span>
                    <ArrowRight size={14} className="btn-arrow" style={{ color: 'var(--secondary-brown)', flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          {/* C. POPULAR CITIES (BALANCED CITY CARDS) */}
          <Reveal>
            <div>
              <div className="editorial-eyebrow">Pan-India Reach</div>
              <h2 className="editorial-section-title" style={{ marginBottom: 24 }}>
                Popular Cities
              </h2>
              <div className="cities-cards-grid">
                {POPULAR_CITIES.map((cityObj) => (
                  <button
                    key={cityObj.label}
                    type="button"
                    className="city-editorial-card"
                    onClick={() => handleCityClick(cityObj)}
                  >
                    <div>
                      <div className="city-editorial-name">{cityObj.label}</div>
                      <div className="city-editorial-sub" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={12} /> {cityObj.region}
                      </div>
                    </div>
                    <ArrowRight size={16} className="btn-arrow" style={{ color: 'var(--secondary-brown)' }} />
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        </section>
      </div>

      {/* 8. COMPLETELY NEW PREMIUM FOOTER (#38271F) */}
      <Footer categories={categories} />

      {/* Vendor Detail Modal */}
      <Modal
        isOpen={Boolean(selectedVendor)}
        onClose={() => setSelectedVendor(null)}
        title={selectedVendor?.company_name || 'Vendor Details'}
        maxWidth={600}
      >
        {selectedVendor && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge badge-teal">{selectedVendor.category_name}</span>
              <span className="badge badge-gray">{selectedVendor.listing_type}</span>
              {selectedVendor.is_demo && <span className="badge badge-amber">Demo Sample Listing</span>}
            </div>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-body)' }}>
              {selectedVendor.about}
            </p>
            <div className="form-section-card" style={{ marginBottom: 0, padding: 14 }}>
              <div style={{ fontSize: 13, marginBottom: 10 }}>
                <strong>Address:</strong> {selectedVendor.address}, {selectedVendor.area}, {selectedVendor.city},{' '}
                {selectedVendor.state} - {selectedVendor.zipcode}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={async () => {
                    await api.post(`/api/listings/${selectedVendor.id}/track-contact?channel=call`).catch(() => {});
                    showToast(`Contact: ${selectedVendor.contact_no}`, 'info');
                  }}
                >
                  <Phone size={14} /> {selectedVendor.contact_no}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setSelectedVendor(null);
                    openInquiryModal(selectedVendor);
                  }}
                >
                  <Mail size={14} /> Send Inquiry
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Direct Inquiry Modal */}
      <Modal
        isOpen={Boolean(inquiryVendor)}
        onClose={() => setInquiryVendor(null)}
        title={`Enquire — ${inquiryVendor?.company_name || ''}`}
      >
        <form onSubmit={handleInquirySubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="form-label">Your Name <span className="req-star">*</span></label>
            <input
              type="text"
              className="form-control"
              value={inquiryForm.sender_name}
              onChange={(e) => setInquiryForm((p) => ({ ...p, sender_name: e.target.value }))}
              required
            />
          </div>
          <div className="form-grid-2">
            <div>
              <label className="form-label">Email <span className="req-star">*</span></label>
              <input
                type="email"
                className="form-control"
                value={inquiryForm.sender_email}
                onChange={(e) => setInquiryForm((p) => ({ ...p, sender_email: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="form-label">Mobile <span className="req-star">*</span></label>
              <input
                type="tel"
                className="form-control"
                value={inquiryForm.sender_mobile}
                onChange={(e) => setInquiryForm((p) => ({ ...p, sender_mobile: e.target.value }))}
                required
              />
            </div>
          </div>
          <div>
            <label className="form-label">Subject <span className="req-star">*</span></label>
            <input
              type="text"
              className="form-control"
              value={inquiryForm.subject}
              onChange={(e) => setInquiryForm((p) => ({ ...p, subject: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="form-label">Requirement / Message <span className="req-star">*</span></label>
            <textarea
              className="form-textarea"
              placeholder="Describe your project requirement..."
              value={inquiryForm.message}
              onChange={(e) => setInquiryForm((p) => ({ ...p, message: e.target.value }))}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setInquiryVendor(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={sendingInquiry}>
              {sendingInquiry ? 'Sending...' : 'Send Inquiry'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
