import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, Gift, ShieldCheck, Truck, RefreshCw, Crown, Languages } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../lib/i18n';

export const Footer: React.FC = () => {
  const { setPage, updateFilters, setSearchQuery, language, setLanguage, t } = useApp();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const handleQuickCategory = (cat: string) => {
    updateFilters({ categories: [cat], search: '' });
    setSearchQuery('');
    setPage('shop');
  };

  return (
    <footer className="bg-brand-maroon text-brand-cream pt-12 pb-6 border-t border-brand-gold/50 mt-auto" id="app-footer">
      {/* Guarantees Row */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-10 border-b border-brand-gold-bright/25 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            Icon: Gift,
            title: t('guar1Title'),
            desc: t('guar1Desc')
          },
          {
            Icon: Truck,
            title: t('guar2Title'),
            desc: t('guar2Desc')
          },
          {
            Icon: RefreshCw,
            title: t('guar3Title'),
            desc: t('guar3Desc')
          },
          {
            Icon: ShieldCheck,
            title: t('guar4Title'),
            desc: t('guar4Desc')
          }
        ].map(({ Icon, title, desc }) => (
          <div key={title} className="flex items-start gap-3 bg-brand-wine/50 p-4 rounded-sm border border-brand-gold-bright/25">
            <div className="p-2 rounded-sm bg-brand-maroon text-brand-gold-bright border border-brand-gold-bright/40 shrink-0">
              <Icon size={18} strokeWidth={1.7} />
            </div>
            <div>
              <h4 className="text-brand-ivory font-serif text-base font-semibold tracking-wide">{title}</h4>
              <p className="text-xs text-brand-cream/75 mt-1 leading-relaxed">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Footer Links & Newsletter */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand Column */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Crown size={18} className="text-brand-gold-bright" />
            <h3 className="font-serif text-2xl font-bold text-brand-ivory tracking-tight">
              FavWish
            </h3>
          </div>
          <p className="text-xs text-brand-cream/80 leading-relaxed">
            {t('footerBio')}
          </p>
          <span className="mt-1 text-[11px] uppercase tracking-[0.16em] text-brand-gold-bright font-semibold">
            {t('trustedPatrons')}
          </span>
        </div>

        {/* Quick Shop Links */}
        <div>
          <h4 className="text-brand-gold-bright text-[11px] font-semibold tracking-[0.18em] uppercase mb-3">
            {t('shopCollectionsHeader')}
          </h4>
          <ul className="flex flex-col gap-2 text-xs text-brand-cream/80">
            <li><button onClick={() => handleQuickCategory('Bracelets')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">Magnetic Couples Bracelets</button></li>
            <li><button onClick={() => handleQuickCategory('Mugs')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">Royal Marble Tea & Coffee Mugs</button></li>
            <li><button onClick={() => handleQuickCategory('Keychains')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">Interlocking Couples Keychains</button></li>
            <li><button onClick={() => handleQuickCategory('Photo Frames')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">LED Light & Spotify Plaques</button></li>
            <li><button onClick={() => handleQuickCategory('Combos')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">Curated Gifting Hampers</button></li>
            <li><button onClick={() => handleQuickCategory('Anniversary Gifts')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">Eternal Gold Roses & Memory Books</button></li>
          </ul>
        </div>

        {/* Support & Care */}
        <div>
          <h4 className="text-brand-gold-bright text-[11px] font-semibold tracking-[0.18em] uppercase mb-3">
            {t('customerCareHeader')}
          </h4>
          <ul className="flex flex-col gap-2 text-xs text-brand-cream/80">
            <li><button onClick={() => setPage('account')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">{t('trackYourOrder')}</button></li>
            <li><button onClick={() => setPage('shop')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">{t('bestsellingGifts')}</button></li>
            <li><button onClick={() => setPage('shop')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">{t('customEngravingGuide')}</button></li>
            <li><button onClick={() => setPage('shop')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">{t('careAndCraftsmanship')}</button></li>
            <li><button onClick={() => setPage('home')} className="hover:text-brand-gold-bright transition-colors text-left cursor-pointer">{t('ourHeritage')}</button></li>
          </ul>
        </div>

        {/* Newsletter Signup Column */}
        <div className="bg-brand-wine/60 p-5 rounded-sm border border-brand-gold-bright/30">
          <h4 className="text-brand-ivory font-serif text-base font-semibold mb-1.5">{t('subscribeSaveTitle')}</h4>
          <p className="text-xs text-brand-cream/80 leading-relaxed mb-3">
            {t('subscribeSaveDesc')}
          </p>

          {subscribed ? (
            <div className="bg-brand-maroon border border-brand-gold-bright/50 text-brand-gold-light p-3 rounded-sm text-xs text-center">
              <span className="font-semibold block mb-1">{t('welcomeRegistry')}</span>
              {t('welcomeRegistryMsg')}
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('emailPlaceholder')}
                  className="w-full bg-brand-maroon text-brand-cream text-xs px-3 py-2 pl-8 rounded-sm border border-brand-gold-bright/40 placeholder:text-brand-cream/45 focus:outline-none focus:border-brand-gold-bright"
                />
                <Mail size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-brand-gold-bright/70" />
              </div>
              <button
                type="submit"
                className="bg-brand-gold-bright hover:bg-brand-ivory text-brand-maroon text-xs font-semibold px-3.5 py-2 rounded-sm transition-colors cursor-pointer shrink-0"
              >
                {t('joinBtn')}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Legal, Language Switcher & Credits Row */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-5 border-t border-brand-gold-bright/20 flex flex-col lg:flex-row items-center justify-between gap-4 text-[11px] text-brand-cream/65">
        <span>{t('copyrightText')}</span>

        <div className="flex items-center gap-2 flex-wrap justify-center" id="footer-language-switcher">
          <span className="flex items-center gap-1 text-brand-gold-bright/85 font-semibold uppercase tracking-wider text-[10px]">
            <Languages size={13} /> {t('languageLabel')}:
          </span>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`px-2 py-0.5 rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-brand-gold-bright text-brand-maroon font-semibold'
                    : 'text-brand-cream/80 hover:text-brand-gold-bright border border-brand-gold-bright/25'
                }`}
              >
                {lang.nativeLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="hover:text-brand-gold-bright cursor-pointer">{t('termsOfService')}</span>
          <span>·</span>
          <span className="hover:text-brand-gold-bright cursor-pointer">{t('privacyPolicy')}</span>
          <span>·</span>
          <span className="hover:text-brand-gold-bright cursor-pointer">{t('sitemap')}</span>
        </div>
      </div>
    </footer>
  );
};
