import React, { useState } from 'react';
import { Bookmark, Check, LogOut, Trash2 } from 'lucide-react';
import type { Artwork, CurrencyCode } from '../types/artwork';
import { formatPrice } from '../utils/aiAnalyzer';

export interface ViewerProfile {
  name: string;
  email: string;
}

interface ViewerSignInProps {
  viewer: ViewerProfile | null;
  onSignIn: (profile: ViewerProfile) => void;
  onSignOut: () => void;
  shortlistedArtworks: Artwork[];
  currency: CurrencyCode;
  onRemoveShortlist: (id: string) => void;
  onSelectArtwork: (art: Artwork) => void;
  onBrowseShop: () => void;
}

export const ViewerSignIn: React.FC<ViewerSignInProps> = ({
  viewer,
  onSignIn,
  onSignOut,
  shortlistedArtworks,
  currency,
  onRemoveShortlist,
  onSelectArtwork,
  onBrowseShop,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onSignIn({ name: name.trim(), email: email.trim() });
  };

  if (!viewer) {
    return (
      <div className="page-container admin-login-wrap">
        <div className="admin-login-card">
          <span className="mono-xs muted">COLLECTOR &amp; VIEWER ACCESS</span>
          <h1>VIEWER SIGN IN</h1>
          <p className="admin-login-sub">
            Sign in to shortlist and bookmark your favorite paintings from
            Manasi Bhaumik’s 2027 collection.
          </p>

          <form onSubmit={handleSubmit} className="admin-login-form">
            <label>
              <span className="mono-xs muted">YOUR NAME</span>
              <input
                type="text"
                required
                placeholder="e.g. Aarav Sen"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              <span className="mono-xs muted">EMAIL ADDRESS</span>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button type="submit" className="add-bag-cta">
              SIGN IN TO SHORTLIST
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="admin-top-bar">
        <div>
          <span className="mono-xs muted">
            <Check size={11} /> SIGNED IN AS {viewer.name.toUpperCase()} ({viewer.email})
          </span>
          <h1>YOUR SHORTLISTED WORKS ({shortlistedArtworks.length})</h1>
        </div>
        <button className="social-pill" onClick={onSignOut}>
          <LogOut size={14} /> Sign out
        </button>
      </div>

      {shortlistedArtworks.length === 0 ? (
        <div className="empty-bag" style={{ border: '1px solid var(--line)', padding: '3rem' }}>
          <Bookmark size={28} />
          <p>You haven’t shortlisted any paintings yet. Tap the bookmark icon on any work to save it here.</p>
          <button className="add-bag-cta" style={{ maxWidth: 260 }} onClick={onBrowseShop}>
            EXPLORE THE COLLECTION
          </button>
        </div>
      ) : (
        <div className="shop-grid">
          {shortlistedArtworks.map((art) => (
            <div key={art.id} className="shop-card">
              <div
                className="shop-card-img-wrap"
                onClick={() => onSelectArtwork(art)}
              >
                <img src={art.src} alt={art.title} loading="lazy" />
              </div>
              <div className="shop-card-body">
                <div className="shop-card-top">
                  <button
                    className="shop-card-title"
                    onClick={() => onSelectArtwork(art)}
                  >
                    {art.title}
                  </button>
                  <button
                    className="icon-btn danger"
                    onClick={() => onRemoveShortlist(art.id)}
                    aria-label="Remove from shortlist"
                    title="Remove from shortlist"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <span className="mono-xs muted">
                  {art.artist} · {art.itemType.toUpperCase()}
                </span>
                <div className="shop-card-foot">
                  <strong>
                    {art.itemType === 'Photograph' ? 'From ' : ''}
                    {formatPrice(art.basePriceUSD, currency)}
                  </strong>
                  <button
                    className="mini-view-link"
                    onClick={() => onSelectArtwork(art)}
                  >
                    Inspect →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
