import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { ProductCard } from './Homepage';
import { Star, Grid, List, RefreshCw, X, SlidersHorizontal, Gift, Plus } from 'lucide-react';
import { CATEGORIES, OCCASIONS } from '../data/products';
import { Product } from '../types';
import { AddProductModal } from './AddProductModal';
import { CustomProductSlots } from './CustomProductSlots';
import {
  ROYAL_EASE,
  ROYAL_SPRING,
  VIEWPORT_ONCE,
  fadeUpVariants,
  staggerGridVariants,
} from '../lib/motion';
import { sanitizeExternalLink, sanitizeImageUrl } from '../lib/sanitize';

export const ProductListing: React.FC = () => {
  const {
    products,
    filters,
    activeSort,
    viewMode,
    updateFilters,
    resetFilters,
    setActiveSort,
    setViewMode,
    viewProduct,
    customSlots,
    isAdmin,
    t,
    tCategory,
    tOccasion
  } = useApp();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [showCustomSlots, setShowCustomSlots] = useState(true);

  const filledCustomSlotsCount = (customSlots || []).filter((s) =>
    Boolean(s.productId && (products || []).some((p) => p.id === s.productId))
  ).length;
  const canShowCustomSlots = isAdmin || filledCustomSlotsCount > 0;

  const categories = filters?.categories || [];
  const occasions = filters?.occasions || [];
  const priceRange = filters?.priceRange || [0, 4000];
  const rating = filters?.rating ?? null;
  const search = filters?.search || '';

  const filteredProducts = (products || []).filter(product => {
    if (categories.length > 0) {
      const matchCat = filters.categories.some(cat =>
        product.category === cat ||
        product.category.toLowerCase().includes(cat.toLowerCase()) ||
        cat.toLowerCase().includes(product.category.toLowerCase()) ||
        (cat === 'Anniversary Gifts' && (product.occasion?.toLowerCase().includes('anniversary') || product.name.toLowerCase().includes('anniversary'))) ||
        (cat === 'Keepsake Boxes' && (product.name.toLowerCase().includes('box') || product.category.toLowerCase().includes('box')))
      );
      if (!matchCat) return false;
    }
    if (product.price < priceRange[0] || product.price > priceRange[1]) {
      return false;
    }
    if (rating !== null && product.rating < rating) {
      return false;
    }
    if (occasions.length > 0) {
      const matchOccasion = filters.occasions.some(occ => {
        const targetOcc = occ.toLowerCase();
        const pOcc = product.occasion ? product.occasion.toLowerCase() : '';
        const inOcc = pOcc.includes(targetOcc) || targetOcc.includes(pOcc);
        const inCat = product.category ? product.category.toLowerCase().includes(targetOcc) : false;
        const inName = product.name ? product.name.toLowerCase().includes(targetOcc) : false;
        const inDesc = product.description ? product.description.toLowerCase().includes(targetOcc) : false;
        return inOcc || inCat || inName || inDesc;
      });
      if (!matchOccasion) return false;
    }
    if (filters.search) {
      const query = filters.search.toLowerCase();
      const inName = product.name.toLowerCase().includes(query);
      const inDesc = product.description.toLowerCase().includes(query);
      const inCat = product.category.toLowerCase().includes(query);
      const inOcc = product.occasion ? product.occasion.toLowerCase().includes(query) : false;
      if (!inName && !inDesc && !inCat && !inOcc) {
        return false;
      }
    }
    return true;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (activeSort === 'price-low') return a.price - b.price;
    if (activeSort === 'price-high') return b.price - a.price;
    if (activeSort === 'newest') return b.newArrival === a.newArrival ? 0 : b.newArrival ? 1 : -1;
    if (activeSort === 'popularity') return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
    const numA = parseInt(a.id.replace(/\D/g, '') || '0', 10);
    const numB = parseInt(b.id.replace(/\D/g, '') || '0', 10);
    return numA - numB;
  });

  const handleCategoryToggle = (cat: string) => {
    const isAlreadySelected = categories.includes(cat);
    const newCategories = isAlreadySelected
      ? categories.filter(c => c !== cat)
      : [...categories, cat];
    updateFilters({ categories: newCategories });
  };

  const handleOccasionToggle = (occ: string) => {
    const isAlreadySelected = occasions.includes(occ);
    const newOccasions = isAlreadySelected
      ? occasions.filter(o => o !== occ)
      : [...occasions, occ];
    updateFilters({ occasions: newOccasions });
  };

  const removeCategoryTag = (cat: string) => {
    updateFilters({ categories: categories.filter(c => c !== cat) });
  };

  const removeOccasionTag = (occ: string) => {
    updateFilters({ occasions: occasions.filter(o => o !== occ) });
  };

  const hasActiveFilters =
    categories.length > 0 ||
    occasions.length > 0 ||
    priceRange[0] > 0 ||
    priceRange[1] < 4000 ||
    rating !== null ||
    search !== '';

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 flex flex-col lg:flex-row gap-8" id="product-listing-page">
      {/* LEFT SIDEBAR FILTERS (DESKTOP) */}
      <motion.aside
        variants={fadeUpVariants}
        initial="hidden"
        animate="visible"
        className="hidden lg:block w-64 bg-brand-ivory p-6 rounded-sm border border-brand-pink shrink-0 h-fit self-start sticky top-32"
      >
        <div className="flex items-center justify-between pb-4 border-b border-brand-pink/60 mb-5">
          <h2 className="font-serif font-semibold text-xl text-brand-maroon flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-brand-gold" /> {t('filterRegistry')}
          </h2>
          {hasActiveFilters && (
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={resetFilters}
              className="text-[11px] text-brand-rose hover:text-brand-maroon font-semibold flex items-center gap-1 hover:underline cursor-pointer"
            >
              <RefreshCw size={10} /> {t('clear')}
            </motion.button>
          )}
        </div>

        {/* Categories Checkbox Filter */}
        <div className="mb-6">
          <h3 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-brand-gold mb-3">{t('departments')}</h3>
          <div className="flex flex-col gap-2.5">
            {CATEGORIES.map(cat => (
              <label key={cat} className="flex items-center gap-2.5 text-xs text-brand-muted hover:text-brand-maroon cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={filters.categories.includes(cat)}
                  onChange={() => handleCategoryToggle(cat)}
                  className="rounded-sm w-4 h-4 border-brand-pink cursor-pointer accent-brand-maroon"
                />
                <span className={filters.categories.includes(cat) ? 'font-semibold text-brand-maroon' : ''}>{tCategory(cat)}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Occasions Checkbox Filter */}
        <div className="mb-6">
          <h3 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-brand-gold mb-3">{t('occasionsLabel')}</h3>
          <div className="flex flex-col gap-2.5">
            {OCCASIONS.map(occ => (
              <label key={occ} className="flex items-center gap-2.5 text-xs text-brand-muted hover:text-brand-maroon cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={filters.occasions.includes(occ)}
                  onChange={() => handleOccasionToggle(occ)}
                  className="rounded-sm w-4 h-4 border-brand-pink cursor-pointer accent-brand-maroon"
                />
                <span className={filters.occasions.includes(occ) ? 'font-semibold text-brand-maroon' : ''}>{tOccasion(occ)}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price Slider Filter */}
        <div className="mb-6 pb-6 border-b border-brand-pink/60">
          <h3 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-brand-gold mb-3">{t('maxPrice')}</h3>
          <div className="flex flex-col gap-2">
            <input
              type="range"
              min="0"
              max="4000"
              step="100"
              value={filters.priceRange[1]}
              onChange={(e) => updateFilters({ priceRange: [filters.priceRange[0], parseFloat(e.target.value)] })}
              className="w-full h-1.5 bg-brand-blush rounded-sm appearance-none cursor-pointer accent-brand-maroon"
            />
            <div className="flex justify-between items-center text-xs text-brand-muted font-mono tabular-nums mt-1">
              <span>₹0</span>
              <span className="text-brand-maroon font-semibold">₹{filters.priceRange[1]}</span>
            </div>
          </div>
        </div>

        {/* Rating Stars Filter */}
        <div>
          <h3 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-brand-gold mb-3">{t('minimumRating')}</h3>
          <div className="flex flex-col gap-2">
            {[4.5, 4.0, 3.5].map(r => (
              <button
                key={r}
                onClick={() => updateFilters({ rating: filters.rating === r ? null : r })}
                className={`flex items-center gap-1.5 text-xs text-left cursor-pointer transition-colors ${filters.rating === r ? 'text-brand-maroon font-semibold' : 'text-brand-muted hover:text-brand-maroon'}`}
              >
                <div className="flex text-brand-gold-bright">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      className={i < Math.floor(r) ? 'fill-brand-gold-bright text-brand-gold-bright' : 'text-brand-pink'}
                    />
                  ))}
                </div>
                <span className="font-mono text-[11px]">{t('upSuffix')} ({r})</span>
              </button>
            ))}
          </div>
        </div>
      </motion.aside>

      {/* RIGHT PRODUCT DISPLAY SECTION */}
      <section className="flex-1 flex flex-col gap-4">
        {/* QUICK OCCASION FILTER BAR */}
        <motion.div
          variants={fadeUpVariants}
          initial="hidden"
          animate="visible"
          className="bg-brand-ivory p-3 rounded-sm border border-brand-pink flex items-center overflow-x-auto gap-2 scrollbar-none"
        >
          <span className="text-[10px] font-semibold text-brand-gold uppercase tracking-[0.16em] shrink-0 mr-1 flex items-center gap-1.5 whitespace-nowrap">
            <Gift size={13} className="text-brand-maroon" /> {t('occasionsLabel')}:
          </span>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => updateFilters({ occasions: [], categories: [], search: '' })}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer transition-colors shrink-0 whitespace-nowrap border ${
              occasions.length === 0 && categories.length === 0
                ? 'bg-brand-maroon text-brand-cream border-brand-maroon'
                : 'bg-brand-blush/60 text-brand-maroon border-brand-pink hover:bg-brand-blush'
            }`}
          >
            {t('allOccasions')}
          </motion.button>
          {[
            { occ: 'Birthday' },
            { occ: 'Friendship Day' },
            { occ: 'Anniversary' },
            { occ: 'Compliment Gifts' },
            { occ: 'Long Distance' },
          ].map(item => (
            <motion.button
              whileTap={{ scale: 0.96 }}
              key={item.occ}
              onClick={() => {
                if (occasions.includes(item.occ) && occasions.length === 1) {
                  updateFilters({ occasions: [] });
                } else {
                  updateFilters({ occasions: [item.occ], categories: [], search: '' });
                }
              }}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer transition-colors shrink-0 whitespace-nowrap border ${
                occasions.includes(item.occ)
                  ? 'bg-brand-maroon text-brand-gold-light border-brand-maroon'
                  : 'bg-brand-cream text-brand-maroon border-brand-pink hover:border-brand-gold hover:bg-brand-blush/60'
              }`}
            >
              {tOccasion(item.occ)}
            </motion.button>
          ))}
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              if (categories.includes('Teddy Bears') && categories.length === 1) {
                updateFilters({ categories: [] });
              } else {
                updateFilters({ categories: ['Teddy Bears'], occasions: [], search: '' });
              }
            }}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer transition-colors shrink-0 whitespace-nowrap border ${
              categories.includes('Teddy Bears')
                ? 'bg-brand-maroon text-brand-gold-light border-brand-maroon'
                : 'bg-brand-cream text-brand-maroon border-brand-pink hover:border-brand-gold hover:bg-brand-blush/60'
            }`}
          >
            {tCategory('Teddy Bears')}
          </motion.button>
        </motion.div>

        {/* TOP STATUS BAR */}
        <motion.div
          variants={fadeUpVariants}
          initial="hidden"
          animate="visible"
          className="bg-brand-ivory p-4 rounded-sm border border-brand-pink flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="text-xs text-brand-muted">
            {search ? (
              <span>
                {t('showingLabel')} <strong className="text-brand-maroon">{filteredProducts.length}</strong> {t('resultsFor')}{' '}
                <strong className="text-brand-wine">"{search}"</strong>
              </span>
            ) : categories.length > 0 ? (
              <span>
                {t('showingLabel')} <strong className="text-brand-maroon">{filteredProducts.length}</strong> {t('giftsIn')}{' '}
                <strong className="text-brand-wine">{categories.map(tCategory).join(', ')}</strong>
              </span>
            ) : (
              <span>
                {t('showingLabel')} <strong className="text-brand-maroon">{filteredProducts.length}</strong> {t('curatedRegistryGifts')}
              </span>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 w-full sm:w-auto flex-wrap">
            {/* Sorting Selection */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-brand-muted font-semibold uppercase tracking-wider">{t('sortLabel')}</span>
              <select
                value={activeSort}
                onChange={(e) => setActiveSort(e.target.value as typeof activeSort)}
                className="bg-brand-blush/70 text-brand-maroon text-xs px-3 py-1.5 rounded-sm border border-brand-pink cursor-pointer font-medium focus:outline-none focus:border-brand-gold"
              >
                <option value="featured">{t('sortFeatured')}</option>
                <option value="popularity">{t('sortPopularity')}</option>
                <option value="price-low">{t('sortPriceLow')}</option>
                <option value="price-high">{t('sortPriceHigh')}</option>
                <option value="newest">{t('sortNewest')}</option>
              </select>
            </div>

            <div className="h-5 w-px bg-brand-pink"></div>

            {/* Grid vs List layout switcher */}
            <div className="flex items-center gap-1 bg-brand-blush p-0.5 rounded-sm border border-brand-pink/70">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-sm cursor-pointer transition-colors ${viewMode === 'grid' ? 'bg-brand-ivory text-brand-maroon shadow-xs' : 'text-brand-muted hover:text-brand-maroon'}`}
                title="Grid View"
              >
                <Grid size={14} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-sm cursor-pointer transition-colors ${viewMode === 'list' ? 'bg-brand-ivory text-brand-maroon shadow-xs' : 'text-brand-muted hover:text-brand-maroon'}`}
                title="List View"
              >
                <List size={14} />
              </button>
            </div>

            {/* Custom Slots Toggle */}
            {canShowCustomSlots && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowCustomSlots(prev => !prev)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-sm border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showCustomSlots
                    ? 'bg-brand-gold-light text-brand-maroon border-brand-gold'
                    : 'bg-brand-blush/60 text-brand-maroon border-brand-pink hover:border-brand-gold'
                }`}
              >
                {showCustomSlots ? t('hideCustomSlots') : t('customSlotsBtn')}
              </motion.button>
            )}

            {/* Add Product Button (Admin Only) */}
            {isAdmin && (
              <motion.button
                type="button"
                id="open-add-product-modal-button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setAddProductOpen(true)}
                className="bg-brand-maroon hover:bg-brand-wine text-brand-gold-light text-xs font-semibold px-3.5 py-1.5 rounded-sm flex items-center gap-1.5 border border-brand-gold/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus size={14} /> {t('addProduct')}
              </motion.button>
            )}

            {/* Mobile Filters trigger */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex items-center gap-1 bg-brand-blush text-brand-maroon border border-brand-pink px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
            >
              <SlidersHorizontal size={12} /> {t('filtersBtn')}
            </motion.button>
          </div>
        </motion.div>

        {/* ACTIVE FILTER CHIPS */}
        <AnimatePresence>
          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: ROYAL_EASE }}
              className="flex flex-wrap gap-2 items-center text-xs overflow-hidden"
            >
              <span className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">{t('activeFilters')}</span>
              {search && (
                <motion.span
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-brand-blush border border-brand-pink text-brand-maroon px-2.5 py-1 rounded-sm flex items-center gap-1.5 font-medium"
                >
                  "{search}"
                  <X size={12} className="cursor-pointer hover:text-brand-rose" onClick={() => updateFilters({ search: '' })} />
                </motion.span>
              )}
              {categories.map(cat => (
                <motion.span
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={cat}
                  className="bg-brand-blush border border-brand-pink text-brand-maroon px-2.5 py-1 rounded-sm flex items-center gap-1.5 font-medium"
                >
                  {tCategory(cat)}
                  <X size={12} className="cursor-pointer hover:text-brand-rose" onClick={() => removeCategoryTag(cat)} />
                </motion.span>
              ))}
              {occasions.map(occ => (
                <motion.span
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={occ}
                  className="bg-brand-gold-light/80 border border-brand-gold/40 text-brand-maroon px-2.5 py-1 rounded-sm flex items-center gap-1.5 font-medium"
                >
                  {tOccasion(occ)}
                  <X size={12} className="cursor-pointer hover:text-brand-rose" onClick={() => removeOccasionTag(occ)} />
                </motion.span>
              ))}
              {priceRange[1] < 4000 && (
                <motion.span
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-brand-ivory border border-brand-pink text-brand-maroon px-2.5 py-1 rounded-sm flex items-center gap-1.5 font-mono"
                >
                  ≤ ₹{priceRange[1]}
                  <X size={12} className="cursor-pointer hover:text-brand-rose" onClick={() => updateFilters({ priceRange: [priceRange[0], 4000] })} />
                </motion.span>
              )}
              {rating !== null && (
                <motion.span
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-brand-gold-light/80 border border-brand-gold/40 text-brand-maroon px-2.5 py-1 rounded-sm flex items-center gap-1.5 font-mono"
                >
                  {rating}+ ★
                  <X size={12} className="cursor-pointer hover:text-brand-rose" onClick={() => updateFilters({ rating: null })} />
                </motion.span>
              )}
              <button
                onClick={resetFilters}
                className="text-[11px] text-brand-rose hover:underline cursor-pointer font-semibold ml-1"
              >
                {t('resetAll')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CUSTOM PRODUCT SLOTS */}
        <AnimatePresence>
          {canShowCustomSlots && showCustomSlots && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: ROYAL_EASE }}
              className="overflow-hidden"
            >
              <CustomProductSlots compact />
            </motion.div>
          )}
        </AnimatePresence>

        {/* PRODUCTS RENDER */}
        {products.length === 0 ? (
          <motion.div
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="bg-brand-ivory rounded-sm p-12 border border-brand-pink text-center flex flex-col items-center justify-center gap-4"
          >
            <div className="w-14 h-14 bg-brand-blush text-brand-maroon rounded-sm flex items-center justify-center border border-brand-pink">
              <Gift size={24} />
            </div>
            <h3 className="font-serif font-semibold text-xl text-brand-maroon">{t('noItemsTitle')}</h3>
            <p className="text-xs text-brand-muted max-w-sm leading-relaxed">
              {t('emptyCatalogDesc')}
            </p>
          </motion.div>
        ) : sortedProducts.length === 0 ? (
          <motion.div
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="bg-brand-ivory rounded-sm p-12 border border-brand-pink text-center flex flex-col items-center justify-center gap-4"
          >
            <div className="w-14 h-14 bg-brand-blush text-brand-maroon rounded-sm flex items-center justify-center border border-brand-pink">
              <SlidersHorizontal size={24} />
            </div>
            <h3 className="font-serif font-semibold text-xl text-brand-maroon">{t('noMatchesTitle')}</h3>
            <p className="text-xs text-brand-muted max-w-sm leading-relaxed">
              {t('noMatchesDesc')}
            </p>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={resetFilters}
              className="bg-brand-maroon hover:bg-brand-wine text-brand-cream text-xs font-semibold px-6 py-2.5 rounded-sm transition-colors cursor-pointer"
            >
              {t('clearAllFilters')}
            </motion.button>
          </motion.div>
        ) : viewMode === 'grid' ? (
          <motion.div
            key={`grid-${activeSort}-${categories.join(',')}-${occasions.join(',')}-${search}`}
            variants={staggerGridVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {sortedProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key={`list-${activeSort}-${categories.join(',')}-${occasions.join(',')}-${search}`}
            variants={staggerGridVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-4"
          >
            {sortedProducts.map(product => (
              <ListCard key={product.id} product={product} onViewProduct={viewProduct} />
            ))}
          </motion.div>
        )}
      </section>

      {/* MOBILE FILTERS DRAWER */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex" id="mobile-filter-drawer">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 bg-brand-maroon/60 backdrop-blur-[2px]"
              onClick={() => setMobileFiltersOpen(false)}
            />

            <motion.div
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={ROYAL_SPRING}
              className="relative bg-brand-ivory w-80 max-w-full h-full p-6 flex flex-col overflow-y-auto shadow-2xl z-10 border-r border-brand-gold/40"
            >
              <div className="flex items-center justify-between pb-4 border-b border-brand-pink/60 mb-5">
                <h2 className="font-serif font-semibold text-xl text-brand-maroon">{t('filterRegistry')}</h2>
                <button onClick={() => setMobileFiltersOpen(false)} className="p-1 text-brand-muted hover:text-brand-maroon cursor-pointer">
                  <X size={20} />
                </button>
              </div>

              <div className="mb-6">
                <h3 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-brand-gold mb-3">{t('departments')}</h3>
                <div className="flex flex-col gap-2.5">
                  {CATEGORIES.map(cat => (
                    <label key={cat} className="flex items-center gap-2.5 text-xs text-brand-muted hover:text-brand-maroon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.categories.includes(cat)}
                        onChange={() => handleCategoryToggle(cat)}
                        className="rounded-sm w-4 h-4 border-brand-pink cursor-pointer accent-brand-maroon"
                      />
                      <span>{tCategory(cat)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-brand-gold mb-3">{t('occasionsLabel')}</h3>
                <div className="flex flex-col gap-2.5">
                  {OCCASIONS.map(occ => (
                    <label key={occ} className="flex items-center gap-2.5 text-xs text-brand-muted hover:text-brand-maroon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.occasions.includes(occ)}
                        onChange={() => handleOccasionToggle(occ)}
                        className="rounded-sm w-4 h-4 border-brand-pink cursor-pointer accent-brand-maroon"
                      />
                      <span>{tOccasion(occ)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6 pb-6 border-b border-brand-pink/60">
                <h3 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-brand-gold mb-3">{t('maxPrice')}</h3>
                <div className="flex flex-col gap-2">
                  <input
                    type="range"
                    min="0"
                    max="4000"
                    step="100"
                    value={filters.priceRange[1]}
                    onChange={(e) => updateFilters({ priceRange: [filters.priceRange[0], parseFloat(e.target.value)] })}
                    className="w-full h-1.5 bg-brand-blush rounded-sm appearance-none cursor-pointer accent-brand-maroon"
                  />
                  <div className="flex justify-between items-center text-xs text-brand-muted font-mono mt-1">
                    <span>₹0</span>
                    <span className="text-brand-maroon font-semibold">₹{filters.priceRange[1]}</span>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-brand-gold mb-3">{t('minimumRating')}</h3>
                <div className="flex flex-col gap-2">
                  {[4.5, 4.0, 3.5].map(r => (
                    <button
                      key={r}
                      onClick={() => updateFilters({ rating: filters.rating === r ? null : r })}
                      className={`flex items-center gap-1.5 text-xs text-left cursor-pointer transition-colors ${filters.rating === r ? 'text-brand-maroon font-semibold' : 'text-brand-muted'}`}
                    >
                      <div className="flex text-brand-gold-bright">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={13}
                            className={i < Math.floor(r) ? 'fill-brand-gold-bright text-brand-gold-bright' : 'text-brand-pink'}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[11px]">{t('upSuffix')} ({r})</span>
                    </button>
                  ))}
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setMobileFiltersOpen(false)}
                className="bg-brand-maroon text-brand-cream font-semibold py-3 rounded-sm text-xs tracking-wider uppercase mt-auto cursor-pointer text-center"
              >
                {t('applyFilters')}
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Product Modal (Admin Only) */}
      {isAdmin && (
        <AddProductModal
          isOpen={addProductOpen}
          onClose={() => setAddProductOpen(false)}
        />
      )}
    </div>
  );
};

interface ListCardProps {
  product: Product;
  onViewProduct: (id: string) => void;
}

const ListCard: React.FC<ListCardProps> = ({ product, onViewProduct }) => {
  const { t, tCategory } = useApp();
  const images = (Array.isArray(product?.images) && product.images.length > 0 ? product.images : [product?.image])
    .map(img => sanitizeImageUrl(img))
    .filter((img): img is string => Boolean(img));
  const fallbackImg = sanitizeImageUrl(product.image) || '/favicon.ico';
  const [activeImg, setActiveImg] = useState(images[0] || fallbackImg);

  const safeProductLink = sanitizeExternalLink(product.productLink);

  const discountPercentage = product.discount ?? (
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0
  );

  const badgeLabel = product.bestSeller
    ? t('tagBestseller')
    : discountPercentage > 0
      ? `-${discountPercentage}%`
      : null;

  const availabilityLabel = (product.availability || 'In Stock').toLowerCase().includes('out')
    ? t('outOfStock')
    : (product.availability || '').toLowerCase().includes('made')
      ? t('madeToOrder')
      : (product.availability || '').toLowerCase().includes('pre')
        ? t('preOrder')
        : t('inStock');

  return (
    <motion.div
      variants={fadeUpVariants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease: ROYAL_EASE }}
      className="bg-brand-ivory rounded-sm overflow-hidden border border-brand-pink hover:border-brand-gold hover:shadow-md p-4 flex flex-col sm:flex-row gap-5 transition-colors"
    >
      <div className="w-full sm:w-48 shrink-0 flex flex-col gap-2">
        <div className="aspect-square relative bg-[#FAF7F0] border border-brand-pink/80 rounded-sm overflow-hidden flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.img
              key={activeImg}
              src={activeImg}
              alt={product.name}
              initial={{ opacity: 0.4, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.4 }}
              transition={{ duration: 0.22, ease: ROYAL_EASE }}
              className="w-full h-full object-contain p-2 cursor-pointer"
              onClick={() => onViewProduct(product.id)}
              referrerPolicy="no-referrer"
            />
          </AnimatePresence>
          {badgeLabel && (
            <span className="absolute top-2 left-2 z-10 bg-brand-maroon text-brand-gold-light font-semibold text-[9px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-sm border border-brand-gold/40">
              {badgeLabel}
            </span>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImg(img)}
                className={`w-9 h-9 rounded-sm border overflow-hidden shrink-0 bg-brand-ivory p-0.5 cursor-pointer transition-all ${
                  activeImg === img ? 'border-brand-maroon ring-1 ring-brand-gold' : 'border-brand-pink opacity-65 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between py-1">
        <div>
          <span className="text-[11px] text-brand-gold uppercase tracking-[0.14em] font-semibold">{tCategory(product.category)}</span>

          <h3
            onClick={() => onViewProduct(product.id)}
            className="font-serif font-semibold text-lg text-brand-maroon hover:text-brand-rose transition-colors cursor-pointer leading-snug mt-0.5"
          >
            {product.name}
          </h3>

          <div className="flex items-center gap-1.5 mt-1 mb-2">
            <div className="flex text-brand-gold-bright">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={12}
                  className={i < Math.floor(product.rating) ? 'fill-brand-gold-bright' : 'text-brand-pink'}
                />
              ))}
            </div>
            <span className="text-[10px] text-brand-muted font-mono font-medium tabular-nums">
              {product.rating} ({product.reviewsCount} {t('reviewsLabel')})
            </span>
          </div>

          <p className="text-xs text-brand-muted line-clamp-2 md:line-clamp-3 leading-relaxed mb-4">
            {product.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-brand-pink/50 pt-3">
          <div className="flex items-baseline gap-2.5">
            <span className="text-lg font-semibold text-brand-wine font-mono tabular-nums">₹{product.price}</span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-brand-muted/70 line-through font-mono tabular-nums">₹{product.originalPrice}</span>
            )}
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${
              (product.availability || 'In Stock').toLowerCase().includes('out')
                ? 'text-brand-rose'
                : 'text-emerald-800'
            }`}>
              {availabilityLabel}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {product.engravingAvailable && (
              <span className="text-[10px] text-brand-gold uppercase tracking-wider font-semibold">
                {t('customEngravingShort')}
              </span>
            )}
            {safeProductLink ? (
              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                href={safeProductLink}
                target={safeProductLink.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="bg-brand-maroon hover:bg-brand-wine text-brand-cream text-xs font-semibold px-4 py-2 rounded-sm transition-colors cursor-pointer"
              >
                {t('shopNow')}
              </motion.a>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onViewProduct(product.id)}
                className="bg-brand-maroon hover:bg-brand-wine text-brand-cream text-xs font-semibold px-4 py-2 rounded-sm transition-colors cursor-pointer"
              >
                {t('viewProduct')}
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
