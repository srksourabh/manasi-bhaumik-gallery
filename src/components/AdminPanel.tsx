import React, { useState } from 'react';
import {
  Check,
  Cpu,
  Eye,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AIAnalysis,
  Artwork,
  CollectionInfo,
  CurrencyCode,
  ItemType,
} from '../types/artwork';
import { analyzeImageWithAI, formatPrice } from '../utils/aiAnalyzer';
import { AILabPage } from './ShopAndPages';

interface AdminPanelProps {
  isLoggedIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
  artworks: Artwork[];
  collections: CollectionInfo[];
  currency: CurrencyCode;
  onAddArtwork: (art: Artwork, newCollection?: CollectionInfo) => void;
  onUpdatePrice: (id: string, newPriceUSD: number) => void;
  onDeleteArtwork: (id: string) => void;
  onInspectArtwork: (art: Artwork) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isLoggedIn,
  onLogin,
  onLogout,
  artworks,
  collections,
  currency,
  onAddArtwork,
  onUpdatePrice,
  onDeleteArtwork,
  onInspectArtwork,
}) => {
  const [email, setEmail] = useState('manasi@manasibhaumik.com');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Add new artwork state
  const [title, setTitle] = useState('');
  const [artistName, setArtistName] = useState('Manasi Bhaumik');
  const [itemType, setItemType] = useState<ItemType>('Painting');
  const [medium, setMedium] = useState('Acrylic & Ink on Archival Paper');
  const [collectionSlug, setCollectionSlug] = useState(
    collections[0]?.slug || 'its-2027-and-youre-in-the-studio'
  );
  const [priceUSD, setPriceUSD] = useState<number>(85);
  const [editionSize, setEditionSize] = useState<number>(25);
  const [description, setDescription] = useState('');
  const [imageSrc, setImageSrc] = useState('');
  const [aspectRatio, setAspectRatio] = useState(0.75);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiPreview, setAiPreview] = useState<AIAnalysis | null>(null);
  const [publishNotice, setPublishNotice] = useState('');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<number>(0);
  const [adminTab, setAdminTab] = useState<'studio' | 'ailab'>('studio');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      email.trim().toLowerCase() === 'manasi@manasibhaumik.com' &&
      (password === 'studio2027' || password === 'manasi2027')
    ) {
      setAuthError('');
      onLogin();
    } else {
      setAuthError('Invalid credentials. Use studio2027 for Manasi’s studio.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setImageSrc(dataUrl);
      const inferredTitle =
        title ||
        file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
      if (!title) setTitle(inferredTitle);

      setAnalyzing(true);
      const result = await analyzeImageWithAI(dataUrl, inferredTitle);
      setAiPreview(result.analysis);
      setPriceUSD(result.suggestedPriceUSD);
      setAspectRatio(result.aspectRatio);
      setAnalyzing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRunAnalysis = async () => {
    if (!imageSrc) return;
    setAnalyzing(true);
    const result = await analyzeImageWithAI(imageSrc, title || 'Untitled Study');
    setAiPreview(result.analysis);
    setPriceUSD(result.suggestedPriceUSD);
    setAspectRatio(result.aspectRatio);
    setAnalyzing(false);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageSrc || !title.trim()) return;

    const col = collections.find((c) => c.slug === collectionSlug) || collections[0];
    const finalAnalysis: AIAnalysis = aiPreview || {
      styleClassification: '2027 Studio Original — AI Curated',
      dominantPalette: [
        { hex: '#111110', name: 'Obsidian Ink' },
        { hex: '#F2F2F0', name: 'Gallery Chalk' },
      ],
      compositionScore: 93,
      brushworkSignature: 'Hand-painted studio brushwork with archival pigment density.',
      culturalMotifs: ['2027 Studio Edition', 'Manasi Bhaumik Original'],
      lightingAndMood: 'Balanced gallery daylight illumination.',
      aiValuationNote: `2027 Neural Curatorial Index: Verified edition pricing for "${title}".`,
      confidence: 96.4,
      analyzedAt: new Date().toISOString().split('T')[0],
    };

    const effectiveEditionSize = itemType === 'Photograph' ? Number(editionSize) || 25 : 1;

    const newArt: Artwork = {
      id: `art-${Date.now()}`,
      slug: title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      title: title.trim(),
      artist: artistName.trim() || 'Manasi Bhaumik',
      itemType,
      year: 2027,
      collectionSlug: col.slug,
      collectionTitle: col.title,
      src: imageSrc,
      ratio: aspectRatio,
      basePriceUSD: Number(priceUSD) || 80,
      editionSize: effectiveEditionSize,
      editionsRemaining: effectiveEditionSize,
      medium: medium.trim() || 'Mixed Media on Paper',
      description:
        description.trim() ||
        `${title.trim()} — a 2027 ${itemType.toLowerCase()} by ${artistName.trim() || 'Manasi Bhaumik'}, catalogued with AI pigment and composition telemetry.`,
      aiAnalysis: finalAnalysis,
      featured: true,
    };

    onAddArtwork(newArt);
    setTitle('');
    setDescription('');
    setImageSrc('');
    setAiPreview(null);
    setPublishNotice(`Published "${newArt.title}" to live gallery & shop.`);
    setTimeout(() => setPublishNotice(''), 4000);
  };

  if (!isLoggedIn) {
    return (
      <div className="page-container admin-login-wrap">
        <div className="admin-login-card">
          <span className="mono-xs muted">MANASI BHAUMIK · STUDIO ADMIN</span>
          <h1>ARTIST SIGN IN</h1>
          <p className="admin-login-sub">
            Sign in to inspect your 2027 catalog, adjust edition pricing, and
            upload new photographs with automated AI visual analysis.
          </p>

          <form onSubmit={handleLoginSubmit} className="admin-login-form">
            <label>
              <span className="mono-xs muted">STUDIO EMAIL</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              <span className="mono-xs muted">PASSCODE</span>
              <input
                type="password"
                required
                placeholder="Enter studio passcode"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {authError && <p className="auth-error">{authError}</p>}
            <button type="submit" className="add-bag-cta">
              SIGN IN TO STUDIO
            </button>
          </form>

          <div className="demo-creds-box">
            <span className="mono-xs muted">STUDIO ACCESS CREDENTIALS</span>
            <p>
              Email: <code>manasi@manasibhaumik.com</code> · Passcode:{' '}
              <code>studio2027</code>
            </p>
            <button
              type="button"
              className="demo-fill-btn"
              onClick={() => {
                setEmail('manasi@manasibhaumik.com');
                setPassword('studio2027');
                onLogin();
              }}
            >
              One-Click Artist Sign In →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const avgScore = Math.round(
    artworks.reduce((s, a) => s + a.aiAnalysis.compositionScore, 0) /
      Math.max(1, artworks.length)
  );

  return (
    <div className="page-container admin-dashboard">
      <div className="admin-top-bar">
        <div>
          <span className="mono-xs muted">SIGNED IN AS MANASI BHAUMIK · 2027</span>
          <h1>ARTIST STUDIO PORTAL</h1>
        </div>
        <button className="social-pill" onClick={onLogout}>
          <LogOut size={14} /> Sign out
        </button>
      </div>

      {/* Artist Portal Section Switcher: Studio Upload & Inventory | AI Lab */}
      <div className="filter-pills" style={{ marginBottom: '2rem' }}>
        <button
          className={`filter-pill ${adminTab === 'studio' ? 'is-active' : ''}`}
          onClick={() => setAdminTab('studio')}
        >
          STUDIO UPLOAD &amp; INVENTORY ({artworks.length})
        </button>
        <button
          className={`filter-pill ${adminTab === 'ailab' ? 'is-active' : ''}`}
          onClick={() => setAdminTab('ailab')}
        >
          2027 AI LAB &amp; TELEMETRY
        </button>
      </div>

      {adminTab === 'ailab' ? (
        <AILabPage
          artworks={artworks}
          currency={currency}
          onSelectArtwork={onInspectArtwork}
        />
      ) : (
        <>

      {/* Studio KPI Strip */}
      <div className="admin-kpi-grid">
        <div className="kpi-card">
          <span className="mono-xs muted">CATALOGUED WORKS</span>
          <strong>{artworks.length}</strong>
        </div>
        <div className="kpi-card">
          <span className="mono-xs muted">COLLECTIONS</span>
          <strong>{collections.length}</strong>
        </div>
        <div className="kpi-card">
          <span className="mono-xs muted">AVG AI SCORE</span>
          <strong>{avgScore} / 100</strong>
        </div>
        <div className="kpi-card">
          <span className="mono-xs muted">ARCHIVE YEAR</span>
          <strong>2027</strong>
        </div>
      </div>

      <div className="admin-main-grid">
        {/* Left: Add New Photograph + AI Analysis */}
        <section className="admin-upload-panel">
          <div className="panel-head">
            <Plus size={16} />
            <h2>ADD NEW PHOTOGRAPH / PAINTING</h2>
          </div>

          {publishNotice && (
            <div className="publish-toast">
              <Check size={14} /> {publishNotice}
            </div>
          )}

          <form onSubmit={handlePublish} className="admin-upload-form">
            <label className="upload-dropzone">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                hidden
              />
              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt="Upload preview"
                  className="upload-preview-img"
                />
              ) : (
                <div className="upload-placeholder">
                  <Upload size={22} />
                  <span>Click to upload a photograph or painting</span>
                  <span className="mono-xs muted">
                    JPG, PNG, WEBP · AUTO AI ANALYSIS
                  </span>
                </div>
              )}
            </label>

            <div className="form-row-2">
              <label>
                <span className="mono-xs muted">ITEM TYPE</span>
                <select
                  value={itemType}
                  onChange={(e) => {
                    const t = e.target.value as ItemType;
                    setItemType(t);
                    if (t !== 'Photograph') setEditionSize(1);
                    else if (editionSize === 1) setEditionSize(25);
                  }}
                >
                  <option value="Painting">Painting (1-of-1 Unique)</option>
                  <option value="Photograph">Photograph (Edition Prints)</option>
                  <option value="Sculpture">Sculpture (1-of-1 Unique)</option>
                </select>
              </label>
              <label>
                <span className="mono-xs muted">ARTIST NAME</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Manasi Bhaumik"
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                <span className="mono-xs muted">ARTWORK TITLE</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Autumn Ghat in Varanasi"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label>
                <span className="mono-xs muted">COLLECTION</span>
                <select
                  value={collectionSlug}
                  onChange={(e) => setCollectionSlug(e.target.value)}
                >
                  {collections.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-row-3">
              <label>
                <span className="mono-xs muted">BASE PRICE (USD)</span>
                <input
                  type="number"
                  min={10}
                  required
                  value={priceUSD}
                  onChange={(e) => setPriceUSD(Number(e.target.value))}
                />
              </label>
              <label>
                <span className="mono-xs muted">
                  {itemType === 'Photograph' ? 'EDITION SIZE' : 'EDITION (LOCKED)'}
                </span>
                <input
                  type="number"
                  min={1}
                  disabled={itemType !== 'Photograph'}
                  value={itemType === 'Photograph' ? editionSize : 1}
                  onChange={(e) => setEditionSize(Number(e.target.value))}
                />
              </label>
              <label>
                <span className="mono-xs muted">MEDIUM</span>
                <input
                  type="text"
                  value={medium}
                  onChange={(e) => setMedium(e.target.value)}
                />
              </label>
            </div>

            <label>
              <span className="mono-xs muted">CURATORIAL DESCRIPTION</span>
              <textarea
                rows={3}
                placeholder="Describe the inspiration, medium, or story..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>

            {imageSrc && (
              <button
                type="button"
                className="social-pill"
                onClick={handleRunAnalysis}
                disabled={analyzing}
              >
                <Cpu size={14} />
                {analyzing ? 'ANALYZING PIGMENTS...' : 'RE-RUN AI VISUAL ANALYSIS'}
              </button>
            )}

            {aiPreview && (
              <div className="ai-preview-box">
                <div className="ai-dossier-head">
                  <span className="ai-badge">
                    <Sparkles size={11} /> AI ANALYSIS READY
                  </span>
                  <span className="mono-xs">
                    SCORE {aiPreview.compositionScore}/100 · {aiPreview.confidence}%
                  </span>
                </div>
                <p className="mono-xs">{aiPreview.styleClassification}</p>
                <div className="palette-swatches">
                  {aiPreview.dominantPalette.map((c) => (
                    <div key={c.hex} className="swatch-chip">
                      <span
                        className="swatch-dot"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="mono-xs">{c.name}</span>
                    </div>
                  ))}
                </div>
                <p className="ai-lab-desc">{aiPreview.brushworkSignature}</p>
              </div>
            )}

            <button
              type="submit"
              className="add-bag-cta"
              disabled={!imageSrc || !title.trim()}
            >
              PUBLISH TO GALLERY &amp; SHOP
            </button>
          </form>
        </section>

        {/* Right: Inventory Check & Price Management */}
        <section className="admin-inventory-panel">
          <div className="panel-head">
            <h2>CATALOG INVENTORY ({artworks.length})</h2>
          </div>

          <div className="inventory-list">
            {artworks.map((art) => (
              <div key={art.id} className="inventory-row">
                <img src={art.src} alt={art.title} className="inv-thumb" />
                <div className="inv-info">
                  <span className="inv-title">{art.title}</span>
                  <span className="mono-xs muted">
                    {art.artist} · {art.itemType} · AI {art.aiAnalysis.compositionScore}/100
                  </span>
                  <div className="inv-price-line">
                    {editingPriceId === art.id ? (
                      <div className="inline-price-edit">
                        <input
                          type="number"
                          value={tempPrice}
                          onChange={(e) => setTempPrice(Number(e.target.value))}
                        />
                        <button
                          className="save-price-btn"
                          onClick={() => {
                            onUpdatePrice(art.id, tempPrice);
                            setEditingPriceId(null);
                          }}
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <button
                        className="price-edit-trigger"
                        onClick={() => {
                          setEditingPriceId(art.id);
                          setTempPrice(art.basePriceUSD);
                        }}
                        title="Click to edit base USD price"
                      >
                        {formatPrice(art.basePriceUSD, currency)} (USD $
                        {art.basePriceUSD}) · Edit
                      </button>
                    )}
                  </div>
                </div>
                <div className="inv-actions">
                  <button
                    className="icon-btn"
                    onClick={() => onInspectArtwork(art)}
                    title="Inspect in gallery"
                    aria-label="Inspect artwork"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    className="icon-btn danger"
                    onClick={() => onDeleteArtwork(art.id)}
                    title="Remove artwork"
                    aria-label="Remove artwork"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
        </>
      )}
    </div>
  );
};
