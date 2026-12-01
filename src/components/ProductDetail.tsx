import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Box,
  ChevronDown,
  ChevronUp,
  Cpu,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  Artwork,
  CurrencyCode,
  FrameColorOption,
  FrameOption,
  PaperOption,
  SignatureOption,
  SizeOption,
} from '../types/artwork';
import { formatPrice } from '../utils/aiAnalyzer';

interface ProductDetailProps {
  artwork: Artwork;
  allArtworks: Artwork[];
  currency: CurrencyCode;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onBackToShop: () => void;
  onSelectArtwork: (art: Artwork) => void;
  onAddToBag: (payload: {
    artwork: Artwork;
    paper?: PaperOption;
    size?: SizeOption;
    signature?: SignatureOption;
    frame?: FrameOption;
    frameColor?: FrameColorOption;
    unitPriceUSD: number;
    quantity: number;
  }) => void;
}

const PAPER_DELTA: Record<PaperOption, number> = {
  'Budget Art Paper': 0,
  'Giclée Fine Art Paper': 25,
  'Hahnemühle German Etching': 45,
};

const SIZE_MULTIPLIER: Record<SizeOption, number> = {
  A3: 1,
  A2: 1.4,
  A1: 1.9,
  A0: 2.5,
};

const SIGNATURE_DELTA: Record<SignatureOption, number> = {
  Unsigned: 0,
  'Signed and Numbered': 30,
};

const FRAME_DELTA: Record<FrameOption, number> = {
  Unframed: 0,
  'Classic frame': 80,
  'Framed canvas': 110,
};

export const ProductDetail: React.FC<ProductDetailProps> = ({
  artwork,
  allArtworks,
  currency,
  isSaved,
  onToggleSave,
  onBackToShop,
  onSelectArtwork,
  onAddToBag,
}) => {
  const [paper, setPaper] = useState<PaperOption>('Giclée Fine Art Paper');
  const [size, setSize] = useState<SizeOption>('A3');
  const [signature, setSignature] = useState<SignatureOption>('Unsigned');
  const [frame, setFrame] = useState<FrameOption>('Unframed');
  const [frameColor, setFrameColor] = useState<FrameColorOption>('Black');
  const [quantity, setQuantity] = useState(1);
  const [readMore, setReadMore] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>('ai');
  const [roomModalOpen, setRoomModalOpen] = useState(false);

  const isPhotograph = artwork.itemType === 'Photograph';

  const unitPriceUSD = isPhotograph
    ? Math.round(
        artwork.basePriceUSD * SIZE_MULTIPLIER[size] +
          PAPER_DELTA[paper] +
          SIGNATURE_DELTA[signature] +
          FRAME_DELTA[frame]
      )
    : artwork.basePriceUSD;

  const related = allArtworks
    .filter((a) => a.id !== artwork.id)
    .slice(0, 4);

  const handleAdd = () => {
    if (isPhotograph) {
      onAddToBag({
        artwork,
        paper,
        size,
        signature,
        frame,
        frameColor: frame !== 'Unframed' ? frameColor : undefined,
        unitPriceUSD,
        quantity,
      });
    } else {
      onAddToBag({
        artwork,
        unitPriceUSD,
        quantity: 1,
      });
    }
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1800);
  };

  return (
    <div className="page-container pdp-page">
      <div className="pdp-grid">
        {/* Left: Artwork Preview + View in Room + Save */}
        <div className="pdp-media-col">
          <div
            className={`pdp-artwork-stage ${
              frame !== 'Unframed' ? `has-frame frame-${frameColor.toLowerCase()}` : ''
            }`}
          >
            <img src={artwork.src} alt={artwork.title} />
          </div>

          <div className="pdp-media-actions">
            <span className="mono-xs muted">1/1 · {artwork.year}</span>
            <button
              className="view-room-btn"
              onClick={() => setRoomModalOpen(true)}
            >
              <Box size={15} />
              <span>View In Room</span>
            </button>
            <button
              className={`save-btn ${isSaved ? 'is-saved' : ''}`}
              onClick={() => onToggleSave(artwork.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save artwork'}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* AI-Based Analysis Card right below artwork */}
          <div className="ai-dossier-card">
            <div className="ai-dossier-head">
              <span className="ai-badge">
                <Sparkles size={12} /> 2027 AI-BASED VISUAL ANALYSIS
              </span>
              <span className="mono-xs">
                CONFIDENCE {artwork.aiAnalysis.confidence}%
              </span>
            </div>

            <div className="ai-metrics-grid">
              <div>
                <span className="mono-xs muted">CLASSIFICATION</span>
                <p className="ai-val">{artwork.aiAnalysis.styleClassification}</p>
              </div>
              <div>
                <span className="mono-xs muted">COMPOSITION SCORE</span>
                <p className="ai-val">{artwork.aiAnalysis.compositionScore} / 100</p>
              </div>
            </div>

            <div className="ai-palette-row">
              <span className="mono-xs muted">EXTRACTED PIGMENT PALETTE</span>
              <div className="palette-swatches">
                {artwork.aiAnalysis.dominantPalette.map((c) => (
                  <div key={c.hex} className="swatch-chip">
                    <span
                      className="swatch-dot"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="mono-xs">{c.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="ai-detail-block">
              <span className="mono-xs muted">BRUSHWORK &amp; SURFACE</span>
              <p>{artwork.aiAnalysis.brushworkSignature}</p>
            </div>

            <div className="ai-detail-block">
              <span className="mono-xs muted">LIGHTING &amp; MOOD</span>
              <p>{artwork.aiAnalysis.lightingAndMood}</p>
            </div>

            <div className="ai-detail-block">
              <span className="mono-xs muted">DETECTED MOTIFS</span>
              <div className="motif-tags">
                {artwork.aiAnalysis.culturalMotifs.map((m) => (
                  <span key={m} className="motif-pill">
                    {m}
                  </span>
                ))}
              </div>
            </div>

            <p className="ai-valuation-note">
              <Cpu size={13} /> {artwork.aiAnalysis.aiValuationNote}
            </p>
          </div>
        </div>

        {/* Right: Title, Price, Options, Accordions */}
        <div className="pdp-info-col">
          <div className="pdp-breadcrumb">
            <button className="back-link" onClick={onBackToShop}>
              <ArrowLeft size={14} /> Prints
            </button>
            <span className="muted">/</span>
            <span className="mono-xs muted">
              {artwork.collectionTitle.toUpperCase()}
            </span>
          </div>

          <h1 className="pdp-title">{artwork.title.toUpperCase()}</h1>
          <p className="pdp-artist-sub">
            By {artwork.artist} · {artwork.medium}
          </p>

          <div className="pdp-desc-wrap">
            <p className={readMore ? '' : 'line-clamp-2'}>{artwork.description}</p>
            <button
              className="read-more-btn"
              onClick={() => setReadMore((v) => !v)}
            >
              {readMore ? 'Collapse −' : 'Read more +'}
            </button>
          </div>

          <div className="pdp-price-bar">
            <span className="pdp-price">{formatPrice(unitPriceUSD, currency)}</span>
            <span className="mono-xs muted">
              {isPhotograph
                ? `LIMITED EDITION OF ${artwork.editionSize} (${artwork.editionsRemaining} LEFT)`
                : `1 OF 1 UNIQUE ${artwork.itemType.toUpperCase()} · ORIGINAL PIECE`}
            </span>
          </div>

          {isPhotograph && (
            <>
              {/* Paper Selector */}
              <div className="option-group">
                <label className="option-label">
                  PAPER: <strong>{paper}</strong>
                </label>
                <div className="chip-row">
                  {(Object.keys(PAPER_DELTA) as PaperOption[]).map((p) => (
                    <button
                      key={p}
                      className={`option-chip ${paper === p ? 'is-selected' : ''}`}
                      onClick={() => setPaper(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector */}
              <div className="option-group">
                <label className="option-label">
                  SIZE: <strong>{size}</strong>
                </label>
                <div className="chip-row">
                  {(Object.keys(SIZE_MULTIPLIER) as SizeOption[]).map((s) => (
                    <button
                      key={s}
                      className={`option-chip ${size === s ? 'is-selected' : ''}`}
                      onClick={() => setSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Signature Selector */}
              <div className="option-group">
                <label className="option-label">
                  SIGNATURE: <strong>{signature}</strong>
                </label>
                <div className="chip-row">
                  {(Object.keys(SIGNATURE_DELTA) as SignatureOption[]).map((sig) => (
                    <button
                      key={sig}
                      className={`option-chip ${signature === sig ? 'is-selected' : ''}`}
                      onClick={() => setSignature(sig)}
                    >
                      {sig}
                    </button>
                  ))}
                </div>
              </div>

              {/* Frame Selector */}
              <div className="option-group">
                <label className="option-label">
                  FRAME: <strong>{frame}</strong>
                </label>
                <div className="frame-grid">
                  {(Object.keys(FRAME_DELTA) as FrameOption[]).map((f) => (
                    <button
                      key={f}
                      className={`frame-card ${frame === f ? 'is-selected' : ''}`}
                      onClick={() => setFrame(f)}
                    >
                      <div className={`frame-mini-preview mode-${f.replace(/\s+/g, '-').toLowerCase()}`}>
                        <img src={artwork.src} alt="" />
                      </div>
                      <span>{f.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Conditional Frame Color */}
              {frame !== 'Unframed' && (
                <div className="option-group">
                  <label className="option-label">
                    FRAME COLOUR: <strong>{frameColor}</strong>
                  </label>
                  <div className="chip-row">
                    {(['Black', 'White'] as FrameColorOption[]).map((fc) => (
                      <button
                        key={fc}
                        className={`option-chip ${frameColor === fc ? 'is-selected' : ''}`}
                        onClick={() => setFrameColor(fc)}
                      >
                        {fc}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Quantity (Photographs only) + ADD TO BAG */}
          <div className={isPhotograph ? 'pdp-buy-row' : 'pdp-buy-row-single'}>
            {isPhotograph && (
              <div className="qty-stepper">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            )}
            <button className="add-bag-cta" onClick={handleAdd}>
              {addedFlash
                ? 'ADDED TO BAG ✓'
                : isPhotograph
                  ? 'ADD TO BAG'
                  : 'ADD UNIQUE PIECE TO BAG'}
            </button>
          </div>

          {/* Accordions */}
          <div className="pdp-accordions">
            {[
              {
                id: 'ai',
                title: 'AI Provenance & Analysis',
                body: `Analyzed on ${artwork.aiAnalysis.analyzedAt} with ${artwork.aiAnalysis.confidence}% confidence. Classification: ${artwork.aiAnalysis.styleClassification}.`,
              },
              {
                id: 'paper',
                title: 'Paper & Sizes',
                body: 'A3 (297 × 420 mm), A2 (420 × 594 mm), A1 (594 × 841 mm), A0 (841 × 1189 mm). Printed with archival pigment inks rated for 100+ years.',
              },
              {
                id: 'delivery',
                title: 'Delivery Info',
                body: 'Dispatched within 3–5 business days from Kolkata & London print partners in reinforced flat-pack or tube packaging.',
              },
              {
                id: 'returns',
                title: 'Returns Policy',
                body: '14-day studio guarantee. Damaged-in-transit editions are replaced immediately at zero cost.',
              },
            ].map((acc) => {
              const open = openAccordion === acc.id;
              return (
                <div key={acc.id} className="accordion-item">
                  <button
                    className="accordion-trigger"
                    onClick={() => setOpenAccordion(open ? null : acc.id)}
                  >
                    <span>{acc.title}</span>
                    {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {open && <p className="accordion-body">{acc.body}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* YOU MAY ALSO LIKE 4-card grid */}
      <section className="related-section">
        <h2 className="section-heading">YOU MAY ALSO LIKE</h2>
        <div className="four-card-grid">
          {related.map((item) => (
            <button
              key={item.id}
              className="grid-art-card"
              onClick={() => onSelectArtwork(item)}
            >
              <div className="grid-art-thumb">
                <img src={item.src} alt={item.title} loading="lazy" />
              </div>
              <div className="grid-art-meta">
                <span className="grid-art-title">{item.title}</span>
                <span className="mono-xs muted">
                  {formatPrice(item.basePriceUSD, currency)} · AI{' '}
                  {item.aiAnalysis.compositionScore}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* View In Room Modal */}
      {roomModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setRoomModalOpen(false)}
        >
          <div className="room-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setRoomModalOpen(false)}
              aria-label="Close room preview"
            >
              <X size={18} />
            </button>
            <span className="mono-xs muted">
              GALLERY WALL SIMULATION — {size} ({frame})
            </span>
            <div className="room-wall">
              <div
                className={`room-framed-art size-${size.toLowerCase()} ${
                  frame !== 'Unframed' ? `frame-${frameColor.toLowerCase()}` : ''
                }`}
              >
                <img src={artwork.src} alt={artwork.title} />
              </div>
              <div className="room-console-table" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
