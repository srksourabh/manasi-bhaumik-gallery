import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { CartItem, CurrencyCode } from '../types/artwork';
import { formatPrice } from '../utils/aiAnalyzer';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  currency: CurrencyCode;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  currency,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}) => {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const subtotalUSD = items.reduce(
    (sum, item) => sum + item.unitPriceUSD * item.quantity,
    0
  );

  const handleCheckout = () => {
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ items, subtotalUSD, currency }),
    }).catch(() => {});
    setCheckedOut(true);
    setTimeout(() => {
      onClearCart();
    }, 300);
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="cart-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="Your Bag"
      >
        <div className="drawer-head">
          <h2>YOUR BAG</h2>
          <button
            className="icon-btn"
            onClick={() => {
              setCheckedOut(false);
              onClose();
            }}
            aria-label="Close bag"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {checkedOut ? (
            <div className="checkout-success">
              <CheckCircle2 size={32} />
              <h3>ORDER RECEIVED</h3>
              <p>
                Thank you for collecting Manasi Bhaumik’s 2027 edition. Your
                AI-verified provenance certificate and tracking details will
                arrive shortly.
              </p>
              <button
                className="keep-looking-btn"
                onClick={() => {
                  setCheckedOut(false);
                  onClose();
                }}
              >
                KEEP LOOKING
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-bag">
              <p>Your bag is currently empty.</p>
              <button className="keep-looking-btn" onClick={onClose}>
                KEEP LOOKING
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {items.map((item) => (
                <div key={item.id} className="cart-item">
                  <img src={item.src} alt={item.title} className="cart-thumb" />
                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <span className="cart-item-title">{item.title}</span>
                      <span className="cart-item-price">
                        {formatPrice(item.unitPriceUSD * item.quantity, currency)}
                      </span>
                    </div>
                    <p className="cart-item-variant">
                      {item.artist} · {item.itemType}
                      {item.itemType === 'Photograph' && item.paper
                        ? ` · ${item.paper} · ${item.size} · ${item.signature} · ${item.frame}${item.frameColor ? ` (${item.frameColor})` : ''}`
                        : ' · 1 of 1 Original Piece'}
                    </p>
                    <div className="cart-item-actions">
                      {item.itemType === 'Photograph' ? (
                        <div className="mini-stepper">
                          <button
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <span className="mono-xs muted">QTY: 1 (UNIQUE)</span>
                      )}
                      <button
                        className="remove-link"
                        onClick={() => onRemove(item.id)}
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {!checkedOut && items.length > 0 && (
          <div className="drawer-foot">
            <div className="subtotal-row">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotalUSD, currency)}</strong>
            </div>
            <button className="checkout-cta" onClick={handleCheckout}>
              GO TO CHECKOUT
            </button>
            <button className="keep-looking-btn" onClick={onClose}>
              KEEP LOOKING
            </button>
            <p className="drawer-support">studio@manasibhaumik.com</p>
          </div>
        )}
      </aside>
    </div>
  );
};
