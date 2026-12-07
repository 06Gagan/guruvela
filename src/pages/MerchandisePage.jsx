// src/pages/MerchandisePage.jsx
import React, { useState, useEffect } from 'react';
import { ShoppingBag, Plus, Minus, X, CheckCircle2 } from 'lucide-react';

const PRODUCTS = [
  {
    id: 'classic-scholar-hoodie',
    name: 'Classic Scholar Hoodie',
    price: 1499,
    description:
      'Heavyweight combed cotton pullover hoodie in deep academic navy. Built for late-night study sessions and winter campuses.',
    image: '/src/assets/images/merch_scholar_hoodie_1796604527360.jpg',
    imageAlt: 'Folded deep navy heavyweight cotton pullover hoodie',
    primaryAction: true,
  },
  {
    id: 'strategy-notebook',
    name: 'Strategy Notebook',
    price: 499,
    description:
      'Hardcover dot-grid notebook with 120gsm pages designed for mapping out JEE preference lists, mock analyses, and deadlines.',
    image: '/src/assets/images/merch_strategy_notebook_1796604527324.jpg',
    imageAlt: 'Matte charcoal dot-grid notebook with brushed steel pen',
    primaryAction: false,
  },
  {
    id: 'campus-water-bottle',
    name: 'Campus Water Bottle',
    price: 799,
    description:
      'Double-wall insulated brushed stainless steel flask. Keeps water chilled or coffee hot for up to 24 hours across lectures.',
    svgType: 'bottle',
    primaryAction: false,
  },
  {
    id: 'admissions-sticker-pack',
    name: 'Admissions Sticker Pack',
    price: 249,
    description:
      'Matte waterproof vinyl die-cut stickers featuring minimal IIT/NIT campus emblems and engineering typography. Pack of 6.',
    svgType: 'stickers',
    primaryAction: false,
  },
  {
    id: 'alumni-cap',
    name: 'Alumni Cap',
    price: 599,
    description:
      '100% brushed cotton twill unstructured 6-panel cap with subtle stitched crest and adjustable brass buckle.',
    svgType: 'cap',
    primaryAction: false,
  },
  {
    id: 'library-tote-bag',
    name: 'Library Tote Bag',
    price: 549,
    description:
      'Heavyweight 14oz unbleached canvas tote with navy webbed straps. Spacious enough for laptops, textbooks, and folders.',
    svgType: 'tote',
    primaryAction: false,
  },
];

function StudioProductGraphic({ type }) {
  if (type === 'bottle') {
    return (
      <svg viewBox="0 0 240 240" className="w-full h-full" aria-hidden="true">
        <rect width="240" height="240" fill="#F1F5F9" />
        <defs>
          <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="35%" stopColor="#E2E8F0" />
            <stop offset="70%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <ellipse cx="120" cy="206" rx="34" ry="7" fill="#CBD5E1" />
        <rect x="106" y="34" width="28" height="16" rx="4" fill="#334155" />
        <path d="M104 50 L136 50 L144 80 L144 198 C144 203 139 206 120 206 C101 206 96 203 96 198 L96 80 Z" fill="url(#steel)" />
        <text x="120" y="152" textAnchor="middle" fill="#002B7A" fontSize="10" fontWeight="700" letterSpacing="2">
          GURUVELA
        </text>
      </svg>
    );
  }
  if (type === 'stickers') {
    return (
      <svg viewBox="0 0 240 240" className="w-full h-full" aria-hidden="true">
        <rect width="240" height="240" fill="#0F2942" />
        <circle cx="84" cy="86" r="34" fill="#1E3A5F" stroke="#38BDF8" strokeOpacity="0.3" strokeWidth="1.5" />
        <text x="84" y="90" textAnchor="middle" fill="#E2E8F0" fontSize="12" fontWeight="700">IIT</text>
        <rect x="128" y="54" width="66" height="50" rx="8" fill="#16324F" stroke="#94A3B8" strokeOpacity="0.3" />
        <text x="161" y="83" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="700">JoSAA</text>
        <rect x="52" y="132" width="84" height="44" rx="22" fill="#002B7A" stroke="#93C5FD" strokeOpacity="0.4" />
        <text x="94" y="158" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">GURUVELA</text>
        <circle cx="168" cy="154" r="30" fill="#1E3A5F" stroke="#94A3B8" strokeOpacity="0.3" />
        <text x="168" y="158" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="700">NIT+</text>
      </svg>
    );
  }
  if (type === 'cap') {
    return (
      <svg viewBox="0 0 240 240" className="w-full h-full" aria-hidden="true">
        <rect width="240" height="240" fill="#F1F5F9" />
        <ellipse cx="120" cy="176" rx="70" ry="12" fill="#CBD5E1" />
        <path d="M58 144 C58 96 86 72 122 72 C158 72 184 96 184 144 Z" fill="#475569" />
        <path d="M56 144 C94 136 154 138 198 158 C184 170 134 172 64 156 Z" fill="#334155" />
        <circle cx="122" cy="70" r="4" fill="#1E293B" />
        <text x="122" y="118" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700" letterSpacing="1.5">
          G
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 240" className="w-full h-full" aria-hidden="true">
      <rect width="240" height="240" fill="#F1F5F9" />
      <path d="M92 94 L92 60 C92 48 102 42 120 42 C138 42 148 48 148 60 L148 94" fill="none" stroke="#002B7A" strokeWidth="8" strokeLinecap="round" />
      <rect x="64" y="92" width="112" height="114" rx="4" fill="#EAE6DF" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="120" y="152" textAnchor="middle" fill="#002B7A" fontSize="13" fontWeight="700" letterSpacing="2">
        GURUVELA
      </text>
    </svg>
  );
}

export default function MerchandisePage() {
  const [cart, setCart] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [studentEmail, setStudentEmail] = useState('');

  useEffect(() => {
    document.title = 'Guruvela Merchandise | Guruvela';
  }, []);

  const addToCart = (product) => {
    setOrderSubmitted(false);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setDrawerOpen(true);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleReserveSubmit = (e) => {
    e.preventDefault();
    if (!studentEmail.trim() || cart.length === 0) return;
    setOrderSubmitted(true);
    setCart([]);
    setStudentEmail('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            Guruvela Merchandise
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            Show your academic ambition with exclusive, high-quality collegiate gear designed for
            IIT/NIT aspirants and campus scholars.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="btn-outline py-2.5 px-4 text-xs self-start sm:self-auto"
          aria-label="Open merchandise bag"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          Bag ({totalItems})
        </button>
      </div>

      {/* 3-column Product Grid matching merchandisesection.png */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {PRODUCTS.map((product) => (
          <article
            key={product.id}
            className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col transition-shadow hover:shadow-md"
          >
            <div className="aspect-square w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-100 mb-5">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              ) : (
                <StudioProductGraphic type={product.svgType} />
              )}
            </div>

            <div className="flex items-baseline justify-between gap-3 mb-2">
              <h2 className="text-lg font-bold text-slate-900">{product.name}</h2>
              <span className="font-mono tabular-nums text-sm font-semibold text-primary shrink-0">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6 flex-1">
              {product.description}
            </p>

            <button
              type="button"
              onClick={() => addToCart(product)}
              className={
                product.primaryAction
                  ? 'btn-primary w-full py-2.5 text-xs'
                  : 'btn-outline w-full py-2.5 text-xs border-slate-300 text-primary hover:border-primary'
              }
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              Add to Bag
            </button>
          </article>
        ))}
      </div>

      {/* Interactive Bag / Pre-Order Drawer (replaces legacy window.alert) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[60] flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Merchandise bag"
        >
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Your Gear Bag ({totalItems})</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close bag"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {orderSubmitted ? (
                <div className="py-12 text-center">
                  <CheckCircle2
                    className="w-10 h-10 text-primary mx-auto mb-3"
                    aria-hidden="true"
                  />
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    Interest Registered
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    We have recorded your pre-order items and will email you campus dispatch details
                    when the next batch opens.
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-12">
                  Your bag is currently empty. Add items from the catalog to reserve campus gear.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {cart.map((item) => (
                    <li key={item.id} className="py-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                        <p className="text-xs font-mono text-slate-500 mt-0.5">
                          ₹{item.price.toLocaleString('en-IN')} each
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-7 h-7 rounded border border-slate-200 flex items-center justify-center text-slate-600 hover:border-primary"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-xs font-mono font-semibold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-7 h-7 rounded border border-slate-200 flex items-center justify-center text-slate-600 hover:border-primary"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <form
                onSubmit={handleReserveSubmit}
                className="p-6 border-t border-slate-200 bg-slate-50 space-y-4"
              >
                <div className="flex items-center justify-between text-sm font-bold text-slate-900">
                  <span>Estimated Total</span>
                  <span className="font-mono tabular-nums text-primary">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <label htmlFor="merch-email" className="form-label">
                    Student Email for Batch Notification
                  </label>
                  <input
                    id="merch-email"
                    type="email"
                    required
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="form-input"
                  />
                </div>
                <button type="submit" className="btn-primary w-full py-2.5 text-xs">
                  Reserve Pre-Order Batch
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
