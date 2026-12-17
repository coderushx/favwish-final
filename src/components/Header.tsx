import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Search, User, Gift, Menu, X, ChevronDown, Crown, Plus, Languages, Check } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { AddProductModal } from './AddProductModal';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { ROYAL_EASE, ROYAL_SPRING, ROYAL_SCROLL_SPRING } from '../lib/motion';
import { SUPPORTED_LANGUAGES } from '../lib/i18n';

export const Header: React.FC = () => {
  const {
    cart,
    wishlist,
    setPage,
    searchQuery,
    setSearchQuery,
    updateFilters,
    currentUser,
    logout,
    language,
    setLanguage,
    t,
    tCategory,
    tOccasion
  } = useApp();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [selectedCat, setSelectedCat] = useState('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, ROYAL_SCROLL_SPRING);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({
      categories: selectedCat === 'All' ? [] : [selectedCat],
      search: localSearch
    });
    setSearchQuery(localSearch);
    setPage('shop');
  };

  const handleCategoryNavClick = (cat: string) => {
    updateFilters({
      categories: cat === 'All' ? [] : [cat],
      search: ''
    });
    setSearchQuery('');
    setLocalSearch('');
    setSelectedCat(cat === 'All' ? 'All' : cat);
    setPage('shop');
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-brand-ivory/95 backdrop-blur-md text-brand-dark border-b border-brand-pink/80 transition-shadow duration-300 ${
        scrolled ? 'shadow-md' : 'shadow-none'
      }`}
      id="app-header"
    >
      {/* Slim Regal Announcement Bar */}
      <div className="bg-brand-maroon text-[11px] text-brand-cream/95 py-1.5 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2 border-b border-brand-gold/40">
        <Crown size={12} className="text-brand-gold-bright shrink-0" />
        <span>
          {t('announcementPrefix')}{' '}
          <button
            type="button"
            onClick={() => setPage('cart')}
            className="text-brand-gold-bright hover:underline cursor-pointer font-mono font-semibold tracking-wider"
          >
            GIFT20
          </button>{' '}
          {t('announcementSuffix')}
        </span>
      </div>

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Brand Crest & Wordmark */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setPage('home')}
          className="flex items-center gap-2.5 cursor-pointer select-none group min-w-fit"
        >
          <div className="w-10 h-10 rounded-sm bg-brand-maroon flex items-center justify-center border border-brand-gold-bright/70 group-hover:bg-brand-wine transition-colors">
            <Crown className="text-brand-gold-bright transition-transform duration-300 group-hover:scale-110" size={20} strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-[26px] font-bold tracking-tight text-brand-maroon leading-none">
              FavWish
            </h1>
            <span className="text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.14em] text-brand-gold block mt-1 font-semibold leading-tight sm:whitespace-nowrap">
              {t('brandTagline')}
            </span>
          </div>
        </motion.div>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-2xl bg-brand-cream/60 rounded-sm overflow-hidden border border-brand-pink focus-within:ring-1 focus-within:ring-brand-gold focus-within:border-brand-gold transition-all"
        >
          <div className="relative">
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="bg-brand-blush text-brand-maroon text-xs px-3 h-full pr-7 border-r border-brand-pink cursor-pointer font-semibold focus:outline-none appearance-none hover:bg-brand-gold-light/60 transition-colors"
            >
              <option value="All">{t('allDepartments')}</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{tCategory(cat)}</option>
              ))}
            </select>
            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-maroon pointer-events-none" />
          </div>
          <input
            type="text"
            maxLength={120}
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="flex-1 px-4 py-2 text-xs text-brand-dark bg-transparent placeholder:text-brand-muted/70 focus:outline-none"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="submit"
            className="bg-brand-maroon hover:bg-brand-wine text-brand-cream px-5 flex items-center justify-center transition-colors cursor-pointer"
            aria-label={t('searchAriaLabel')}
          >
            <Search size={16} />
          </motion.button>
        </form>

        {/* Navigation Actions */}
        <div className="flex items-center gap-2.5 lg:gap-4 text-sm shrink-0">
          {/* Language Switcher */}
          <div className="relative" ref={langMenuRef}>
            <button
              type="button"
              id="header-language-switcher"
              onClick={() => {
                setLangMenuOpen((v) => !v);
                setAccountMenuOpen(false);
              }}
              aria-label={t('languageLabel')}
              aria-expanded={langMenuOpen}
              className="flex items-center gap-1.5 text-xs font-semibold text-brand-maroon bg-brand-cream/80 hover:bg-brand-blush border border-brand-pink px-2.5 py-1.5 rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Languages size={14} className="text-brand-gold shrink-0" />
              <span className="font-mono tracking-wider">{currentLang.shortCode}</span>
              <ChevronDown
                size={11}
                className={`text-brand-gold transition-transform duration-200 ${langMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {langMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: ROYAL_EASE }}
                  className="absolute right-0 mt-2 w-52 bg-brand-ivory text-brand-dark rounded-sm shadow-lg py-1.5 border border-brand-pink z-50"
                  role="menu"
                >
                  <div className="px-3.5 py-1.5 border-b border-brand-pink/50">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-brand-gold font-semibold">
                      {t('languageLabel')}
                    </span>
                  </div>
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const active = lang.code === language;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-brand-blush text-brand-maroon font-semibold'
                            : 'hover:bg-brand-blush/60 text-brand-dark hover:text-brand-maroon'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[10px] text-brand-gold font-semibold w-5 shrink-0">
                            {lang.shortCode}
                          </span>
                          <span className="truncate">{lang.nativeLabel}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {lang.englishLabel !== lang.nativeLabel && (
                            <span className="text-[10px] text-brand-muted">{lang.englishLabel}</span>
                          )}
                          {active && <Check size={13} className="text-brand-maroon shrink-0" />}
                        </div>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Account Info */}
          <div className="relative">
            <button
              onClick={() => {
                setLangMenuOpen(false);
                if (currentUser.loggedIn) {
                  setAccountMenuOpen(!accountMenuOpen);
                } else {
                  setPage('account');
                }
              }}
              className="hover:text-brand-rose text-brand-dark text-left transition-colors flex items-center gap-1.5 cursor-pointer py-1 whitespace-nowrap shrink-0"
            >
              <User size={19} className="text-brand-maroon" />
              <div className="hidden sm:block text-xs">
                <span className="text-[10px] text-brand-muted block -mb-0.5 leading-none">
                  {currentUser.loggedIn ? `${t('welcomePrefix')} ${currentUser.name.split(' ')[0]}` : t('signIn')}
                </span>
                <span className="font-semibold flex items-center leading-tight text-brand-maroon">
                  {t('accountAndLists')}{' '}
                  <ChevronDown
                    size={11}
                    className={`ml-0.5 text-brand-gold transition-transform duration-200 ${accountMenuOpen ? 'rotate-180' : ''}`}
                  />
                </span>
              </div>
            </button>

            <AnimatePresence>
              {accountMenuOpen && currentUser.loggedIn && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: ROYAL_EASE }}
                  className="absolute right-0 mt-2 w-56 bg-brand-ivory text-brand-dark rounded-sm shadow-lg py-2 border border-brand-pink z-50"
                >
                  <div className="px-4 py-2 border-b border-brand-pink/50">
                    <p className="text-[10px] uppercase tracking-wider text-brand-muted">{t('signedInAs')}</p>
                    <p className="text-xs font-semibold truncate text-brand-maroon mt-0.5">{currentUser.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setPage('account');
                    }}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-brand-blush text-brand-dark hover:text-brand-maroon cursor-pointer transition-colors"
                  >
                    {t('myProfileAndHistory')}
                  </button>
                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      updateFilters({ categories: [] });
                      setPage('shop');
                    }}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-brand-blush text-brand-dark hover:text-brand-maroon cursor-pointer transition-colors"
                  >
                    {t('shopBestGifts')}
                  </button>
                  <div className="border-t border-brand-pink/50 my-1"></div>
                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      logout();
                      setPage('home');
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-brand-rose hover:bg-brand-blush font-semibold cursor-pointer transition-colors"
                  >
                    {t('signOut')}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Wishlist Icon */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              if (currentUser.loggedIn) {
                setPage('account');
                setTimeout(() => {
                  const el = document.getElementById('wishlist-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              } else {
                setPage('account');
              }
            }}
            className="hover:text-brand-rose text-brand-dark transition-colors relative p-1.5 flex flex-col items-center cursor-pointer whitespace-nowrap shrink-0"
            title={t('wishlist')}
          >
            <Gift size={20} className={wishlistCount > 0 ? 'fill-brand-rose text-brand-rose' : 'text-brand-maroon'} />
            <AnimatePresence mode="popLayout">
              {wishlistCount > 0 && (
                <motion.span
                  key={wishlistCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={ROYAL_SPRING}
                  className="absolute -top-0.5 -right-0.5 bg-brand-maroon text-brand-gold-light text-[10px] font-mono font-semibold rounded-sm min-w-4 h-4 px-1 flex items-center justify-center border border-brand-gold/50"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </AnimatePresence>
            <span className="hidden lg:inline text-[10px] mt-0.5 text-brand-muted font-medium">{t('wishlist')}</span>
          </motion.button>

          {/* Add Product Button */}
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            id="header-add-product-button"
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-brand-maroon bg-brand-gold-light/70 hover:bg-brand-gold-light border border-brand-gold/50 px-3 py-1.5 rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title={t('addProduct')}
          >
            <Plus size={14} className="text-brand-maroon" />
            <span className="hidden md:inline">{t('addProduct')}</span>
          </motion.button>

          {/* Cart Icon */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setPage('cart')}
            className="hover:text-brand-rose text-brand-dark transition-colors relative p-1.5 flex flex-col items-center cursor-pointer whitespace-nowrap shrink-0"
            title={t('bag')}
          >
            <div className="relative">
              <ShoppingBag size={20} className="text-brand-gold" />
              <AnimatePresence mode="popLayout">
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={ROYAL_SPRING}
                    className="absolute -top-1.5 -right-2 bg-brand-maroon text-brand-cream text-[10px] font-mono font-semibold rounded-sm min-w-4 h-4 px-1 flex items-center justify-center border border-brand-gold/60"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <span className="hidden lg:inline text-[10px] mt-0.5 text-brand-muted font-medium">{t('bag')}</span>
          </motion.button>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden p-1 text-brand-maroon hover:text-brand-rose cursor-pointer"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Subnav Ribbon */}
      <div className="bg-brand-blush/75 border-t border-brand-pink/70 text-xs text-brand-dark font-medium px-4 md:px-6 py-1.5 flex items-center overflow-x-auto gap-2.5 scrollbar-none">
        <button
          onClick={() => handleCategoryNavClick('All')}
          className="flex items-center gap-1.5 font-semibold hover:bg-brand-maroon hover:text-brand-cream cursor-pointer select-none py-1 px-3 rounded-sm bg-brand-ivory border border-brand-pink text-brand-maroon transition-colors whitespace-nowrap shrink-0"
        >
          <Menu size={13} /> {t('shopAll')}
        </button>

        <div className="h-4 w-px bg-brand-pink shrink-0"></div>

        <span className="text-[10px] uppercase font-semibold text-brand-gold tracking-[0.16em] shrink-0 whitespace-nowrap">
          {t('occasionsLabel')}
        </span>

        {[
          { label: tOccasion('Birthday'), filter: { occasions: ['Birthday'], categories: [], search: '' } },
          { label: tOccasion('Friendship Day'), filter: { occasions: ['Friendship Day'], categories: [], search: '' } },
          { label: tOccasion('Anniversary'), filter: { occasions: ['Anniversary'], categories: [], search: '' } },
          { label: tOccasion('Compliment Gifts'), filter: { occasions: ['Compliment Gifts'], categories: [], search: '' } },
          { label: tOccasion("Valentine's"), filter: { occasions: ["Valentine's Day"], categories: [], search: '' } },
          { label: tOccasion('Long Distance'), filter: { occasions: ['Long Distance'], categories: [], search: '' } },
          { label: tCategory('Teddy Bears'), filter: { categories: ['Teddy Bears'], occasions: [], search: '' } },
        ].map((nav, idx) => (
          <button
            key={idx}
            onClick={() => {
              updateFilters(nav.filter);
              setSearchQuery('');
              setPage('shop');
            }}
            className="hover:bg-brand-maroon hover:text-brand-cream hover:border-brand-maroon text-brand-maroon font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap py-1 px-2.5 rounded-sm bg-brand-ivory/80 border border-brand-pink/80"
          >
            {nav.label}
          </button>
        ))}

        <div className="h-4 w-px bg-brand-pink shrink-0"></div>

        <span className="text-[10px] uppercase font-semibold text-brand-muted tracking-[0.16em] shrink-0 whitespace-nowrap">
          {t('collectionsLabel')}
        </span>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => handleCategoryNavClick(cat)}
            className="hover:text-brand-maroon text-brand-muted cursor-pointer shrink-0 whitespace-nowrap py-1 px-1.5 transition-colors"
          >
            {tCategory(cat)}
          </button>
        ))}
      </div>

      {/* Animated Mobile Menu Slide */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: ROYAL_EASE }}
            className="md:hidden bg-brand-ivory border-t border-brand-pink overflow-hidden shadow-lg"
          >
            <div className="p-4 flex flex-col gap-4">
              <form onSubmit={handleSearchSubmit} className="flex bg-brand-cream rounded-sm overflow-hidden border border-brand-pink">
                <input
                  type="text"
                  maxLength={120}
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder={t('mobileSearchPlaceholder')}
                  className="flex-1 px-3 py-2 text-xs text-brand-dark bg-transparent focus:outline-none"
                />
                <button type="submit" className="bg-brand-maroon hover:bg-brand-wine text-brand-cream px-4 flex items-center justify-center">
                  <Search size={14} />
                </button>
              </form>

              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-brand-gold uppercase tracking-[0.16em] font-semibold">
                  {t('occasionsAndCollections')}
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => {
                      updateFilters({ occasions: ['Birthday'], categories: [], search: '' });
                      setSearchQuery('');
                      setPage('shop');
                      setMobileMenuOpen(false);
                    }}
                    className="text-left py-1.5 px-2 bg-brand-blush/50 border border-brand-pink/50 rounded-sm text-brand-maroon font-medium"
                  >
                    {t('occBirthdayLabel')}
                  </button>
                  <button
                    onClick={() => {
                      updateFilters({ categories: ['Teddy Bears'], occasions: [], search: '' });
                      setSearchQuery('');
                      setPage('shop');
                      setMobileMenuOpen(false);
                    }}
                    className="text-left py-1.5 px-2 bg-brand-blush/50 border border-brand-pink/50 rounded-sm text-brand-maroon font-medium"
                  >
                    {tCategory('Teddy Bears')}
                  </button>
                  <button
                    onClick={() => {
                      updateFilters({ occasions: ['Anniversary'], categories: [], search: '' });
                      setSearchQuery('');
                      setPage('shop');
                      setMobileMenuOpen(false);
                    }}
                    className="text-left py-1.5 px-2 bg-brand-blush/50 border border-brand-pink/50 rounded-sm text-brand-maroon font-medium"
                  >
                    {tOccasion('Anniversary')}
                  </button>
                  <button
                    onClick={() => {
                      updateFilters({ occasions: ['Friendship Day'], categories: [], search: '' });
                      setSearchQuery('');
                      setPage('shop');
                      setMobileMenuOpen(false);
                    }}
                    className="text-left py-1.5 px-2 bg-brand-blush/50 border border-brand-pink/50 rounded-sm text-brand-maroon font-medium"
                  >
                    {tOccasion('Friendship Day')}
                  </button>
                </div>

                <span className="text-[10px] text-brand-gold uppercase tracking-[0.16em] font-semibold mt-2">
                  {t('departments')}
                </span>
                <button onClick={() => handleCategoryNavClick('All')} className="text-left py-1 text-sm text-brand-maroon font-semibold">
                  {t('allProducts')}
                </button>
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => handleCategoryNavClick(cat)}
                    className="text-left py-1 text-xs text-brand-muted hover:text-brand-maroon"
                  >
                    {tCategory(cat)}
                  </button>
                ))}
              </div>

              <div className="border-t border-brand-pink/60 pt-3 flex flex-col gap-2">
                <span className="text-[10px] text-brand-gold uppercase tracking-[0.16em] font-semibold">
                  {t('languageLabel')}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setLanguage(lang.code);
                        setMobileMenuOpen(false);
                      }}
                      className={`py-1.5 px-2 rounded-sm text-[11px] font-medium border text-center cursor-pointer transition-colors ${
                        language === lang.code
                          ? 'bg-brand-maroon text-brand-gold-light border-brand-maroon font-semibold'
                          : 'bg-brand-blush/50 text-brand-maroon border-brand-pink/60'
                      }`}
                    >
                      {lang.nativeLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-brand-pink/60 pt-3 flex flex-col gap-2">
                <button
                  onClick={() => { setIsAddModalOpen(true); setMobileMenuOpen(false); }}
                  className="text-left text-xs text-brand-maroon font-semibold flex items-center gap-1.5"
                >
                  <Plus size={14} /> {t('addProduct')}
                </button>
                {currentUser.loggedIn ? (
                  <>
                    <span className="text-xs text-brand-muted">{t('signedInAs')}: <strong className="text-brand-maroon">{currentUser.name}</strong></span>
                    <button onClick={() => { setPage('account'); setMobileMenuOpen(false); }} className="text-left text-xs text-brand-maroon font-semibold">
                      {t('profileAndWishlist')}
                    </button>
                    <button onClick={() => { logout(); setPage('home'); setMobileMenuOpen(false); }} className="text-left text-xs text-brand-rose font-semibold">
                      {t('signOut')}
                    </button>
                  </>
                ) : (
                  <button onClick={() => { setPage('account'); setMobileMenuOpen(false); }} className="text-left text-xs font-semibold text-brand-maroon">
                    {t('signInRegister')}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      {/* Scroll Progress Gold Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothScrollProgress }}
        className="h-[2px] w-full bg-gradient-to-r from-brand-maroon via-brand-gold-bright to-brand-gold origin-left pointer-events-none"
      />
    </header>
  );
};
