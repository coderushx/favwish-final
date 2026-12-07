import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  Star,
  Award,
  Crown,
  Heart,
  Compass,
  Feather,
  Users,
  Gem,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Product } from '../types';

const HERO_SLIDES = [
  {
    id: 1,
    title: 'Ultimate Care Packages',
    subtitle: 'Curated Gift Hampers',
    description: 'Sandblasted crystal wine glasses, hand-crafted chocolates, and organic soy aromatherapy in an heirloom presentation box.',
    tagline: 'Signature Royal Presentation Box Included',
    cta: 'View Gift Hampers',
    category: 'Personalized Gifts',
    bgImage: '/curated_gift_package.jpg'
  },
  {
    id: 2,
    title: 'Tokens of Forever Love',
    subtitle: 'Handcrafted Romance',
    description: 'Thoughtfully crafted keepsakes and personalized tokens designed to honor your most cherished bonds.',
    tagline: 'Complimentary Precision Laser Engraving',
    cta: 'Explore Collection',
    category: 'Personalized Gifts',
    bgImage: '/lovely_puzzle_2_heart.jpg'
  },
  {
    id: 3,
    title: 'Unforgettable Moments',
    subtitle: 'Timeless Surprises',
    description: 'Distinguished surprise gifts and keepsake editions tailored to elevate birthdays, anniversaries, and milestones.',
    tagline: 'Velvet Gift Wrapping & Express Dispatch',
    cta: 'Discover Gifts',
    category: 'Anniversary Gifts',
    bgImage: '/anniversary_gift.jpg'
  }
];

const CATEGORY_INFOS = [
  { name: "Valentine's Day", type: 'occasion', count: 'Special Edition', img: '/love_pearl_pink.jpg', desc: 'Love Pearl Wish Kit with cultured pearl & pendant', tag: 'Cherished' },
  { name: 'Long Distance', type: 'occasion', count: 'Bridging Miles', img: '/lovely_puzzle_2_heart.jpg', desc: 'Interlocking wooden heart puzzle connecting across miles', tag: 'Signature' },
  { name: 'Anniversary', type: 'occasion', count: 'Milestone Token', img: '/anniversary_gift.jpg', desc: 'Heirloom milestone tokens and timeless keepsakes', tag: 'Heritage' },
  { name: 'Personalized Gifts', type: 'category', count: 'Handcrafted', img: '/things_box_open.jpg', desc: 'Handcrafted wooden surprise gift sets and scrolls', tag: 'Bestseller' }
];

const REVIEWS_TESTIMONIALS = [
  {
    id: 1,
    quote: 'The Spotify acrylic frame is truly memorable. The code scans effortlessly and the warm ambient glow on our bedside table feels timeless.',
    user: 'Charlotte & James',
    location: 'Seattle, WA',
    date: 'Anniversary Gift',
    rating: 5
  },
  {
    id: 2,
    quote: 'The magnetic bracelets are wonderful for lifelong friends. Living in different cities makes reuniting and snapping them together unforgettable.',
    user: 'Maya',
    location: 'Austin, TX',
    date: 'Long Distance Gift',
    rating: 5
  },
  {
    id: 3,
    quote: 'Prompt dispatch and remarkable presentation. The luxury hamper arrived looking like a royal keepsake chest with finely engraved glassware.',
    user: 'Liam & Sophia',
    location: 'Miami, FL',
    date: 'Birthday Gift',
    rating: 5
  }
];

export const Homepage: React.FC = () => {
  const { products, setPage, updateFilters, setSearchQuery } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleNextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % HERO_SLIDES.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const newArrivals = products.filter(p => p.newArrival);

  const productsOneToFifteen = products
    .slice()
    .sort((a, b) => {
      const numA = parseInt(a.id.replace(/\D/g, '') || '0', 10);
      const numB = parseInt(b.id.replace(/\D/g, '') || '0', 10);
      return numA - numB;
    })
    .slice(0, 15);

  const handleCollectionClick = (item: { name: string; type?: string }) => {
    if (item.type === 'occasion' || ['Birthday', 'Friendship Day', 'Anniversary', 'Compliment Gifts', 'Long Distance'].includes(item.name)) {
      updateFilters({ occasions: [item.name], categories: [], search: '' });
    } else {
      updateFilters({ categories: [item.name], occasions: [], search: '' });
    }
    setSearchQuery('');
    setPage('shop');
  };

  const handleCtaClick = (category: string) => {
    updateFilters({ categories: [category], search: '' });
    setSearchQuery('');
    setPage('shop');
  };

  return (
    <div className="flex flex-col min-h-screen" id="homepage-root">
      {/* 1. Storefront Regal Hero Banner Carousel */}
      <section className="relative h-[440px] md:h-[520px] w-full overflow-hidden bg-brand-maroon border-b border-brand-gold/40" id="hero-carousel">
        <AnimatePresence mode="wait">
          {HERO_SLIDES.map((slide, index) => {
            if (index !== currentSlide) return null;
            return (
              <motion.div
                key={slide.id}
                className="absolute inset-0 w-full h-full flex items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
              >
                <div
                  className="absolute inset-0 w-full h-full bg-cover bg-center"
                  style={{
                    backgroundImage: `linear-gradient(to right, rgba(44, 10, 20, 0.94) 24%, rgba(44, 10, 20, 0.80) 56%, rgba(44, 10, 20, 0.32) 100%), url(${slide.bgImage})`
                  }}
                />

                {/* Inner Ornamental Hairline Frame */}
                <div className="hidden md:block absolute inset-4 border border-brand-gold-bright/25 pointer-events-none" />

                {/* Text Content Overlay */}
                <div className="relative max-w-7xl mx-auto w-full px-6 md:px-14 z-10 flex flex-col items-start gap-4 text-brand-cream">
                  <motion.div
                    className="flex items-center gap-3 text-[11px] uppercase font-semibold tracking-[0.22em] text-brand-gold-bright"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                  >
                    <span className="w-6 h-px bg-brand-gold-bright/70" />
                    <span>{slide.subtitle}</span>
                  </motion.div>

                  <motion.h2
                    className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight max-w-2xl leading-[1.08] text-brand-ivory"
                    style={{ textWrap: 'balance' }}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                  >
                    {slide.title}
                  </motion.h2>

                  <motion.p
                    className="text-sm md:text-base text-brand-cream/85 max-w-lg leading-relaxed font-sans"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                  >
                    {slide.description}
                  </motion.p>

                  <motion.p
                    className="text-xs text-brand-gold-light/95 font-medium tracking-wide flex items-center gap-2 border-t border-brand-gold-bright/30 pt-2.5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.45 }}
                  >
                    <Crown size={13} className="text-brand-gold-bright shrink-0" />
                    <span>{slide.tagline}</span>
                  </motion.p>

                  <motion.button
                    onClick={() => handleCtaClick(slide.category)}
                    className="mt-1 bg-brand-gold-bright hover:bg-brand-cream text-brand-maroon font-semibold text-xs md:text-sm px-7 py-3 rounded-sm transition-colors cursor-pointer tracking-wide border border-brand-gold-light/60"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    {slide.cta} →
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Carousel Arrows */}
        <button
          onClick={handlePrevSlide}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-sm bg-brand-maroon/75 border border-brand-gold-bright/40 text-brand-cream hover:bg-brand-gold-bright hover:text-brand-maroon items-center justify-center transition-colors cursor-pointer z-20"
        >
          <ArrowLeft size={16} />
        </button>
        <button
          onClick={handleNextSlide}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-sm bg-brand-maroon/75 border border-brand-gold-bright/40 text-brand-cream hover:bg-brand-gold-bright hover:text-brand-maroon items-center justify-center transition-colors cursor-pointer z-20"
        >
          <ArrowRight size={16} />
        </button>

        {/* Carousel Indicators */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 transition-all duration-300 cursor-pointer ${
                idx === currentSlide ? 'bg-brand-gold-bright w-7' : 'bg-brand-cream/40 w-2.5'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Curated Collections & Occasions */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 w-full" id="categories-grid">
        <div className="text-center mb-8">
          <p className="text-[11px] uppercase font-semibold tracking-[0.22em] text-brand-gold mb-2">
            Curated Gifting Editions
          </p>
          <h2 className="text-3xl md:text-4xl font-serif font-semibold text-brand-maroon tracking-tight">
            Collections for Every Milestone
          </h2>
          <div className="w-16 h-px bg-brand-gold/50 mx-auto my-3" />
          <p className="text-xs text-brand-muted max-w-lg mx-auto font-sans leading-relaxed">
            Explore heirloom-inspired keepsakes thoughtfully assembled for Birthdays, Friendship Day, Anniversaries, Compliment Gifts, and Long Distance surprises.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORY_INFOS.map((cat, index) => (
            <motion.div
              key={cat.name}
              onClick={() => handleCollectionClick(cat)}
              className="group bg-brand-ivory rounded-sm border border-brand-pink overflow-hidden hover:border-brand-gold hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col"
              whileHover={{ y: -2 }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
            >
              <div className="h-36 overflow-hidden relative bg-brand-blush">
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-brand-maroon/15 group-hover:bg-transparent transition-colors" />
                {cat.tag && (
                  <span className="absolute top-2.5 right-2.5 bg-brand-maroon text-brand-gold-light font-semibold text-[9px] px-2 py-0.5 rounded-sm uppercase tracking-[0.14em] border border-brand-gold/40">
                    {cat.tag}
                  </span>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col border-t border-brand-pink/60">
                <span className="text-[10px] text-brand-gold uppercase tracking-[0.16em] font-semibold">
                  {cat.count}
                </span>
                <h3 className="font-serif font-semibold text-lg text-brand-maroon group-hover:text-brand-rose transition-colors mt-0.5">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-brand-muted font-sans mt-2 pt-2 border-t border-brand-pink/50 leading-relaxed">
                  {cat.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Refined Occasion Links Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6" id="occasions-section">
          {[
            {
              label: 'Birthday Gifts',
              occ: 'Birthday',
              desc: 'Illuminated song frames, heat-reveal mugs & celebratory hampers.',
              Icon: Gift
            },
            {
              label: 'Friendship Day',
              occ: 'Friendship Day',
              desc: 'Interlocking charm bracelets, pair keychains & marble mug sets.',
              Icon: Users
            },
            {
              label: 'Anniversary Gifts',
              occ: 'Anniversary',
              desc: '24K gold preserved rose domes & coordinate keepsake bracelets.',
              Icon: Gem
            },
            {
              label: 'Compliment Gifts',
              occ: 'Compliment Gifts',
              desc: 'Affirmation jars, appreciation plaques & heartfelt tokens.',
              Icon: Feather
            }
          ].map(({ label, occ, desc, Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                updateFilters({ occasions: [occ], categories: [], search: '' });
                setSearchQuery('');
                setPage('shop');
              }}
              className="text-left bg-brand-ivory hover:bg-brand-blush/60 rounded-sm p-5 border border-brand-pink hover:border-brand-gold transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="w-9 h-9 rounded-sm bg-brand-blush text-brand-maroon flex items-center justify-center mb-3 border border-brand-pink group-hover:bg-brand-maroon group-hover:text-brand-gold-bright transition-colors">
                  <Icon size={17} strokeWidth={1.7} />
                </div>
                <h3 className="font-serif font-semibold text-lg text-brand-maroon">
                  {label}
                </h3>
                <p className="text-xs text-brand-muted mt-1 leading-relaxed font-sans">
                  {desc}
                </p>
              </div>
              <div className="mt-4 pt-2.5 border-t border-brand-pink/60 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-brand-wine group-hover:text-brand-maroon">
                <span>Explore</span>
                <span>→</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Catalog Grid & New Arrivals */}
      {products.length === 0 ? (
        <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 w-full text-center" id="empty-catalog-notice">
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-10 max-w-xl mx-auto">
            <div className="w-14 h-14 bg-brand-blush text-brand-maroon rounded-sm flex items-center justify-center mx-auto mb-4 border border-brand-pink">
              <Gift size={26} />
            </div>
            <h3 className="font-serif font-semibold text-2xl text-brand-maroon">Catalog is Currently Empty</h3>
            <p className="text-xs text-brand-muted mt-2 max-w-md mx-auto leading-relaxed">
              New royal keepsakes and curated gifts will appear here once added to the registry.
            </p>
          </div>
        </section>
      ) : (
        <>
          {/* Featured Registry Catalog (Products 1 to 15) */}
          {productsOneToFifteen.length > 0 && (
            <section className="bg-brand-blush/60 py-14 border-y border-brand-pink/75" id="bestsellers-row">
              <div className="max-w-7xl mx-auto px-4 md:px-6 w-full">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <div className="flex items-center gap-2 text-brand-gold font-semibold text-[11px] uppercase tracking-[0.2em] mb-1.5">
                      <Award size={13} />
                      <span>Featured Gift Collection</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-serif font-semibold text-brand-maroon tracking-tight">
                      Curated Registry Catalog
                    </h2>
                    <p className="text-xs text-brand-muted mt-1">
                      Handpicked keepsakes arranged in catalog order
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      updateFilters({ categories: [] });
                      setPage('shop');
                    }}
                    className="text-xs text-brand-maroon hover:bg-brand-maroon hover:text-brand-cream font-semibold flex items-center gap-1.5 cursor-pointer bg-brand-ivory px-4 py-2 rounded-sm border border-brand-pink transition-colors w-fit whitespace-nowrap shrink-0"
                  >
                    View Full Catalog →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {productsOneToFifteen.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Royal Craftsmanship & Coupon Banner */}
          <section className="w-full bg-brand-maroon text-brand-cream py-14 relative overflow-hidden border-b border-brand-gold/40" id="countdown-banner">
            <div className="max-w-4xl mx-auto px-4 relative z-10">
              <div className="border border-brand-gold-bright/35 px-6 py-10 md:px-12 text-center flex flex-col items-center gap-4 bg-brand-wine/35">
                <div className="w-12 h-12 rounded-sm bg-brand-maroon flex items-center justify-center border border-brand-gold-bright/60">
                  <Crown size={22} className="text-brand-gold-bright" strokeWidth={1.6} />
                </div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-brand-gold-bright font-semibold">
                  Bespoke Presentation
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-semibold text-brand-ivory tracking-tight leading-snug max-w-xl">
                  Celebrate Your Timeless Connections
                </h2>
                <p className="text-brand-cream/85 text-sm leading-relaxed max-w-xl font-sans">
                  Personalize coordinate bracelets, illuminated song plaques, and 24K gold preserved roses presented in signature velvet-lined keepsake boxes.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 bg-brand-maroon/80 py-3 px-5 rounded-sm border border-brand-gold-bright/40 text-xs font-medium text-brand-cream">
                  <span className="text-brand-gold-light uppercase tracking-wider text-[11px]">Privilege Code</span>
                  <span className="bg-brand-gold-bright text-brand-maroon py-0.5 px-3 rounded-sm font-mono font-semibold tracking-wider">
                    GIFT20
                  </span>
                  <span className="text-brand-cream/80">for 20% off with complimentary velvet packaging</span>
                </div>
                <button
                  onClick={() => {
                    updateFilters({ categories: [] });
                    setPage('shop');
                  }}
                  className="mt-2 bg-brand-gold-bright hover:bg-brand-ivory text-brand-maroon text-xs font-semibold px-7 py-3 rounded-sm transition-colors cursor-pointer uppercase tracking-wider"
                >
                  Create Your Custom Gift
                </button>
              </div>
            </div>
          </section>

          {/* Fresh New Arrivals */}
          {newArrivals.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 md:px-6 py-14 w-full" id="new-arrivals-row">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-brand-gold font-semibold text-[11px] uppercase tracking-[0.2em] mb-1">
                    Newly Unveiled Tokens
                  </p>
                  <h2 className="text-2xl md:text-3xl font-serif font-semibold text-brand-maroon tracking-tight">
                    Fresh New Arrivals
                  </h2>
                </div>
                <button
                  onClick={() => {
                    updateFilters({ categories: [] });
                    setPage('shop');
                  }}
                  className="text-xs text-brand-maroon hover:bg-brand-maroon hover:text-brand-cream font-semibold flex items-center gap-1 cursor-pointer bg-brand-ivory px-4 py-2 rounded-sm border border-brand-pink transition-colors w-fit whitespace-nowrap shrink-0"
                >
                  Explore What's New →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {newArrivals.slice(0, 4).map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* 4. Patron Testimonials */}
      <section className="bg-brand-blush/50 border-t border-brand-pink/75 py-14" id="testimonials">
        <div className="max-w-7xl mx-auto px-4 md:px-6 w-full">
          <div className="text-center mb-10">
            <p className="text-brand-gold font-semibold text-[11px] uppercase tracking-[0.2em]">
              Patron Chronicles
            </p>
            <h2 className="text-2xl md:text-3xl font-serif font-semibold text-brand-maroon tracking-tight mt-1.5">
              Loved by Friends & Families Everywhere
            </h2>
            <div className="w-16 h-px bg-brand-gold/50 mx-auto my-3" />
            <p className="text-xs text-brand-muted max-w-md mx-auto font-sans">
              Reflections from couples, friends, and families celebrating their defining moments with FavWish.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS_TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                className="bg-brand-ivory p-6 rounded-sm border border-brand-pink flex flex-col gap-4 justify-between"
              >
                <div className="flex gap-1 text-brand-gold-bright">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} size={13} className="fill-brand-gold-bright" />
                  ))}
                </div>

                <p className="text-xs text-brand-dark/85 italic leading-relaxed font-sans flex-1">
                  "{t.quote}"
                </p>

                <div className="flex items-center gap-3 pt-3 border-t border-brand-pink/60">
                  <div className="w-8 h-8 rounded-sm bg-brand-maroon flex items-center justify-center font-serif text-brand-gold-bright font-semibold text-sm">
                    {t.user.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-brand-maroon leading-tight">{t.user}</h4>
                    <span className="text-[10px] text-brand-muted block mt-0.5">
                      {t.location} · <strong className="text-brand-wine font-medium">{t.date}</strong>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

// Royal ProductCard Component
export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { viewProduct, toggleWishlist, isInWishlist } = useApp();
  const liked = isInWishlist(product.id);

  const images = (Array.isArray(product?.images) && product.images.length > 0 ? product.images : [product?.image]).filter(Boolean);
  const [activeIdx, setActiveIdx] = useState(0);

  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };
  const handleTouchEnd = () => {
    if (touchStartX === null || touchEndX === null) return;
    const distance = touchStartX - touchEndX;
    if (distance > 35) {
      setActiveIdx((prev) => (prev + 1) % images.length);
    } else if (distance < -35) {
      setActiveIdx((prev) => (prev - 1 + images.length) % images.length);
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  const discountPercentage = product.discount ?? (
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0
  );

  // Single disciplined status tag per card
  const primaryTag = product.bestSeller
    ? 'Bestseller'
    : product.newArrival
      ? 'New'
      : discountPercentage > 0
        ? `-${discountPercentage}%`
        : null;

  return (
    <div
      className="group bg-brand-ivory rounded-sm overflow-hidden border border-brand-pink hover:border-brand-gold hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
      id={`product-card-${product.id}`}
    >
      {/* Product Image Stage */}
      <div className="flex flex-col bg-brand-cream/60">
        <div
          className="relative overflow-hidden aspect-square bg-[#FAF7F0] flex items-center justify-center select-none border-b border-brand-pink/50"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {primaryTag && (
            <span className="absolute top-2.5 left-2.5 z-10 bg-brand-maroon text-brand-gold-light font-semibold text-[9px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-sm border border-brand-gold/40">
              {primaryTag}
            </span>
          )}

          {/* Wishlist Toggle */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product);
            }}
            aria-label="Wishlist"
            className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-sm bg-brand-ivory/90 hover:bg-brand-ivory text-brand-muted hover:text-brand-rose border border-brand-pink/60 transition-colors cursor-pointer"
          >
            <Heart size={14} className={liked ? 'fill-brand-rose text-brand-rose' : ''} />
          </button>

          {/* Image Navigation Arrows */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev - 1 + images.length) % images.length);
                }}
                aria-label="Previous image"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-sm bg-brand-ivory/90 hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream border border-brand-pink flex items-center justify-center transition-colors cursor-pointer opacity-80 hover:opacity-100"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev + 1) % images.length);
                }}
                aria-label="Next image"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-sm bg-brand-ivory/90 hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream border border-brand-pink flex items-center justify-center transition-colors cursor-pointer opacity-80 hover:opacity-100"
              >
                <ChevronRight size={15} />
              </button>
              <div className="absolute bottom-2 right-2 z-10 bg-brand-maroon/80 text-brand-cream text-[9px] font-mono px-1.5 py-0.5 rounded-sm font-medium">
                {activeIdx + 1}/{images.length}
              </div>
            </>
          )}

          {/* Main Image */}
          <img
            src={images[activeIdx] || product.image}
            alt={`${product.name} - View ${activeIdx + 1}`}
            className="w-full h-full object-contain p-3 group-hover:scale-103 transition-transform duration-300 cursor-pointer"
            onClick={() => viewProduct(product.id)}
            loading="lazy"
            referrerPolicy="no-referrer"
          />

          {product.engravingAvailable && (
            <div className="absolute bottom-0 inset-x-0 bg-brand-maroon/85 py-1 px-2 text-center">
              <span className="text-[10px] text-brand-gold-light font-medium tracking-wide">
                Custom Engraving Available
              </span>
            </div>
          )}
        </div>

        {/* Thumbnails Row */}
        {images.length > 1 && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 overflow-x-auto scrollbar-thin bg-brand-cream border-b border-brand-pink/50"
            onClick={(e) => e.stopPropagation()}
          >
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                }}
                aria-label={`View image ${idx + 1}`}
                className={`w-8 h-8 rounded-sm overflow-hidden shrink-0 border transition-all cursor-pointer bg-brand-ivory ${
                  activeIdx === idx ? 'border-brand-maroon ring-1 ring-brand-gold' : 'border-brand-pink opacity-65 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details Box */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[11px] text-brand-gold uppercase tracking-[0.14em] font-semibold font-sans block mb-1">
            {product.category}
          </span>

          <h3
            onClick={() => viewProduct(product.id)}
            className="font-serif font-semibold text-base text-brand-maroon group-hover:text-brand-rose transition-colors line-clamp-2 cursor-pointer leading-snug mb-1.5"
          >
            {product.name}
          </h3>

          {product.description && (
            <p className="text-xs text-brand-muted line-clamp-2 mb-2.5 leading-relaxed">
              {product.description}
            </p>
          )}

          <div className="flex items-center gap-1.5 mb-2.5">
            <div className="flex text-brand-gold-bright">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={12}
                  className={i < Math.floor(product.rating) ? 'fill-brand-gold-bright text-brand-gold-bright' : 'text-brand-pink'}
                />
              ))}
            </div>
            <span className="text-[10px] text-brand-muted font-medium font-mono tabular-nums">
              {product.rating} ({product.reviewsCount})
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-3 pt-2 border-t border-brand-pink/50">
            <div className="flex items-baseline gap-2">
              <span className="text-[15px] font-semibold text-brand-wine font-mono tabular-nums">
                ₹{product.price}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-brand-muted/70 line-through font-mono tabular-nums">
                  ₹{product.originalPrice}
                </span>
              )}
            </div>
            {product.availability && (
              <span
                className={`text-[10px] font-semibold uppercase tracking-wider ${
                  product.availability.toLowerCase().includes('out')
                    ? 'text-brand-rose'
                    : 'text-emerald-800'
                }`}
              >
                {product.availability}
              </span>
            )}
          </div>

          {product.productLink ? (
            <a
              href={product.productLink}
              target={product.productLink.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="w-full block bg-brand-blush hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream font-semibold text-xs py-2.5 rounded-sm border border-brand-pink hover:border-brand-maroon transition-colors cursor-pointer text-center tracking-wide"
            >
              Shop Now
            </a>
          ) : (
            <button
              onClick={() => viewProduct(product.id)}
              className="w-full bg-brand-blush hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream font-semibold text-xs py-2.5 rounded-sm border border-brand-pink hover:border-brand-maroon transition-colors cursor-pointer text-center tracking-wide"
            >
              View Product
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
