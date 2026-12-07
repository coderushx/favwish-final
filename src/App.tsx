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
import { motion, AnimatePresence } from 'motion/react';
import { Crown } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { page } = useApp();

  // Route selector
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
    <div className="flex flex-col min-h-screen bg-brand-cream text-brand-dark" id="main-layout">
      {/* Sticky Top Header Navigation */}
      <Header />

      {/* Main Page Area with Route transitions */}
      <main className="flex-grow max-w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="w-full h-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer navigation */}
      <Footer />
    </div>
  );
};

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AppProvider>
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading-screen"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-brand-maroon text-brand-cream"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
          >
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="flex flex-col items-center border border-brand-gold-bright/35 px-12 py-10 bg-brand-wine/40"
            >
              <div className="w-14 h-14 flex items-center justify-center border border-brand-gold-bright/50 bg-brand-maroon mb-5">
                <Crown className="w-7 h-7 text-brand-gold-bright" strokeWidth={1.6} />
              </div>
              <h1 className="font-serif text-4xl font-semibold text-brand-cream tracking-wide">
                FavWish
              </h1>
              <div className="w-12 h-px bg-brand-gold-bright/60 my-3" />
              <p className="text-[11px] font-medium text-brand-gold-light tracking-[0.24em] uppercase">
                Make Every Moment Worth Gifting
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="main-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <MainLayout />
          </motion.div>
        )}
      </AnimatePresence>
    </AppProvider>
  );
}
