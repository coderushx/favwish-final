import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Trash2, ShoppingBag, ArrowLeft, Tag, ShieldCheck, Gift } from 'lucide-react';
import { ROYAL_EASE, fadeUpVariants } from '../lib/motion';
import { sanitizeImageUrl, sanitizeText } from '../lib/sanitize';

export const CartPage: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    setPage,
    viewProduct,
    promoApplied,
    applyPromo,
    removePromo,
    t,
    tCategory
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
    const cleanCode = sanitizeText(promoCode, 32);
    if (!cleanCode) return;
    const res = applyPromo(cleanCode);
    setPromoFeedback(res);
    if (res.success) {
      setPromoCode('');
    }
  };

  const handleQtyChange = (itemId: string, change: number, currentQty: number) => {
    updateCartQuantity(itemId, Math.min(20, currentQty + change));
  };

  if (cart.length === 0) {
    return (
      <motion.div
        variants={fadeUpVariants}
        initial="hidden"
        animate="visible"
        className="max-w-3xl mx-auto px-4 py-16 text-center flex flex-col items-center justify-center gap-6"
        id="empty-cart"
      >
        <div className="w-18 h-18 bg-brand-blush text-brand-maroon rounded-sm flex items-center justify-center border border-brand-pink">
          <ShoppingBag size={30} strokeWidth={1.6} />
        </div>
        <div>
          <h2 className="font-serif font-semibold text-2xl text-brand-maroon">{t('emptyBagTitle')}</h2>
          <p className="text-sm text-brand-muted max-w-md mx-auto mt-2 leading-relaxed font-sans">
            {t('emptyBagDesc')}
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setPage('shop')}
          className="bg-brand-maroon hover:bg-brand-wine text-brand-gold-light text-xs font-semibold px-7 py-3 rounded-sm border border-brand-gold/50 transition-colors uppercase tracking-wider cursor-pointer"
        >
          {t('exploreGiftRegistry')}
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8" id="cart-page-root">
      <motion.div
        variants={fadeUpVariants}
        initial="hidden"
        animate="visible"
        className="mb-8"
      >
        <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold mb-1">
          {t('registryBag')}
        </p>
        <h1 className="font-serif font-semibold text-2xl md:text-3xl text-brand-maroon">
          {t('selectedKeepsakes')}
        </h1>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-4 md:p-6 flex flex-col gap-4">
            <AnimatePresence initial={false}>
              {cart.map(item => {
                const p = item.personalization;
                const hasOptions = p.selectedColor || p.selectedSize || p.engravingText;
                const safeThumb = sanitizeImageUrl(item.product.image) || '/favicon.ico';

                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -24, transition: { duration: 0.2, ease: ROYAL_EASE } }}
                    transition={{ duration: 0.3, ease: ROYAL_EASE }}
                    className="pb-4 border-b border-brand-pink/50 last:border-0 last:pb-0 flex flex-col sm:flex-row gap-4 justify-between"
                  >
                    <div className="flex gap-4">
                      <img
                        src={safeThumb}
                        alt={item.product.name}
                        className="w-20 h-20 md:w-24 md:h-24 object-contain bg-[#FAF7F0] p-1 rounded-sm border border-brand-pink cursor-pointer hover:opacity-90 shrink-0"
                        onClick={() => viewProduct(item.product.id)}
                      />
                      <div className="flex flex-col gap-1 max-w-md">
                        <span className="text-[10px] text-brand-gold font-semibold uppercase tracking-[0.14em]">
                          {tCategory(item.product.category)}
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
                                <strong>{t('finishLabel')}</strong> {p.selectedColor}
                              </span>
                            )}
                            {p.selectedSize && (
                              <span>
                                <strong>{t('editionLabel')}</strong> {p.selectedSize}
                              </span>
                            )}
                            {p.engravingText && (
                              <span className="text-brand-maroon font-medium">
                                <strong>{t('engravingLabel')}</strong> "{p.engravingText}"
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
                          <motion.button
                            whileTap={{ scale: 0.85 }}
                            onClick={() => handleQtyChange(item.id, -1, item.quantity)}
                            className="p-1.5 text-brand-maroon hover:text-brand-rose disabled:text-brand-pink cursor-pointer"
                            disabled={item.quantity <= 1}
                          >
                            -
                          </motion.button>
                          <span className="px-3 text-xs font-semibold text-brand-maroon font-mono tabular-nums">{item.quantity}</span>
                          <motion.button
                            whileTap={{ scale: 0.85 }}
                            onClick={() => handleQtyChange(item.id, 1, item.quantity)}
                            className="p-1.5 text-brand-maroon hover:text-brand-rose cursor-pointer"
                          >
                            +
                          </motion.button>
                        </div>

                        <motion.button
                          whileTap={{ scale: 0.88 }}
                          onClick={() => removeFromCart(item.id)}
                          className="p-2 text-brand-muted hover:text-brand-rose transition-colors cursor-pointer"
                          title="Remove gift"
                        >
                          <Trash2 size={16} />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setPage('shop')}
            className="flex items-center gap-1.5 text-xs text-brand-maroon hover:bg-brand-maroon hover:text-brand-cream font-semibold self-start mt-1 cursor-pointer bg-brand-ivory px-4 py-2 rounded-sm border border-brand-pink transition-colors"
          >
            <ArrowLeft size={14} /> {t('continueBrowsing')}
          </motion.button>
        </div>

        {/* RIGHT COLUMN */}
        <motion.div
          variants={fadeUpVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-4 flex flex-col gap-4"
        >
          {/* Promo Code */}
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-5 flex flex-col gap-3">
            <h3 className="font-serif font-semibold text-base text-brand-maroon flex items-center gap-1.5">
              <Tag size={14} className="text-brand-gold" /> {t('privilegeCoupon')}
            </h3>

            <AnimatePresence mode="wait">
              {promoApplied ? (
                <motion.div
                  key="applied"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-brand-blush border border-brand-gold/50 rounded-sm p-3 text-xs flex items-center justify-between"
                >
                  <div className="text-brand-dark">
                    <span className="font-semibold block text-brand-maroon font-mono">{promoApplied.code} {t('appliedLabel')}</span>
                    {promoApplied.discountPercentage}%
                  </div>
                  <button
                    onClick={removePromo}
                    className="text-brand-muted hover:text-brand-rose text-[11px] font-semibold underline cursor-pointer"
                  >
                    {t('removeLabel')}
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleApplyPromo}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    maxLength={32}
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="e.g. GIFT20"
                    className="flex-1 text-xs px-3 py-2 border border-brand-pink bg-brand-cream/50 rounded-sm uppercase tracking-wider focus:outline-none focus:border-brand-gold font-mono"
                  />
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    className="bg-brand-maroon hover:bg-brand-wine text-brand-cream font-semibold text-xs px-4 py-2 rounded-sm transition-colors cursor-pointer"
                  >
                    {t('applyLabel')}
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {promoFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`text-[11px] p-2 rounded-sm border ${
                    promoFeedback.success
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-brand-blush text-brand-rose border-brand-pink'
                  }`}
                >
                  {promoFeedback.message}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="text-[10px] text-brand-muted">
              Try <strong className="text-brand-maroon font-mono">COUPLE20</strong> (20% off) or{' '}
              <strong className="text-brand-maroon font-mono">FIRSTKISS</strong> (15% off).
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-6 flex flex-col gap-4 text-xs font-sans">
            <h3 className="font-serif font-semibold text-lg text-brand-maroon border-b border-brand-pink/60 pb-3">
              {t('orderSummary')}
            </h3>

            <div className="flex justify-between text-brand-muted font-mono tabular-nums">
              <span>{t('giftSubtotal')}</span>
              <span>₹{subtotal}</span>
            </div>

            {promoApplied && (
              <div className="flex justify-between text-brand-rose font-mono tabular-nums">
                <span>{t('privilegeDiscount')} ({promoApplied.discountPercentage}%)</span>
                <span>-₹{Math.round(discount)}</span>
              </div>
            )}

            <div className="flex justify-between text-brand-muted font-mono tabular-nums">
              <span>{t('insuredDelivery')}</span>
              {shippingCost === 0 ? (
                <span className="text-emerald-800 font-semibold font-sans">{t('complimentary')}</span>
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
              <span>{t('estimatedTotal')}</span>
              <span className="text-base text-brand-maroon">₹{Math.round(total)}</span>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setPage('checkout')}
              className="w-full bg-brand-maroon hover:bg-brand-wine text-brand-gold-light font-semibold py-3.5 rounded-sm border border-brand-gold/50 transition-colors text-center uppercase tracking-wider mt-1 cursor-pointer"
            >
              {t('proceedToCheckout')}
            </motion.button>

            <div className="flex flex-col gap-2 border-t border-brand-pink/50 pt-4 mt-1 text-[10px] text-brand-muted leading-normal">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-brand-gold shrink-0" />
                {t('simulatedCheckoutNote')}
              </span>
              <span className="flex items-center gap-1.5">
                <Gift size={14} className="text-brand-maroon shrink-0" />
                {t('velvetPackagingNote')}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
