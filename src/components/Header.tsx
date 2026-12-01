import React, { useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Bookmark,
  User,
  ShoppingBag,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import type { CurrencyCode } from '../types/artwork';

export type PageRoute =
  | 'home'
  | 'shop'
  | 'info'
  | 'auctions'
  | 'wishlist'
  | 'admin'
  | 'product';

interface HeaderProps {
  route: PageRoute;
  onNavigate: (route: PageRoute, param?: string) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  cartCount: number;
  wishlistCount: number;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isAdminLoggedIn: boolean;
}

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'EUR'];

export const Header: React.FC<HeaderProps> = ({
  route,
  onNavigate,
  onOpenSearch,
  onOpenCart,
  cartCount,
  wishlistCount,
  currency,
  onCurrencyChange,
  theme,
  onToggleTheme,
  isAdminLoggedIn,
}) => {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-left">
        <button
          className="brand-mark"
          onClick={() => onNavigate('home')}
          aria-label="Manasi Bhaumik — home"
          title="Manasi Bhaumik — Home"
        >
          {/* Bespoke Manasi Bhaumik Kalighat-inspired ink stamp logo */}
          <svg
            width="30"
            height="34"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M12 52C11 40 13 24 19 16C23 11 28 11 32 17C36 11 41 11 45 16C51 24 53 40 52 52H12Z"
              fill="currentColor"
            />
            <path
              d="M32 20C34.5 23 34.5 27 32 30C29.5 27 29.5 23 32 20Z"
              fill="var(--bg)"
            />
            <circle cx="32" cy="25" r="1.4" fill="currentColor" />
            <path
              d="M19 35C22 32 26.5 32 29.5 35C26.5 38 22 38 19 35Z"
              fill="var(--bg)"
            />
            <circle cx="24.5" cy="35" r="2.1" fill="currentColor" />
            <path
              d="M34.5 35C37.5 32 42 32 45 35C42 38 37.5 38 34.5 35Z"
              fill="var(--bg)"
            />
            <circle cx="39.5" cy="35" r="2.1" fill="currentColor" />
            <path
              d="M26 44C28.5 46.5 35.5 46.5 38 44"
              stroke="var(--bg)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <nav className="primary-nav" aria-label="Primary">
          <button
            className={`nav-link ${route === 'home' ? 'is-active' : ''}`}
            onClick={() => onNavigate('home')}
          >
            Index
          </button>
          <button
            className={`nav-link ${route === 'shop' ? 'is-active' : ''}`}
            onClick={() => onNavigate('shop')}
          >
            Shop
          </button>
          <button
            className={`nav-link ${route === 'info' ? 'is-active' : ''}`}
            onClick={() => onNavigate('info')}
          >
            Info
          </button>
          <button
            className={`nav-link ${route === 'auctions' ? 'is-active' : ''}`}
            onClick={() => onNavigate('auctions')}
          >
            AI Lab
          </button>

          <div className="help-wrap">
            <button
              className="nav-link help-trigger"
              onClick={() => setHelpOpen((v) => !v)}
              aria-expanded={helpOpen}
            >
              Help <ChevronDown size={12} />
            </button>
            {helpOpen && (
              <div
                className="help-popover"
                onMouseLeave={() => setHelpOpen(false)}
              >
                <p className="mono-xs muted">STUDIO SUPPORT — 2027</p>
                <p className="help-copy">
                  Archival giclée &amp; Hahnemühle editions ship worldwide from
                  Manasi Bhaumik’s studio. Every work includes an AI-verified
                  provenance dossier.
                </p>
                <div className="help-links">
                  <button
                    onClick={() => {
                      setHelpOpen(false);
                      onNavigate('info');
                    }}
                  >
                    About &amp; Exhibitions →
                  </button>
                  <button
                    onClick={() => {
                      setHelpOpen(false);
                      onNavigate('admin');
                    }}
                  >
                    Artist Admin Login →
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>
      </div>

      <div className="header-right">
        <button
          className="pill-search"
          onClick={onOpenSearch}
          aria-label="Search artworks and collections"
        >
          <Search size={13} />
          <span className="search-label">Search</span>
          <kbd className="kbd-badge">Ctrl K</kbd>
        </button>

        <div className="currency-wrap">
          <select
            className="pill-currency"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            aria-label="Currency selector"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          title={theme === 'light' ? 'Dark mode' : 'Light mode'}
        >
          {theme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button
          className={`icon-btn ${route === 'wishlist' ? 'is-active' : ''}`}
          onClick={() => onNavigate('wishlist')}
          aria-label="Saved artworks"
          title="Saved"
        >
          <Bookmark size={16} />
          {wishlistCount > 0 && <span className="dot-count">{wishlistCount}</span>}
        </button>

        <button
          className={`icon-btn ${route === 'admin' ? 'is-active' : ''}`}
          onClick={() => onNavigate('admin')}
          aria-label="Manasi Bhaumik Admin Panel"
          title={isAdminLoggedIn ? 'Admin Panel (Signed in)' : 'Artist Sign In'}
        >
          {isAdminLoggedIn ? <ShieldCheck size={16} /> : <User size={16} />}
        </button>

        <button
          className="bag-btn"
          onClick={onOpenCart}
          aria-label={`Shopping bag with ${cartCount} items`}
        >
          <ShoppingBag size={16} />
          <span className="bag-count">( {cartCount} )</span>
        </button>
      </div>
    </header>
  );
};
