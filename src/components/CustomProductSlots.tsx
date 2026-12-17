import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Feather, Pencil, Trash2, ArrowRight, Crown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CustomSlot, Product } from '../types';
import { AddProductModal } from './AddProductModal';
import {
  ROYAL_SPRING,
  VIEWPORT_ONCE,
  fadeUpVariants,
  staggerGridVariants,
  staggerCardVariants,
} from '../lib/motion';
import { sanitizeImageUrl } from '../lib/sanitize';

interface CustomProductSlotsProps {
  compact?: boolean;
}

export const CustomProductSlots: React.FC<CustomProductSlotsProps> = ({ compact = false }) => {
  const {
    customSlots,
    products,
    viewProduct,
    clearCustomSlot,
    addExtraCustomSlot,
    t,
    tCategory,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [activeSlot, setActiveSlot] = useState<CustomSlot | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const openSlotForCreate = (slot: CustomSlot) => {
    setActiveSlot(slot);
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openSlotForEdit = (slot: CustomSlot, product: Product) => {
    setActiveSlot(slot);
    setEditingProduct(product);
    setModalOpen(true);
  };

  const filledCount = customSlots.filter((s) =>
    Boolean(s.productId && products.some((p) => p.id === s.productId))
  ).length;

  return (
    <section
      className={compact ? 'mb-6' : 'max-w-7xl mx-auto px-4 md:px-6 py-12 w-full'}
      id="custom-slots-section"
    >
      <motion.div
        variants={fadeUpVariants}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6"
      >
        <div>
          <div className="flex items-center gap-2 text-brand-gold font-semibold text-[11px] uppercase tracking-[0.2em] mb-1">
            <Crown size={13} />
            <span>{t('bespokeShowcase')}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-serif font-semibold text-brand-maroon tracking-tight">
            {t('customSlotsTitle')}
          </h2>
          <p className="text-xs text-brand-muted mt-1 font-sans">
            {filledCount} {t('ofLabel')} {customSlots.length} {t('slotsConfiguredSuffix')}
          </p>
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={addExtraCustomSlot}
          disabled={customSlots.length >= 24}
          id="add-extra-custom-slot-button"
          className="text-xs text-brand-maroon hover:bg-brand-maroon hover:text-brand-cream font-semibold flex items-center gap-1.5 cursor-pointer bg-brand-ivory px-4 py-2 rounded-sm border border-brand-gold/60 transition-colors w-fit whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <Plus size={14} /> {t('addNewSlot')}
        </motion.button>
      </motion.div>

      <motion.div
        variants={staggerGridVariants}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'lg:grid-cols-3' : 'lg:grid-cols-3'} gap-6`}
      >
        {customSlots.map((slot) => {
          const assignedProduct = slot.productId
            ? products.find((p) => p.id === slot.productId) || null
            : null;

          if (!assignedProduct) {
            return (
              <motion.div
                key={slot.slotId}
                variants={staggerCardVariants}
                whileHover={{ y: -3 }}
                transition={ROYAL_SPRING}
                onClick={() => openSlotForCreate(slot)}
                id={`custom-slot-${slot.slotId}`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openSlotForCreate(slot);
                  }
                }}
                className="group relative z-10 bg-brand-ivory/95 hover:bg-brand-blush/70 rounded-sm border border-dashed border-brand-gold/70 hover:border-brand-maroon p-6 flex flex-col justify-between min-h-[300px] shadow-[0_12px_28px_-16px_rgba(74,14,30,0.16)] hover:shadow-[0_18px_36px_-16px_rgba(74,14,30,0.24)] transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.16em] text-brand-gold">
                  <span>{slot.label}</span>
                  <span>{t('slotOpen')}</span>
                </div>

                <div className="flex flex-col items-center text-center my-6 gap-3">
                  <div className="w-12 h-12 rounded-sm bg-brand-blush text-brand-maroon border border-brand-pink group-hover:bg-brand-maroon group-hover:text-brand-gold-bright transition-colors flex items-center justify-center">
                    <Plus size={22} strokeWidth={1.7} />
                  </div>
                  <h3 className="font-serif font-semibold text-xl text-brand-maroon">
                    {t('addCustomisedProduct')}
                  </h3>
                  <p className="text-xs text-brand-muted max-w-[24ch] leading-relaxed font-sans">
                    {t('slotEmptyDesc')}
                  </p>
                </div>

                <div className="pt-3 border-t border-brand-pink/60 flex items-center justify-between text-xs font-semibold text-brand-maroon group-hover:text-brand-wine">
                  <span>{t('configureSlot')} {slot.label}</span>
                  <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </motion.div>
            );
          }

          const safeImg = sanitizeImageUrl(assignedProduct.image) || '/curated_gift_package.jpg';
          const customTraits = [
            assignedProduct.engravingAvailable ? t('engravingTrait') : null,
            assignedProduct.colorAvailable && assignedProduct.colors?.length
              ? `${assignedProduct.colors.length} ${t('finishesTrait')}`
              : null,
            assignedProduct.sizeAvailable && assignedProduct.sizes?.length
              ? `${assignedProduct.sizes.length} ${t('sizesTrait')}`
              : null,
          ].filter(Boolean);

          return (
            <motion.div
              key={slot.slotId}
              variants={staggerCardVariants}
              whileHover={{ y: -4 }}
              transition={ROYAL_SPRING}
              id={`custom-slot-${slot.slotId}`}
              className="group relative z-10 bg-brand-ivory rounded-sm border border-brand-pink hover:border-brand-gold shadow-[0_12px_28px_-16px_rgba(74,14,30,0.16)] hover:shadow-[0_18px_36px_-16px_rgba(74,14,30,0.25)] transition-all flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div
                  onClick={() => viewProduct(assignedProduct.id)}
                  className="aspect-square bg-[#FAF7F0] border-b border-brand-pink/50 relative flex items-center justify-center cursor-pointer overflow-hidden"
                >
                  <img
                    src={safeImg}
                    alt={assignedProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain p-4 group-hover:scale-103 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 bg-brand-maroon text-brand-gold-light font-mono font-semibold text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-sm border border-brand-gold/40">
                    {slot.label}
                  </span>
                </div>

                <div className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-brand-gold font-medium">
                    <span>{tCategory(assignedProduct.category)}</span>
                    {assignedProduct.availability && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {assignedProduct.availability.toLowerCase().includes('out')
                            ? t('outOfStock')
                            : assignedProduct.availability.toLowerCase().includes('made')
                              ? t('madeToOrder')
                              : assignedProduct.availability.toLowerCase().includes('pre')
                                ? t('preOrder')
                                : t('inStock')}
                        </span>
                      </>
                    )}
                  </div>

                  <h3
                    onClick={() => viewProduct(assignedProduct.id)}
                    className="font-serif font-semibold text-lg text-brand-maroon hover:text-brand-rose cursor-pointer leading-snug line-clamp-2 transition-colors"
                  >
                    {assignedProduct.name}
                  </h3>

                  {customTraits.length > 0 && (
                    <p className="text-[11px] text-brand-muted flex items-center gap-1.5 mt-0.5">
                      <Feather size={12} className="text-brand-gold shrink-0" />
                      <span>{customTraits.join(' · ')}</span>
                    </p>
                  )}

                  <div className="flex items-baseline gap-2 mt-2 pt-2 border-t border-brand-pink/50">
                    <span className="text-base font-semibold text-brand-wine font-mono tabular-nums">
                      ₹{assignedProduct.price}
                    </span>
                    {assignedProduct.originalPrice > assignedProduct.price && (
                      <span className="text-xs text-brand-muted/70 line-through font-mono tabular-nums">
                        ₹{assignedProduct.originalPrice}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 flex items-center gap-2">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => viewProduct(assignedProduct.id)}
                  className="flex-1 bg-brand-maroon hover:bg-brand-wine text-brand-gold-light text-xs font-semibold py-2 px-3 rounded-sm transition-colors cursor-pointer text-center whitespace-nowrap"
                >
                  {t('personaliseAndView')}
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => openSlotForEdit(slot, assignedProduct)}
                  title="Edit product in this slot"
                  aria-label={`Edit ${slot.label}`}
                  className="p-2 rounded-sm border border-brand-pink bg-brand-blush/60 hover:bg-brand-blush text-brand-maroon transition-colors cursor-pointer"
                >
                  <Pencil size={14} />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => clearCustomSlot(slot.slotId)}
                  title="Clear slot"
                  aria-label={`Clear ${slot.label}`}
                  className="p-2 rounded-sm border border-brand-pink bg-brand-ivory hover:bg-brand-blush text-brand-rose transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <AddProductModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        targetSlotId={activeSlot?.slotId || null}
        targetSlotLabel={activeSlot?.label || null}
        editingProduct={editingProduct}
      />
    </section>
  );
};
