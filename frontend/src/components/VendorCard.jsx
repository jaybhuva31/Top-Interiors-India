import { ArrowUpRight, Heart, MapPin, Star } from 'lucide-react';
import { getAssetUrl } from '../services/api';
import heroLivingImg from '../assets/images/hero-living.jpg';
import catKitchenImg from '../assets/images/cat-kitchen.jpg';
import catFurnitureImg from '../assets/images/cat-furniture.jpg';
import catLightingImg from '../assets/images/cat-lighting.jpg';
import catStoneImg from '../assets/images/cat-stone.jpg';
import catDecorImg from '../assets/images/cat-decor.jpg';

const CATEGORY_FALLBACKS = {
  furniture: catFurnitureImg,
  lighting: catLightingImg,
  'modular kitchen & wardrobe': catKitchenImg,
  'flooring & tiles': catStoneImg,
  'marble & granite': catStoneImg,
  'interior turnkey contractor': heroLivingImg,
};

export function getVendorCoverImage(item) {
  if (item?.banner_url) return getAssetUrl(item.banner_url);
  const key = (item?.category_name || '').toLowerCase();
  return CATEGORY_FALLBACKS[key] || catDecorImg;
}

export default function VendorCard({
  item,
  onViewProfile,
  onContact,
  onToggleFavorite,
  showFavorite = true,
  delay = 0,
}) {
  const coverUrl = getVendorCoverImage(item);

  return (
    <article
      className="editorial-vendor-card"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="editorial-vendor-media">
        <img src={coverUrl} alt={item.company_name} loading="lazy" />
        <div className="editorial-vendor-scrim" />

        <div className="editorial-vendor-badges">
          <span className="editorial-pill-badge">{item.category_name || 'Vendor'}</span>
          {item.is_demo && <span className="editorial-pill-demo">Demo</span>}
        </div>

        {showFavorite && onToggleFavorite && (
          <button
            type="button"
            className="editorial-fav-btn"
            onClick={() => onToggleFavorite(item)}
            aria-label={item.is_favorited ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart
              size={16}
              fill={item.is_favorited ? '#684632' : 'none'}
              color={item.is_favorited ? '#684632' : '#30251F'}
            />
          </button>
        )}
      </div>

      <div className="editorial-vendor-body">
        <div className="editorial-vendor-meta">
          <span className="editorial-vendor-location">
            <MapPin size={13} />
            <span>
              {item.area ? `${item.area}, ` : ''}
              {item.city}, {item.state}
            </span>
          </span>

          <span className="editorial-vendor-rating">
            <Star size={13} fill="#927054" color="#927054" />
            <strong>{item.avg_rating || '0.0'}</strong>
            <span>({item.review_count || 0})</span>
          </span>
        </div>

        <h3 className="editorial-vendor-title">{item.company_name}</h3>
        <p className="editorial-vendor-about">
          {item.about?.slice(0, 112)}
          {item.about?.length > 112 ? '...' : ''}
        </p>

        <div className="editorial-vendor-actions">
          <button
            type="button"
            className="btn-editorial-outline"
            onClick={() => onViewProfile(item)}
          >
            <span>View Profile</span>
            <ArrowUpRight size={14} className="btn-arrow" />
          </button>
          <button
            type="button"
            className="btn-editorial-primary"
            onClick={() => onContact(item)}
          >
            <span>Enquire</span>
          </button>
        </div>
      </div>
    </article>
  );
}
