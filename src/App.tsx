import { useEffect, useState } from 'react';
import { INITIAL_ARTWORKS, INITIAL_COLLECTIONS } from './data/artworks';
import type {
  Artwork,
  CartItem,
  CollectionInfo,
  CurrencyCode,
  FrameColorOption,
  FrameOption,
  PaperOption,
  SignatureOption,
  SizeOption,
} from './types/artwork';
import { Header } from './components/Header';
import type { PageRoute } from './components/Header';
import { RotundaGallery } from './components/RotundaGallery';
import { ProductDetail } from './components/ProductDetail';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { Footer, InfoPage, ShopIndex } from './components/ShopAndPages';
import { AdminPanel } from './components/AdminPanel';
import { ViewerSignIn } from './components/ViewerSignIn';
import type { ViewerProfile } from './components/ViewerSignIn';

const STORAGE_ARTWORKS = 'manasi_2027_artworks_v1';
const STORAGE_CART = 'manasi_2027_cart_v1';
const STORAGE_WISHLIST = 'manasi_2027_wishlist_v1';
const STORAGE_ADMIN = 'manasi_2027_admin_logged_in';
const STORAGE_VIEWER = 'manasi_2027_viewer_v1';

function routeFromPath(pathname: string): PageRoute {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/admin') return 'admin';
  if (p === '/sign-in') return 'viewer';
  if (p === '/shop') return 'shop';
  if (p === '/info') return 'info';
  if (p === '/saved') return 'wishlist';
  return 'home';
}

function pathFromRoute(r: PageRoute): string {
  switch (r) {
    case 'admin':
      return '/admin';
    case 'viewer':
      return '/sign-in';
    case 'shop':
      return '/shop';
    case 'info':
      return '/info';
    case 'wishlist':
      return '/saved';
    case 'product':
      return '/shop';
    default:
      return '/';
  }
}

export function App() {
  const [artworks, setArtworks] = useState<Artwork[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ARTWORKS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_ARTWORKS;
  });

  const [collections] = useState<CollectionInfo[]>(INITIAL_COLLECTIONS);
  const [route, setRoute] = useState<PageRoute>(() =>
    routeFromPath(window.location.pathname)
  );
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [shopFilter, setShopFilter] = useState<string | null>(null);

  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CART);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_WISHLIST);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_ADMIN) === 'true';
  });

  const [viewer, setViewer] = useState<ViewerProfile | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_VIEWER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const onPopState = () => {
      setRoute(routeFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/artworks');
        if (!res.ok) return;
        const data = (await res.json()) as { artworks?: Artwork[] };
        if (!active) return;
        if (data.artworks && data.artworks.length > 0) {
          setArtworks(data.artworks);
        } else {
          await fetch('/api/artworks/seed', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ artworks: INITIAL_ARTWORKS }),
          });
        }
      } catch {
        // local dev without worker falls back cleanly to localStorage/INITIAL_ARTWORKS
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ARTWORKS, JSON.stringify(artworks));
    } catch {
      // ignore quota errors
    }
  }, [artworks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    if (nextRoute !== 'shop') setShopFilter(null);
    const nextPath = pathFromRoute(nextRoute);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openArtwork = (art: Artwork) => {
    setSelectedArtwork(art);
    setRoute('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCollection = (slug: string) => {
    setShopFilter(slug);
    setRoute('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSave = (id: string) => {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addToBag = (payload: {
    artwork: Artwork;
    paper?: PaperOption;
    size?: SizeOption;
    signature?: SignatureOption;
    frame?: FrameOption;
    frameColor?: FrameColorOption;
    unitPriceUSD: number;
    quantity: number;
  }) => {
    const isPhotograph = payload.artwork.itemType === 'Photograph';
    const key = isPhotograph
      ? [
          payload.artwork.id,
          payload.paper,
          payload.size,
          payload.signature,
          payload.frame,
          payload.frameColor || '',
        ].join('|')
      : `${payload.artwork.id}|unique`;

    setCart((prev) => {
      const existing = prev.find((i) => i.id === key);
      if (existing) {
        if (!isPhotograph) return prev; // Unique 1-of-1 painting/sculpture cannot exceed 1
        return prev.map((i) =>
          i.id === key ? { ...i, quantity: i.quantity + payload.quantity } : i
        );
      }
      return [
        ...prev,
        {
          id: key,
          artworkId: payload.artwork.id,
          title: payload.artwork.title,
          artist: payload.artwork.artist,
          itemType: payload.artwork.itemType || 'Painting',
          src: payload.artwork.src,
          collectionTitle: payload.artwork.collectionTitle,
          paper: payload.paper,
          size: payload.size,
          signature: payload.signature,
          frame: payload.frame,
          frameColor: payload.frameColor,
          unitPriceUSD: payload.unitPriceUSD,
          quantity: isPhotograph ? payload.quantity : 1,
        },
      ];
    });
    setCartOpen(true);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          if (item.itemType !== 'Photograph' && delta > 0) return item;
          return { ...item, quantity: item.quantity + delta };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const totalBagCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="app-shell">
      <div className="grain-overlay" aria-hidden="true" />

      <Header
        route={route}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        cartCount={totalBagCount}
        wishlistCount={wishlistIds.length}
        currency={currency}
        onCurrencyChange={setCurrency}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        isViewerLoggedIn={!!viewer}
      />

      <main>
        {route === 'home' && (
          <RotundaGallery
            artworks={artworks}
            collections={collections}
            currency={currency}
            theme={theme}
            onSelectArtwork={openArtwork}
            onViewCollection={openCollection}
          />
        )}

        {route === 'shop' && (
          <ShopIndex
            artworks={artworks}
            collections={collections}
            activeCollectionFilter={shopFilter}
            onFilterChange={setShopFilter}
            currency={currency}
            wishlistIds={wishlistIds}
            onToggleSave={toggleSave}
            onSelectArtwork={openArtwork}
          />
        )}

        {route === 'wishlist' && (
          <ShopIndex
            artworks={artworks.filter((a) => wishlistIds.includes(a.id))}
            collections={collections}
            activeCollectionFilter={null}
            onFilterChange={() => {}}
            currency={currency}
            wishlistIds={wishlistIds}
            onToggleSave={toggleSave}
            onSelectArtwork={openArtwork}
          />
        )}

        {route === 'viewer' && (
          <ViewerSignIn
            viewer={viewer}
            onSignIn={(profile) => {
              setViewer(profile);
              localStorage.setItem(STORAGE_VIEWER, JSON.stringify(profile));
            }}
            onSignOut={() => {
              setViewer(null);
              localStorage.removeItem(STORAGE_VIEWER);
            }}
            shortlistedArtworks={artworks.filter((a) => wishlistIds.includes(a.id))}
            currency={currency}
            onRemoveShortlist={toggleSave}
            onSelectArtwork={openArtwork}
            onBrowseShop={() => navigate('shop')}
          />
        )}

        {route === 'info' && (
          <InfoPage artworks={artworks} onSelectArtwork={openArtwork} />
        )}

        {route === 'product' && selectedArtwork && (
          <ProductDetail
            artwork={
              artworks.find((a) => a.id === selectedArtwork.id) || selectedArtwork
            }
            allArtworks={artworks}
            currency={currency}
            isSaved={wishlistIds.includes(selectedArtwork.id)}
            onToggleSave={toggleSave}
            onBackToShop={() => navigate('shop')}
            onSelectArtwork={openArtwork}
            onAddToBag={addToBag}
          />
        )}

        {route === 'admin' && (
          <AdminPanel
            isLoggedIn={isAdminLoggedIn}
            onLogin={() => {
              setIsAdminLoggedIn(true);
              localStorage.setItem(STORAGE_ADMIN, 'true');
            }}
            onLogout={() => {
              setIsAdminLoggedIn(false);
              localStorage.removeItem(STORAGE_ADMIN);
            }}
            artworks={artworks}
            collections={collections}
            currency={currency}
            onAddArtwork={(newArt) => {
              setArtworks((prev) => [newArt, ...prev]);
              fetch('/api/artworks', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(newArt),
              }).catch(() => {});
            }}
            onUpdatePrice={(id, newPriceUSD) => {
              setArtworks((prev) =>
                prev.map((a) =>
                  a.id === id ? { ...a, basePriceUSD: newPriceUSD } : a
                )
              );
              fetch(`/api/artworks/${encodeURIComponent(id)}`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ basePriceUSD: newPriceUSD }),
              }).catch(() => {});
            }}
            onDeleteArtwork={(id) => {
              setArtworks((prev) => prev.filter((a) => a.id !== id));
              fetch(`/api/artworks/${encodeURIComponent(id)}`, {
                method: 'DELETE',
              }).catch(() => {});
            }}
            onInspectArtwork={openArtwork}
          />
        )}
      </main>

      {route !== 'home' && <Footer />}

      <SearchModal
        open={searchOpen}
        artworks={artworks}
        collections={collections}
        currency={currency}
        onClose={() => setSearchOpen(false)}
        onSelectArtwork={openArtwork}
        onSelectCollection={openCollection}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        currency={currency}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeCartItem}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}

export default App;
