import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, ShoppingBag, ArrowLeft, Tag, ShieldCheck, Gift } from 'lucide-react';

export const CartPage: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    setPage,
    viewProduct,
    promoApplied,
    applyPromo,
    removePromo
  } = useApp();

  const [promoCode, setPromoCode] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const discount = promoApplied ? (subtotal * promoApplied.discountPercentage) / 100 : 0;

  const shippingThreshold = 999;
  const shippingCost = subtotal >= shippingThreshold ? 0 : 99;
  const total = subtotal - discount + shippingCost;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    const res = applyPromo(promoCode);
    setPromoFeedback(res);
    if (res.success) {
      setPromoCode('');
    }
  };

  const handleQtyChange = (itemId: string, change: number, currentQty: number) => {
    updateCartQuantity(itemId, currentQty + change);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center flex flex-col items-center justify-center gap-6" id="empty-cart">
        <div className="w-18 h-18 bg-brand-blush text-brand-maroon rounded-sm flex items-center justify-center border border-brand-pink">
          <ShoppingBag size={30} strokeWidth={1.6} />
        </div>
        <div>
          <h2 className="font-serif font-semibold text-2xl text-brand-maroon">Your Gifting Bag is Empty</h2>
          <p className="text-sm text-brand-muted max-w-md mx-auto mt-2 leading-relaxed font-sans">
            You haven't selected any keepsakes yet. Explore our curated collections to find something memorable.
          </p>
        </div>
        <button
          onClick={() => setPage('shop')}
          className="bg-brand-maroon hover:bg-brand-wine text-brand-gold-light text-xs font-semibold px-7 py-3 rounded-sm border border-brand-gold/50 transition-colors uppercase tracking-wider cursor-pointer"
        >
          Explore Gift Registry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8" id="cart-page-root">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold mb-1">
          Registry Bag
        </p>
        <h1 className="font-serif font-semibold text-2xl md:text-3xl text-brand-maroon">
          Your Selected Keepsakes
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-4 md:p-6 flex flex-col gap-4">
            {cart.map(item => {
              const p = item.personalization;
              const hasOptions = p.selectedColor || p.selectedSize || p.engravingText;

              return (
                <div key={item.id} className="pb-4 border-b border-brand-pink/50 last:border-0 last:pb-0 flex flex-col sm:flex-row gap-4 justify-between">
                  <div className="flex gap-4">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-20 h-20 md:w-24 md:h-24 object-contain bg-[#FAF7F0] p-1 rounded-sm border border-brand-pink cursor-pointer hover:opacity-90 shrink-0"
                      onClick={() => viewProduct(item.product.id)}
                    />
                    <div className="flex flex-col gap-1 max-w-md">
                      <span className="text-[10px] text-brand-gold font-semibold uppercase tracking-[0.14em]">
                        {item.product.category}
                      </span>
                      <h3
                        onClick={() => viewProduct(item.product.id)}
                        className="font-serif font-semibold text-base text-brand-maroon hover:text-brand-rose cursor-pointer leading-snug line-clamp-2"
                      >
                        {item.product.name}
                      </h3>

                      {hasOptions && (
                        <div className="mt-1.5 p-2.5 bg-brand-blush/60 rounded-sm border border-brand-pink text-[11px] font-sans text-brand-dark flex flex-col gap-1">
                          {p.selectedColor && (
                            <span>
                              <strong>Finish:</strong> {p.selectedColor}
                            </span>
                          )}
                          {p.selectedSize && (
                            <span>
                              <strong>Edition:</strong> {p.selectedSize}
                            </span>
                          )}
                          {p.engravingText && (
                            <span className="text-brand-maroon font-medium">
                              <strong>Engraving:</strong> "{p.engravingText}"
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col justify-between items-end gap-3 shrink-0">
                    <span className="text-sm font-semibold text-brand-wine font-mono tabular-nums">
                      ₹{item.product.price * item.quantity}
                    </span>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-brand-pink rounded-sm bg-brand-cream p-0.5">
                        <button
                          onClick={() => handleQtyChange(item.id, -1, item.quantity)}
                          className="p-1.5 text-brand-maroon hover:text-brand-rose disabled:text-brand-pink cursor-pointer"
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <span className="px-3 text-xs font-semibold text-brand-maroon font-mono tabular-nums">{item.quantity}</span>
                        <button
                          onClick={() => handleQtyChange(item.id, 1, item.quantity)}
                          className="p-1.5 text-brand-maroon hover:text-brand-rose cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-brand-muted hover:text-brand-rose transition-colors cursor-pointer"
                        title="Remove gift"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => setPage('shop')}
            className="flex items-center gap-1.5 text-xs text-brand-maroon hover:bg-brand-maroon hover:text-brand-cream font-semibold self-start mt-1 cursor-pointer bg-brand-ivory px-4 py-2 rounded-sm border border-brand-pink transition-colors"
          >
            <ArrowLeft size={14} /> Continue Browsing
          </button>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Promo Code */}
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-5 flex flex-col gap-3">
            <h3 className="font-serif font-semibold text-base text-brand-maroon flex items-center gap-1.5">
              <Tag size={14} className="text-brand-gold" /> Privilege Coupon
            </h3>

            {promoApplied ? (
              <div className="bg-brand-blush border border-brand-gold/50 rounded-sm p-3 text-xs flex items-center justify-between">
                <div className="text-brand-dark">
                  <span className="font-semibold block text-brand-maroon font-mono">{promoApplied.code} Applied</span>
                  Enjoying {promoApplied.discountPercentage}% discount.
                </div>
                <button
                  onClick={removePromo}
                  className="text-brand-muted hover:text-brand-rose text-[11px] font-semibold underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="e.g. GIFT20"
                  className="flex-1 text-xs px-3 py-2 border border-brand-pink bg-brand-cream/50 rounded-sm uppercase tracking-wider focus:outline-none focus:border-brand-gold font-mono"
                />
                <button
                  type="submit"
                  className="bg-brand-maroon hover:bg-brand-wine text-brand-cream font-semibold text-xs px-4 py-2 rounded-sm transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </form>
            )}

            {promoFeedback && (
              <div className={`text-[11px] p-2 rounded-sm border ${
                promoFeedback.success
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                  : 'bg-brand-blush text-brand-rose border-brand-pink'
              }`}>
                {promoFeedback.message}
              </div>
            )}
            <div className="text-[10px] text-brand-muted">
              Try <strong className="text-brand-maroon font-mono">COUPLE20</strong> (20% off) or{' '}
              <strong className="text-brand-maroon font-mono">FIRSTKISS</strong> (15% off).
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-6 flex flex-col gap-4 text-xs font-sans">
            <h3 className="font-serif font-semibold text-lg text-brand-maroon border-b border-brand-pink/60 pb-3">
              Order Summary
            </h3>

            <div className="flex justify-between text-brand-muted font-mono tabular-nums">
              <span>Gift Subtotal</span>
              <span>₹{subtotal}</span>
            </div>

            {promoApplied && (
              <div className="flex justify-between text-brand-rose font-mono tabular-nums">
                <span>Privilege Discount ({promoApplied.discountPercentage}%)</span>
                <span>-₹{Math.round(discount)}</span>
              </div>
            )}

            <div className="flex justify-between text-brand-muted font-mono tabular-nums">
              <span>Insured Delivery</span>
              {shippingCost === 0 ? (
                <span className="text-emerald-800 font-semibold font-sans">Complimentary</span>
              ) : (
                <span>₹{shippingCost}</span>
              )}
            </div>

            {shippingCost > 0 && (
              <div className="bg-brand-blush/70 border border-brand-pink p-2.5 rounded-sm text-[11px] text-brand-maroon leading-relaxed">
                Add <strong>₹{shippingThreshold - subtotal}</strong> more to unlock complimentary worldwide shipping.
              </div>
            )}

            <hr className="border-brand-pink/60" />

            <div className="flex justify-between text-sm font-semibold text-brand-maroon font-mono tabular-nums">
              <span>Estimated Total</span>
              <span className="text-base text-brand-maroon">₹{Math.round(total)}</span>
            </div>

            <button
              onClick={() => setPage('checkout')}
              className="w-full bg-brand-maroon hover:bg-brand-wine text-brand-gold-light font-semibold py-3.5 rounded-sm border border-brand-gold/50 transition-colors text-center uppercase tracking-wider mt-1 cursor-pointer"
            >
              Proceed to Checkout
            </button>

            <div className="flex flex-col gap-2 border-t border-brand-pink/50 pt-4 mt-1 text-[10px] text-brand-muted leading-normal">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-brand-gold shrink-0" />
                Simulated client-side checkout (no live currency charged)
              </span>
              <span className="flex items-center gap-1.5">
                <Gift size={14} className="text-brand-maroon shrink-0" />
                Includes signature ribbons and velvet pouch packaging
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
