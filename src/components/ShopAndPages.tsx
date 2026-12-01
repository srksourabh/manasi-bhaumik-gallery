import React, { useState } from 'react';
import { Bookmark, Cpu, ExternalLink, Sparkles } from 'lucide-react';
import type { Artwork, CollectionInfo, CurrencyCode } from '../types/artwork';
import { formatPrice } from '../utils/aiAnalyzer';

interface ShopIndexProps {
  artworks: Artwork[];
  collections: CollectionInfo[];
  activeCollectionFilter: string | null;
  onFilterChange: (slug: string | null) => void;
  currency: CurrencyCode;
  wishlistIds: string[];
  onToggleSave: (id: string) => void;
  onSelectArtwork: (art: Artwork) => void;
}

export const ShopIndex: React.FC<ShopIndexProps> = ({
  artworks,
  collections,
  activeCollectionFilter,
  onFilterChange,
  currency,
  wishlistIds,
  onToggleSave,
  onSelectArtwork,
}) => {
  const filtered = activeCollectionFilter
    ? artworks.filter((a) => a.collectionSlug === activeCollectionFilter)
    : artworks;

  return (
    <div className="page-container">
      <div className="page-hero-head">
        <span className="mono-xs muted">MANASI BHAUMIK · 2027 EDITIONS</span>
        <h1>PRINTS &amp; ORIGINALS</h1>
        <p className="page-lede">
          Archival giclée and Hahnemühle editions, each paired with 2027 AI-based
          visual &amp; pigment analysis.
        </p>
      </div>

      <div className="filter-pills">
        <button
          className={`filter-pill ${!activeCollectionFilter ? 'is-active' : ''}`}
          onClick={() => onFilterChange(null)}
        >
          ALL ({artworks.length})
        </button>
        {collections.map((c) => (
          <button
            key={c.slug}
            className={`filter-pill ${
              activeCollectionFilter === c.slug ? 'is-active' : ''
            }`}
            onClick={() => onFilterChange(c.slug)}
          >
            {c.title.toUpperCase()} (
            {artworks.filter((a) => a.collectionSlug === c.slug).length})
          </button>
        ))}
      </div>

      <div className="shop-grid">
        {filtered.map((art) => {
          const saved = wishlistIds.includes(art.id);
          return (
            <div key={art.id} className="shop-card">
              <div
                className="shop-card-img-wrap"
                onClick={() => onSelectArtwork(art)}
              >
                <img src={art.src} alt={art.title} loading="lazy" />
                <span className="shop-ai-pill">
                  <Sparkles size={10} /> AI {art.aiAnalysis.compositionScore}
                </span>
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
                    className="icon-btn"
                    onClick={() => onToggleSave(art.id)}
                    aria-label="Save artwork"
                  >
                    <Bookmark
                      size={14}
                      fill={saved ? 'currentColor' : 'none'}
                    />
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
          );
        })}
      </div>
    </div>
  );
};

interface AILabProps {
  artworks: Artwork[];
  currency: CurrencyCode;
  onSelectArtwork: (art: Artwork) => void;
}

export const AILabPage: React.FC<AILabProps> = ({
  artworks,
  currency,
  onSelectArtwork,
}) => {
  return (
    <div className="page-container">
      <div className="page-hero-head">
        <span className="mono-xs muted">NEURAL CURATORIAL ENGINE · 2027</span>
        <h1>AI-BASED PHOTO &amp; PAINTING ANALYSIS</h1>
        <p className="page-lede">
          Every photograph and painting in Manasi Bhaumik’s 2027 archive is
          indexed for pigment chroma, brushstroke signature, cultural motifs, and
          edition valuation.
        </p>
      </div>

      <div className="ai-lab-table">
        {artworks.map((art) => (
          <div key={art.id} className="ai-lab-row">
            <img
              src={art.src}
              alt={art.title}
              className="ai-lab-thumb"
              onClick={() => onSelectArtwork(art)}
            />
            <div className="ai-lab-main">
              <div className="ai-lab-title-line">
                <button
                  className="ai-lab-title"
                  onClick={() => onSelectArtwork(art)}
                >
                  {art.title}
                </button>
                <span className="ai-badge">
                  <Cpu size={11} /> SCORE {art.aiAnalysis.compositionScore}/100 ·{' '}
                  {art.aiAnalysis.confidence}% CONF
                </span>
              </div>
              <p className="mono-xs muted">
                {art.aiAnalysis.styleClassification} ·{' '}
                {formatPrice(art.basePriceUSD, currency)}
              </p>
              <p className="ai-lab-desc">{art.aiAnalysis.brushworkSignature}</p>
              <div className="palette-swatches">
                {art.aiAnalysis.dominantPalette.map((c) => (
                  <div key={c.hex} className="swatch-chip">
                    <span
                      className="swatch-dot"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="mono-xs">{c.hex}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              className="all-link"
              onClick={() => onSelectArtwork(art)}
            >
              OPEN DOSSIER →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

interface InfoPageProps {
  artworks: Artwork[];
  onSelectArtwork: (art: Artwork) => void;
}

export const InfoPage: React.FC<InfoPageProps> = ({
  artworks,
  onSelectArtwork,
}) => {
  const [ringAngle, setRingAngle] = useState(0);

  return (
    <div className="page-container info-page">
      <div className="page-hero-head">
        <span className="mono-xs muted">“MANASI BHAUMIK” · 2027</span>
        <h1>MANASI BHAUMIK</h1>
      </div>

      <div className="info-bio-grid">
        <div className="info-bio-text">
          <p className="page-lede">
            Manasi Bhaumik is a visual artist and painter celebrating Indian folk
            modernism, classical miniature storytelling, and expressive studio
            still-life.
          </p>
          <p>
            Working across gouache, tempera, fine-line kachni ink, and acrylic
            on canvas, her practice draws deeply from Kalighat patachitra,
            Jamini Roy’s bold geometric rhythm, Kishangarh Bani Thani
            portraiture, and Mithila’s auspicious bestiary.
          </p>
          <p>
            In 2027, her studio archive pairs hand-painted physical originals
            with AI-based visual &amp; pigment analysis—documenting every
            brushstroke, mineral hue, and cultural motif for collectors
            worldwide.
          </p>

          <div className="info-socials">
            <a
              href="https://www.instagram.com/manasibee_official?avpt=MXhtdXI3cjVqcWZ3bA=="
              target="_blank"
              rel="noreferrer"
              className="social-pill"
            >
              Instagram (@manasibee_official) <ExternalLink size={12} />
            </a>
            <a
              href="https://www.facebook.com/share/18ikzNMFds/"
              target="_blank"
              rel="noreferrer"
              className="social-pill"
            >
              Facebook <ExternalLink size={12} />
            </a>
          </div>
        </div>

        <div className="info-press-box">
          <span className="mono-xs muted">STUDIO &amp; COMMISSIONS</span>
          <h3>FOR PRESS, EXHIBITIONS &amp; COMMISSIONS</h3>
          <p>studio@manasibhaumik.com</p>
          <div className="info-stats">
            <div>
              <strong>2027</strong>
              <span className="mono-xs muted">ACTIVE ARCHIVE</span>
            </div>
            <div>
              <strong>{artworks.length}</strong>
              <span className="mono-xs muted">CATALOGUED WORKS</span>
            </div>
            <div>
              <strong>AI+</strong>
              <span className="mono-xs muted">NEURAL PROVENANCE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Rotatable 3D ring echoing Shutabug's /info Selected Projects */}
      <section className="info-ring-section">
        <div className="collection-list-head">
          <h2 className="collection-list-title">SELECTED STUDIO WORKS</h2>
          <div className="ring-btns">
            <button
              className="circle-step"
              onClick={() => setRingAngle((a) => a - 40)}
              aria-label="Rotate left"
            >
              ←
            </button>
            <button
              className="circle-step"
              onClick={() => setRingAngle((a) => a + 40)}
              aria-label="Rotate right"
            >
              →
            </button>
          </div>
        </div>

        <div className="info-ring-viewport">
          <div
            className="info-ring"
            style={{ transform: `translateZ(-340px) rotateY(${ringAngle}deg)` }}
          >
            {artworks.slice(0, 9).map((art, i) => (
              <button
                key={art.id}
                className="info-ring-card"
                style={{
                  transform: `rotateY(${i * 40}deg) translateZ(340px)`,
                }}
                onClick={() => onSelectArtwork(art)}
              >
                <img src={art.src} alt={art.title} />
                <span>{art.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export const Footer: React.FC = () => (
  <footer className="site-footer">
    <div className="footer-left">© Manasi Bhaumik · 2027</div>
    <div className="footer-center">
      <a
        href="https://www.instagram.com/manasibee_official?avpt=MXhtdXI3cjVqcWZ3bA=="
        target="_blank"
        rel="noreferrer"
        aria-label="Manasi Bhaumik Instagram"
      >
        Instagram
      </a>
      <a
        href="https://www.facebook.com/share/18ikzNMFds/"
        target="_blank"
        rel="noreferrer"
        aria-label="Manasi Bhaumik Facebook"
      >
        Facebook
      </a>
    </div>
    <div className="footer-right">
      Policies: Privacy, Terms and Shipping
    </div>
  </footer>
);
