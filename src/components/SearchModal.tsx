import React, { useEffect, useRef, useState } from 'react';
import { Search, Sparkles, X } from 'lucide-react';
import type { Artwork, CollectionInfo, CurrencyCode } from '../types/artwork';
import { formatPrice } from '../utils/aiAnalyzer';

interface SearchModalProps {
  open: boolean;
  artworks: Artwork[];
  collections: CollectionInfo[];
  currency: CurrencyCode;
  onClose: () => void;
  onSelectArtwork: (art: Artwork) => void;
  onSelectCollection: (slug: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  artworks,
  collections,
  currency,
  onClose,
  onSelectArtwork,
  onSelectCollection,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedCollections = collections.filter(
    (c) =>
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
  );
  const matchedArtworks = artworks.filter(
    (a) =>
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.collectionTitle.toLowerCase().includes(q) ||
      a.aiAnalysis.styleClassification.toLowerCase().includes(q) ||
      a.medium.toLowerCase().includes(q)
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="search-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Search artworks and collections"
      >
        <div className="search-input-bar">
          <Search size={16} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search paintings, AI styles, or 2027 collections..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              className="clear-search"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              CLEAR
            </button>
          )}
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={18} />
          </button>
        </div>

        <div className="search-results">
          <div className="search-group">
            <span className="mono-xs muted">COLLECTIONS ({matchedCollections.length})</span>
            {matchedCollections.map((col) => (
              <button
                key={col.slug}
                className="search-col-row"
                onClick={() => {
                  onSelectCollection(col.slug);
                  onClose();
                }}
              >
                <span>{col.title}</span>
                <span className="mono-xs muted">{col.year} →</span>
              </button>
            ))}
          </div>

          <div className="search-group">
            <span className="mono-xs muted">SHOP PRINTS ({matchedArtworks.length})</span>
            {matchedArtworks.map((art) => (
              <button
                key={art.id}
                className="search-art-row"
                onClick={() => {
                  onSelectArtwork(art);
                  onClose();
                }}
              >
                <img src={art.src} alt={art.title} />
                <div className="search-art-meta">
                  <span className="search-art-title">{art.title}</span>
                  <span className="mono-xs muted">
                    {art.artist} · {art.itemType}
                  </span>
                </div>
                <div className="search-art-right">
                  <span>
                    {art.itemType === 'Photograph' ? 'From ' : ''}
                    {formatPrice(art.basePriceUSD, currency)}
                  </span>
                  <span className="mono-xs">
                    <Sparkles size={10} /> {art.aiAnalysis.compositionScore}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
