import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Heart, MapPin, RefreshCw, Trash2 } from 'lucide-react';
import api, { extractErrorMessage, toArray, toPlainObject } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';

export default function MyFavorites() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [items, setItems] = useState([]);
  const [states, setStates] = useState([]);
  const [citiesByState, setCitiesByState] = useState({});
  const [categories, setCategories] = useState([]);

  const [stateFilter, setStateFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    Promise.all([api.get('/api/meta/categories'), api.get('/api/meta/locations')])
      .then(([catsRes, locsRes]) => {
        setCategories(toArray(catsRes.data));
        setStates(toArray(locsRes.data?.states));
        setCitiesByState(toPlainObject(locsRes.data?.cities_by_state));
      })
      .catch(() => {});
  }, []);

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const { data } = await api.get('/api/favorites', {
        params: {
          state: stateFilter || undefined,
          city: cityFilter || undefined,
          category_id: categoryFilter || undefined,
        },
      });
      setItems(toArray(data?.items));
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load favorite vendors.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [stateFilter, cityFilter, categoryFilter, showToast]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const removeFavorite = async (listingId) => {
    try {
      await api.delete(`/api/favorites/${listingId}`);
      setItems((prev) => prev.filter((item) => item.id !== listingId));
      showToast('Removed from My Favorites.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const availableCities = stateFilter ? toArray(citiesByState[stateFilter]) : [];

  return (
    <div>
      <div className="page-header-row">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 className="page-title">My Favorites</h2>
            <span className="badge badge-teal">{items.length} Listings</span>
          </div>
          <p className="page-subtitle">Listings and vendors you have bookmarked for quick access.</p>
        </div>

        <Link to="/listing" className="btn btn-outline-primary btn-sm">
          Browse More
        </Link>
      </div>

      <div className="filter-bar" style={{ gridTemplateColumns: '1fr 1fr 1fr auto' }}>
        <select
          className="form-select"
          value={stateFilter}
          onChange={(e) => {
            setStateFilter(e.target.value);
            setCityFilter('');
          }}
        >
          <option value="">All States</option>
          {states.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          className="form-select"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          disabled={!stateFilter}
        >
          <option value="">All Cities</option>
          {availableCities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          className="form-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <button type="button" className="btn btn-primary btn-sm" style={{ height: 40 }} onClick={loadFavorites}>
          Search
        </button>
      </div>

      {loading ? (
        <Loading message="Loading favorites..." />
      ) : apiError ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><AlertCircle size={24} /></div>
          <h3>Unable to Load Favorites</h3>
          <p>{apiError}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={loadFavorites}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><Heart size={24} /></div>
          <h3>No Favorite Vendors Saved</h3>
          <p>Bookmark vendors from the directory to quickly compare and send inquiries later.</p>
          <Link to="/listing" className="btn btn-primary btn-sm">
            Explore Vendor Directory
          </Link>
        </div>
      ) : (
        <div className="form-grid-2">
          {items.map((item) => (
            <div key={item.id} className="form-section-card" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <span className="badge badge-teal" style={{ marginBottom: 6 }}>{item.category_name}</span>
                  <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{item.company_name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: 'var(--text-muted)' }}>
                    <MapPin size={13} />
                    <span>{item.area}, {item.city}, {item.state}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  title="Remove favorite"
                  onClick={() => removeFavorite(item.id)}
                >
                  <Trash2 size={16} style={{ color: 'var(--danger)' }} />
                </button>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-body)', margin: '10px 0 0' }}>
                {item.about.slice(0, 120)}...
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
