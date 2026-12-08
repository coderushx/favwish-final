import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  Star,
  Award,
  Crown,
  Heart,
  Feather,
  Users,
  Gem,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Product } from '../types';
import { CustomProductSlots } from './CustomProductSlots';
import {
  ROYAL_EASE,
  ROYAL_SPRING,
  ROYAL_SCROLL_SPRING,
  VIEWPORT_ONCE,
  fadeUpVariants,
  staggerGridVariants,
  staggerCardVariants
} from '../lib/motion';
import { sanitizeExternalLink, sanitizeImageUrl } from '../lib/sanitize';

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

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothHeroScroll = useSpring(heroScroll, ROYAL_SCROLL_SPRING);
  const heroBgY = useTransform(smoothHeroScroll, [0, 1], ['0%', '24%']);
  const heroBgScale = useTransform(smoothHeroScroll, [0, 1], [1.03, 1.15]);
  const heroFrameY = useTransform(smoothHeroScroll, [0, 1], ['0%', '10%']);
  const heroFgY = useTransform(smoothHeroScroll, [0, 1], ['0%', '-10%']);
  const heroCardY = useTransform(smoothHeroScroll, [0, 1], ['0%', '-18%']);

  const collectionsRef = useRef<HTMLElement>(null);
  const { scrollYProgress: collectionsScroll } = useScroll({
    target: collectionsRef,
    offset: ['start end', 'end start'],
  });
  const smoothColScroll = useSpring(collectionsScroll, ROYAL_SCROLL_SPRING);
  const colBackdropY = useTransform(smoothColScroll, [0, 1], [-24, 24]);
  const colCardsY = useTransform(smoothColScroll, [0, 1], [10, -10]);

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
      {/* 1. Storefront Regal Hero Banner Carousel with Foreground / Background Parallax */}
      <section
        ref={heroRef}
        className="relative h-[460px] md:h-[540px] w-full overflow-hidden bg-brand-maroon border-b border-brand-gold/40"
        id="hero-carousel"
      >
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
                transition={{ duration: 0.65, ease: ROYAL_EASE }}
              >
                {/* Background Layer (slower scroll parallax + subtle zoom) */}
                <motion.div
                  style={{ y: heroBgY, scale: heroBgScale }}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <motion.div
                    initial={{ scale: 1.07 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 6, ease: 'easeOut' }}
                    className="w-full h-full bg-cover bg-center"
                    style={{
                      backgroundImage: `linear-gradient(to right, rgba(44, 10, 20, 0.94) 24%, rgba(44, 10, 20, 0.80) 56%, rgba(44, 10, 20, 0.36) 100%), url(${slide.bgImage})`
                    }}
                  />
                </motion.div>

                {/* Midground Architectural Frame Layer */}
                <motion.div
                  style={{ y: heroFrameY }}
                  className="hidden md:block absolute inset-4 border border-brand-gold-bright/30 pointer-events-none"
                />

                {/* Foreground Content + Floating Showcase Layer */}
                <div className="relative max-w-7xl mx-auto w-full px-6 md:px-14 z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
                  <motion.div
                    style={{ y: heroFgY }}
                    className="lg:col-span-7 flex flex-col items-start gap-4 text-brand-cream"
                  >
                    <motion.div
                      className="flex items-center gap-3 text-[11px] uppercase font-semibold tracking-[0.22em] text-brand-gold-bright"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.12, ease: ROYAL_EASE }}
                    >
                      <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.5, delay: 0.2, ease: ROYAL_EASE }}
                        className="w-6 h-px bg-brand-gold-bright/75 origin-left"
                      />
                      <span>{slide.subtitle}</span>
                    </motion.div>

                    <motion.h2
                      className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight max-w-2xl leading-[1.08] text-brand-ivory drop-shadow-sm"
                      style={{ textWrap: 'balance' }}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, delay: 0.22, ease: ROYAL_EASE }}
                    >
                      {slide.title}
                    </motion.h2>

                    <motion.p
                      className="text-sm md:text-base text-brand-cream/85 max-w-lg leading-relaxed font-sans"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.32, ease: ROYAL_EASE }}
                    >
                      {slide.description}
                    </motion.p>

                    <motion.p
                      className="text-xs text-brand-gold-light/95 font-medium tracking-wide flex items-center gap-2 border-t border-brand-gold-bright/30 pt-2.5"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.42, ease: ROYAL_EASE }}
                    >
                      <Crown size={13} className="text-brand-gold-bright shrink-0" />
                      <span>{slide.tagline}</span>
                    </motion.p>

                    <motion.button
                      onClick={() => handleCtaClick(slide.category)}
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={ROYAL_SPRING}
                      className="mt-1 bg-brand-gold-bright hover:bg-brand-cream text-brand-maroon font-semibold text-xs md:text-sm px-7 py-3 rounded-sm transition-colors cursor-pointer tracking-wide border border-brand-gold-light/60 shadow-lg"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {slide.cta} →
                    </motion.button>
                  </motion.div>

                  {/* Foreground Floating Framed Keepsake Preview */}
                  <motion.div
                    style={{ y: heroCardY }}
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.65, delay: 0.25, ease: ROYAL_EASE }}
                    className="hidden lg:flex lg:col-span-5 justify-end"
                  >
                    <motion.div
                      whileHover={{ y: -4 }}
                      transition={ROYAL_SPRING}
                      onClick={() => handleCtaClick(slide.category)}
                      className="w-72 bg-brand-ivory/95 p-3 rounded-sm border border-brand-gold-bright/70 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.65)] cursor-pointer group"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#FAF7F0] border border-brand-pink/80">
                        <img
                          src={slide.bgImage}
                          alt={slide.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="pt-3 px-1 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] uppercase tracking-[0.16em] text-brand-gold font-semibold block">
                            {slide.subtitle}
                          </span>
                          <span className="font-serif font-semibold text-base text-brand-maroon leading-snug block">
                            {slide.title}
                          </span>
                        </div>
                        <span className="text-brand-maroon font-semibold text-xs group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Carousel Arrows */}
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          onClick={handlePrevSlide}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-sm bg-brand-maroon/75 border border-brand-gold-bright/40 text-brand-cream hover:bg-brand-gold-bright hover:text-brand-maroon items-center justify-center transition-colors cursor-pointer z-20"
        >
          <ArrowLeft size={16} />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          onClick={handleNextSlide}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-sm bg-brand-maroon/75 border border-brand-gold-bright/40 text-brand-cream hover:bg-brand-gold-bright hover:text-brand-maroon items-center justify-center transition-colors cursor-pointer z-20"
        >
          <ArrowRight size={16} />
        </motion.button>

        {/* Smooth Sliding Carousel Indicators */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className="relative h-1.5 cursor-pointer py-2 px-0.5 flex items-center"
            >
              <span
                className={`block h-1.5 transition-all duration-300 ${
                  idx === currentSlide ? 'bg-brand-gold-bright w-7' : 'bg-brand-cream/40 hover:bg-brand-cream/70 w-2.5'
                }`}
              />
            </button>
          ))}
        </div>
      </section>

      {/* 2. Curated Collections & Occasions with Scroll Depth */}
      <section
        ref={collectionsRef}
        className="relative max-w-7xl mx-auto px-4 md:px-6 py-14 w-full"
        id="categories-grid"
      >
        {/* Subtle Scroll-Linked Midground Framing Band */}
        <motion.div
          aria-hidden="true"
          style={{ y: colBackdropY }}
          className="hidden md:block absolute inset-x-10 top-24 bottom-12 border border-brand-gold/20 bg-brand-blush/35 rounded-sm pointer-events-none z-0"
        />

        <motion.div
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="relative z-10 text-center mb-8"
        >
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
        </motion.div>

        <motion.div style={{ y: colCardsY }} className="relative z-10">
          <motion.div
            variants={staggerGridVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="grid grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {CATEGORY_INFOS.map((cat) => (
              <motion.div
                key={cat.name}
                variants={staggerCardVariants}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.99 }}
                transition={ROYAL_SPRING}
                onClick={() => handleCollectionClick(cat)}
                className="group bg-brand-ivory rounded-sm border border-brand-pink overflow-hidden hover:border-brand-gold shadow-[0_12px_28px_-16px_rgba(74,14,30,0.16)] hover:shadow-[0_18px_38px_-16px_rgba(74,14,30,0.24)] transition-all duration-300 cursor-pointer flex flex-col"
              >
                <div className="h-36 overflow-hidden relative bg-brand-blush">
                  <img
                    src={cat.img}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-brand-maroon/15 group-hover:bg-transparent transition-colors duration-300" />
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
          </motion.div>

          {/* Occasion Cards Row */}
          <motion.div
            variants={staggerGridVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6"
            id="occasions-section"
          >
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
              <motion.button
                key={label}
                variants={staggerCardVariants}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.985 }}
                transition={ROYAL_SPRING}
                type="button"
                onClick={() => {
                  updateFilters({ occasions: [occ], categories: [], search: '' });
                  setSearchQuery('');
                  setPage('shop');
                }}
                className="text-left bg-brand-ivory hover:bg-brand-blush/80 rounded-sm p-5 border border-brand-pink hover:border-brand-gold shadow-[0_10px_24px_-16px_rgba(74,14,30,0.14)] hover:shadow-[0_16px_32px_-16px_rgba(74,14,30,0.22)] transition-all cursor-pointer flex flex-col justify-between group"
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
                  <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </div>
              </motion.button>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* 2B. Customised Product Slots */}
      <CustomProductSlots />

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
          {/* Featured Registry Catalog */}
          {productsOneToFifteen.length > 0 && (
            <section className="relative bg-brand-blush/70 backdrop-blur-[2px] py-14 border-y border-brand-pink/75" id="bestsellers-row">
              <div className="max-w-7xl mx-auto px-4 md:px-6 w-full relative z-10">
                <motion.div
                  variants={fadeUpVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_ONCE}
                  className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
                >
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
                  <motion.button
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      updateFilters({ categories: [] });
                      setPage('shop');
                    }}
                    className="text-xs text-brand-maroon hover:bg-brand-maroon hover:text-brand-cream font-semibold flex items-center gap-1.5 cursor-pointer bg-brand-ivory px-4 py-2 rounded-sm border border-brand-pink transition-colors w-fit whitespace-nowrap shrink-0"
                  >
                    View Full Catalog →
                  </motion.button>
                </motion.div>

                <motion.div
                  variants={staggerGridVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_ONCE}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                >
                  {productsOneToFifteen.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </motion.div>
              </div>
            </section>
          )}

          {/* Royal Craftsmanship Multi-Layer Parallax Banner */}
          <BespokePresentationBanner />

          {/* Fresh New Arrivals */}
          {newArrivals.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 md:px-6 py-14 w-full" id="new-arrivals-row">
              <motion.div
                variants={fadeUpVariants}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
              >
                <div>
                  <p className="text-brand-gold font-semibold text-[11px] uppercase tracking-[0.2em] mb-1">
                    Newly Unveiled Tokens
                  </p>
                  <h2 className="text-2xl md:text-3xl font-serif font-semibold text-brand-maroon tracking-tight">
                    Fresh New Arrivals
                  </h2>
                </div>
                <motion.button
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    updateFilters({ categories: [] });
                    setPage('shop');
                  }}
                  className="text-xs text-brand-maroon hover:bg-brand-maroon hover:text-brand-cream font-semibold flex items-center gap-1 cursor-pointer bg-brand-ivory px-4 py-2 rounded-sm border border-brand-pink transition-colors w-fit whitespace-nowrap shrink-0"
                >
                  Explore What's New →
                </motion.button>
              </motion.div>

              <motion.div
                variants={staggerGridVariants}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
              >
                {newArrivals.slice(0, 4).map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </motion.div>
            </section>
          )}
        </>
      )}

      {/* 4. Patron Testimonials */}
      <section className="relative bg-brand-blush/65 backdrop-blur-[2px] border-t border-brand-pink/75 py-14" id="testimonials">
        <div className="max-w-7xl mx-auto px-4 md:px-6 w-full relative z-10">
          <motion.div
            variants={fadeUpVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="text-center mb-10"
          >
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
          </motion.div>

          <motion.div
            variants={staggerGridVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {REVIEWS_TESTIMONIALS.map((t) => (
              <motion.div
                key={t.id}
                variants={staggerCardVariants}
                whileHover={{ y: -4 }}
                transition={ROYAL_SPRING}
                className="bg-brand-ivory p-6 rounded-sm border border-brand-pink hover:border-brand-gold shadow-[0_12px_28px_-16px_rgba(74,14,30,0.16)] hover:shadow-[0_18px_36px_-16px_rgba(74,14,30,0.24)] transition-all flex flex-col gap-4 justify-between"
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
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
};

const BespokePresentationBanner: React.FC = () => {
  const bannerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });
  const smoothBanner = useSpring(scrollYProgress, ROYAL_SCROLL_SPRING);
  const bgLayerY = useTransform(smoothBanner, [0, 1], [-32, 32]);
  const bgRotate = useTransform(smoothBanner, [0, 1], [-14, 14]);
  const fgCardY = useTransform(smoothBanner, [0, 1], [16, -16]);

  return (
    <section
      ref={bannerRef}
      className="w-full bg-brand-maroon text-brand-cream py-16 relative overflow-hidden border-b border-brand-gold/40"
      id="countdown-banner"
    >
      {/* Background Depth Layer */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgLayerY, rotate: bgRotate }}
        className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-25"
      >
        <svg viewBox="0 0 600 600" fill="none" className="w-[520px] h-[520px] text-brand-gold-bright">
          <circle cx="300" cy="300" r="270" stroke="currentColor" strokeWidth="1" strokeDasharray="5 7" />
          <circle cx="300" cy="300" r="210" stroke="currentColor" strokeWidth="0.9" />
          <rect
            x="150"
            y="150"
            width="300"
            height="300"
            transform="rotate(45 300 300)"
            stroke="currentColor"
            strokeWidth="0.9"
          />
        </svg>
      </motion.div>

      {/* Foreground Floating Card Layer */}
      <motion.div
        style={{ y: fgCardY }}
        variants={fadeUpVariants}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className="max-w-4xl mx-auto px-4 relative z-10"
      >
        <div className="border border-brand-gold-bright/45 px-6 py-10 md:px-12 text-center flex flex-col items-center gap-4 bg-brand-wine/65 backdrop-blur-xs shadow-[0_24px_50px_-16px_rgba(0,0,0,0.58)]">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.5, ease: ROYAL_EASE }}
            className="w-12 h-12 rounded-sm bg-brand-maroon flex items-center justify-center border border-brand-gold-bright/60"
          >
            <Crown size={22} className="text-brand-gold-bright" strokeWidth={1.6} />
          </motion.div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-brand-gold-bright font-semibold">
            Bespoke Presentation
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-brand-ivory tracking-tight leading-snug max-w-xl">
            Celebrate Your Timeless Connections
          </h2>
          <p className="text-brand-cream/85 text-sm leading-relaxed max-w-xl font-sans">
            Personalize coordinate bracelets, illuminated song plaques, and 24K gold preserved roses presented in signature velvet-lined keepsake boxes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 bg-brand-maroon/85 py-3 px-5 rounded-sm border border-brand-gold-bright/40 text-xs font-medium text-brand-cream">
            <span className="text-brand-gold-light uppercase tracking-wider text-[11px]">Privilege Code</span>
            <span className="bg-brand-gold-bright text-brand-maroon py-0.5 px-3 rounded-sm font-mono font-semibold tracking-wider">
              GIFT20
            </span>
            <span className="text-brand-cream/80">for 20% off with complimentary velvet packaging</span>
          </div>
          <motion.button
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={ROYAL_SPRING}
            onClick={() => {
              const el = document.getElementById('custom-slots-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="mt-2 bg-brand-gold-bright hover:bg-brand-ivory text-brand-maroon text-xs font-semibold px-7 py-3 rounded-sm transition-colors cursor-pointer uppercase tracking-wider shadow-md"
          >
            Configure Custom Slots
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
};

// Dynamic Animated & Security-Hardened Royal ProductCard
export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { viewProduct, toggleWishlist, isInWishlist } = useApp();
  const liked = isInWishlist(product.id);

  const images = (Array.isArray(product?.images) && product.images.length > 0 ? product.images : [product?.image])
    .map((u) => sanitizeImageUrl(u))
    .filter((u): u is string => Boolean(u));
  const fallbackImage = sanitizeImageUrl(product?.image) || '/curated_gift_package.jpg';
  const safeImages = images.length > 0 ? images : [fallbackImage];
  const safeExternalLink = sanitizeExternalLink(product.productLink);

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
      setActiveIdx((prev) => (prev + 1) % safeImages.length);
    } else if (distance < -35) {
      setActiveIdx((prev) => (prev - 1 + safeImages.length) % safeImages.length);
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  const discountPercentage = product.discount ?? (
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0
  );

  const primaryTag = product.bestSeller
    ? 'Bestseller'
    : product.newArrival
      ? 'New'
      : discountPercentage > 0
        ? `-${discountPercentage}%`
        : null;

  return (
    <motion.div
      variants={staggerCardVariants}
      whileHover={{ y: -5 }}
      transition={ROYAL_SPRING}
      className="group relative z-10 bg-brand-ivory rounded-sm overflow-hidden border border-brand-pink hover:border-brand-gold shadow-[0_10px_26px_-14px_rgba(74,14,30,0.14)] hover:shadow-[0_18px_36px_-14px_rgba(74,14,30,0.24)] transition-all duration-300 flex flex-col justify-between"
      id={`product-card-${product.id}`}
    >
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
          <motion.button
            whileTap={{ scale: 0.78 }}
            whileHover={{ scale: 1.08 }}
            transition={ROYAL_SPRING}
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product);
            }}
            aria-label="Wishlist"
            className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-sm bg-brand-ivory/90 hover:bg-brand-ivory text-brand-muted hover:text-brand-rose border border-brand-pink/60 transition-colors cursor-pointer"
          >
            <Heart size={14} className={liked ? 'fill-brand-rose text-brand-rose' : ''} />
          </motion.button>

          {/* Image Navigation Arrows */}
          {safeImages.length > 1 && (
            <>
              <motion.button
                whileTap={{ scale: 0.88 }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev - 1 + safeImages.length) % safeImages.length);
                }}
                aria-label="Previous image"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-sm bg-brand-ivory/90 hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream border border-brand-pink flex items-center justify-center transition-colors cursor-pointer opacity-80 hover:opacity-100"
              >
                <ChevronLeft size={15} />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.88 }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev + 1) % safeImages.length);
                }}
                aria-label="Next image"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-sm bg-brand-ivory/90 hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream border border-brand-pink flex items-center justify-center transition-colors cursor-pointer opacity-80 hover:opacity-100"
              >
                <ChevronRight size={15} />
              </motion.button>
              <div className="absolute bottom-2 right-2 z-10 bg-brand-maroon/80 text-brand-cream text-[9px] font-mono px-1.5 py-0.5 rounded-sm font-medium">
                {activeIdx + 1}/{safeImages.length}
              </div>
            </>
          )}

          {/* Crossfading Main Image */}
          <AnimatePresence mode="wait">
            <motion.img
              key={safeImages[activeIdx]}
              src={safeImages[activeIdx]}
              alt={`${product.name} - View ${activeIdx + 1}`}
              initial={{ opacity: 0.35, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.22, ease: ROYAL_EASE }}
              className="w-full h-full object-contain p-3 group-hover:scale-103 transition-transform duration-300 cursor-pointer"
              onClick={() => viewProduct(product.id)}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </AnimatePresence>

          {product.engravingAvailable && (
            <div className="absolute bottom-0 inset-x-0 bg-brand-maroon/85 py-1 px-2 text-center">
              <span className="text-[10px] text-brand-gold-light font-medium tracking-wide">
                Custom Engraving Available
              </span>
            </div>
          )}
        </div>

        {/* Thumbnails Row */}
        {safeImages.length > 1 && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 overflow-x-auto scrollbar-thin bg-brand-cream border-b border-brand-pink/50"
            onClick={(e) => e.stopPropagation()}
          >
            {safeImages.map((img, idx) => (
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

          {safeExternalLink ? (
            <motion.a
              whileTap={{ scale: 0.98 }}
              href={safeExternalLink}
              target={safeExternalLink.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="w-full block bg-brand-blush hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream font-semibold text-xs py-2.5 rounded-sm border border-brand-pink hover:border-brand-maroon transition-colors cursor-pointer text-center tracking-wide"
            >
              Shop Now
            </motion.a>
          ) : (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => viewProduct(product.id)}
              className="w-full bg-brand-blush hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream font-semibold text-xs py-2.5 rounded-sm border border-brand-pink hover:border-brand-maroon transition-colors cursor-pointer text-center tracking-wide"
            >
              View Product
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};
