import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Crown, Languages } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LanguageCode, SUPPORTED_LANGUAGES, translate } from '../lib/i18n';
import { ROYAL_EASE } from '../lib/motion';

export const LanguagePrompt: React.FC = () => {
  const { language, confirmLanguageSelection } = useApp();
  const [hoveredLang, setHoveredLang] = useState<LanguageCode | null>(null);

  const previewCode: LanguageCode = hoveredLang || language;
  const currentOption =
    SUPPORTED_LANGUAGES.find((item) => item.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        confirmLanguageSelection(language);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmLanguageSelection, language]);

  return (
    <motion.div
      key="language-prompt"
      id="post-intro-language-prompt"
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-prompt-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-maroon text-brand-cream p-4 sm:p-6 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.01, transition: { duration: 0.35, ease: ROYAL_EASE } }}
      transition={{ duration: 0.4, ease: ROYAL_EASE }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: ROYAL_EASE }}
        className="w-full max-w-2xl bg-brand-ivory text-brand-dark border border-brand-gold/60 rounded-sm shadow-2xl p-6 sm:p-10 my-auto"
      >
        <div className="text-center mb-6 sm:mb-8">
          <div className="w-11 h-11 bg-brand-maroon text-brand-gold-bright border border-brand-gold/60 rounded-sm flex items-center justify-center mx-auto mb-4">
            <Crown className="w-5 h-5" strokeWidth={1.7} />
          </div>

          <div className="flex items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-brand-gold mb-2">
            <Languages className="w-3.5 h-3.5" />
            <span>FavWish</span>
            <span aria-hidden="true">·</span>
            <span>{translate(previewCode, 'languageLabel')}</span>
          </div>

          <h1
            id="language-prompt-heading"
            className="font-serif text-2xl sm:text-3xl font-semibold text-brand-maroon text-balance leading-tight"
          >
            {translate(previewCode, 'chooseLanguageTitle')}
          </h1>

          <p className="text-xs sm:text-sm text-brand-muted mt-2 max-w-lg mx-auto leading-relaxed">
            {translate(previewCode, 'chooseLanguageSubtitle')}
          </p>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          onMouseLeave={() => setHoveredLang(null)}
        >
          {SUPPORTED_LANGUAGES.map((opt) => {
            const isActive = opt.code === language;
            const tagline = translate(opt.code, 'brandTagline');

            return (
              <button
                key={opt.code}
                type="button"
                id={`intro-lang-${opt.code}`}
                onClick={() => confirmLanguageSelection(opt.code)}
                onMouseEnter={() => setHoveredLang(opt.code)}
                onFocus={() => setHoveredLang(opt.code)}
                onBlur={() => setHoveredLang(null)}
                className={`group w-full min-h-[68px] px-4 py-3.5 rounded-sm border text-left transition-colors cursor-pointer flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${
                  isActive
                    ? 'bg-brand-blush border-brand-maroon'
                    : 'bg-brand-cream/75 border-brand-pink/80 hover:bg-brand-blush/80 hover:border-brand-maroon'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-lg font-semibold text-brand-maroon leading-snug truncate">
                      {opt.nativeLabel}
                    </span>
                    <span className="text-xs text-brand-muted shrink-0">
                      · {opt.englishLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-brand-muted mt-0.5 truncate">
                    {tagline}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-brand-gold">
                    {opt.shortCode}
                  </span>
                  {isActive ? (
                    <Check className="w-4 h-4 text-brand-maroon" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-brand-muted group-hover:text-brand-maroon transition-transform group-hover:translate-x-0.5" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-5 border-t border-brand-pink/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-brand-muted text-center sm:text-left">
            {translate(previewCode, 'changeLanguageAnytime')}
          </p>

          <button
            type="button"
            id="intro-lang-continue"
            onClick={() => confirmLanguageSelection(language)}
            className="bg-brand-maroon hover:bg-brand-wine text-brand-gold-light text-xs font-semibold px-5 py-2.5 rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            <span>
              {translate(language, 'continueInLanguage')} {currentOption.nativeLabel}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
