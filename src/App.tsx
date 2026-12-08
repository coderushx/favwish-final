import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Homepage } from './components/Homepage';
import { ProductListing } from './components/ProductListing';
import { ProductDetail } from './components/ProductDetail';
import { CartPage } from './components/CartPage';
import { CheckoutPage } from './components/CheckoutPage';
import { AccountPages } from './components/AccountPages';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { Crown } from 'lucide-react';
import { ROYAL_EASE } from './lib/motion';
import { RoyalScrollBackdrop } from './components/RoyalScrollBackdrop';

const MainLayout: React.FC = () => {
  const { page } = useApp();

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <Homepage />;
      case 'shop':
        return <ProductListing />;
      case 'product':
        return <ProductDetail />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'account':
        return <AccountPages />;
      default:
        return <Homepage />;
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-brand-cream text-brand-dark overflow-x-clip" id="main-layout">
      <RoyalScrollBackdrop />

      <Header />

      <main className="relative z-10 flex-grow max-w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.34, ease: ROYAL_EASE }}
            className="w-full h-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1450);
    return () => clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading-screen"
              className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-brand-maroon text-brand-cream"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.45, ease: ROYAL_EASE } }}
            >
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, ease: ROYAL_EASE }}
                className="flex flex-col items-center border border-brand-gold-bright/40 px-12 py-10 bg-brand-wine/40 shadow-2xl"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.7, rotate: -8 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ duration: 0.6, delay: 0.1, ease: ROYAL_EASE }}
                  className="w-14 h-14 flex items-center justify-center border border-brand-gold-bright/60 bg-brand-maroon mb-5"
                >
                  <Crown className="w-7 h-7 text-brand-gold-bright" strokeWidth={1.6} />
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2, ease: ROYAL_EASE }}
                  className="font-serif text-4xl font-semibold text-brand-cream tracking-wide"
                >
                  FavWish
                </motion.h1>

                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.55, delay: 0.3, ease: ROYAL_EASE }}
                  className="w-14 h-px bg-brand-gold-bright/75 my-3 origin-center"
                />

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="text-[11px] font-medium text-brand-gold-light tracking-[0.24em] uppercase"
                >
                  Make Every Moment Worth Gifting
                </motion.p>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="main-app"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, ease: ROYAL_EASE }}
              className="w-full h-full"
            >
              <MainLayout />
            </motion.div>
          )}
        </AnimatePresence>
      </AppProvider>
    </MotionConfig>
  );
}
