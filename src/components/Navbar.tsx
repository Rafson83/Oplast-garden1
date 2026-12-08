import React, { useState, useEffect, useRef } from 'react';
import {
  Calculator,
  Layers,
  Grid,
  Box,
  Phone,
  Menu,
  X,
  Building2,
  ShieldCheck,
  MapPin,
  Download,
  Shield,
  Cookie,
  Hammer,
  ChevronDown,
  ChevronRight,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProductCategory } from '../types/shop';

type DesktopDropdown = 'products' | 'tools' | null;

export const Navbar: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    isB2BMode,
    setIsB2BMode,
    setIsCalculatorOpen,
    setIsInquiryOpen,
    setIsPrivacyPolicyOpen,
    setIsCookieSettingsOpen,
    setCatalogCategory,
    setIsChatOpen,
  } = useShop();

  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DesktopDropdown>(null);
  const navRef = useRef<HTMLDivElement>(null);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Close desktop dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navigateToSection = (sectionId: string, category?: ProductCategory | 'all') => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    document.body.style.overflow = '';
    if (category) {
      setCatalogCategory(category);
    }
    if (currentView !== 'home') {
      setCurrentView('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } else {
      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const navigateToPartners = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    document.body.style.overflow = '';
    setCurrentView('partners');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCalculator = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    document.body.style.overflow = '';
    setIsCalculatorOpen(true);
  };

  const openProductChat = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    document.body.style.overflow = '';
    setIsChatOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full max-w-full bg-white border-b border-slate-200 shadow-xs">
        {/* Top Utility Bar (Desktop lg+) */}
        <div className="hidden lg:block bg-slate-900 text-slate-200 text-xs py-1.5 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-medium text-slate-300 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{t.nav.topBannerProducer}</span>
            </div>

            <div className="flex items-center gap-4 shrink-0 font-medium">
              <a
                href="tel:+48537200630"
                className="flex items-center gap-1.5 text-slate-200 hover:text-emerald-400 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {t.nav.hotlineLabel}: <strong className="text-white">+48 537 200 630</strong>
                </span>
              </a>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={() => {
                  setIsB2BMode(true);
                  setIsInquiryOpen(true);
                }}
                className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-bold cursor-pointer transition-colors"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{t.nav.investmentQuote}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Structured Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12" ref={navRef}>
          <div className="flex items-center justify-between min-h-16 py-2.5 gap-3">
            {/* Brand Logo */}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setOpenDropdown(null);
                setCurrentView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 group shrink-0 cursor-pointer"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-green-700 flex items-center justify-center text-white shadow-md shadow-emerald-700/20 group-hover:scale-105 transition-transform shrink-0">
                <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 leading-none">
                  <span className="font-extrabold text-base sm:text-xl tracking-tight text-slate-900 font-heading">
                    OPLAST
                  </span>
                  <span className="font-bold text-base sm:text-xl text-emerald-600 font-heading">
                    GARDEN
                  </span>
                </div>
                <p className="hidden sm:block text-[10px] font-semibold tracking-wider uppercase text-slate-400 mt-0.5 truncate">
                  {t.nav.factoryTagline}
                </p>
              </div>
            </a>

            {/* Structured Desktop Navigation (4 clean groups — readable from lg 1024px+) */}
            <nav
              className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-semibold text-slate-700 whitespace-nowrap"
              aria-label="Nawigacja główna"
            >
              {/* 1. Products Mega-Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'products' ? null : 'products')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                    openDropdown === 'products'
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                  aria-expanded={openDropdown === 'products'}
                >
                  <span>{t.nav.products}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      openDropdown === 'products' ? 'rotate-180 text-emerald-600' : ''
                    }`}
                  />
                </button>

                {openDropdown === 'products' && (
                  <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white shadow-2xl border border-slate-200/90 p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150 whitespace-normal">
                    <div className="px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      {t.nav.menuOfferGroup}
                    </div>
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => navigateToSection('produkty', 'kratki')}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-emerald-50/80 transition-colors text-left cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <Grid className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">{t.nav.lawnGrids}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {t.nav.gridsDesc}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateToSection('produkty', 'obrzeza')}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-emerald-50/80 transition-colors text-left cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <Layers className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">{t.nav.gardenBorders}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {t.nav.bordersDesc}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateToSection('produkty', 'akcesoria')}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-emerald-50/80 transition-colors text-left cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <Box className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">{t.nav.accessories}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {t.nav.accessoriesDesc}
                          </p>
                        </div>
                      </button>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => navigateToSection('produkty', 'all')}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 hover:bg-emerald-600 hover:text-white text-xs font-bold text-emerald-800 transition-colors cursor-pointer"
                      >
                        <span>{t.nav.allProducts}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Where to Buy / Partners */}
              <button
                type="button"
                onClick={navigateToPartners}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                  currentView === 'partners'
                    ? 'bg-emerald-50 text-emerald-800 font-bold ring-1 ring-emerald-200'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>{t.nav.partnersShort}</span>
              </button>

              {/* 3. Tools & Support Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'tools' ? null : 'tools')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                    openDropdown === 'tools'
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                  aria-expanded={openDropdown === 'tools'}
                >
                  <span>{t.nav.toolsAndSupport}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      openDropdown === 'tools' ? 'rotate-180 text-emerald-600' : ''
                    }`}
                  />
                </button>

                {openDropdown === 'tools' && (
                  <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white shadow-2xl border border-slate-200/90 p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150 whitespace-normal">
                    <div className="px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      {t.nav.menuToolsGroup}
                    </div>
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={openCalculator}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-emerald-50/80 transition-colors text-left cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <Calculator className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">{t.nav.m2Calculator}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {t.nav.calculatorDesc}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={openProductChat}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-emerald-50/80 transition-colors text-left cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                          <MessageSquareText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                            <span>{t.nav.chatLabel}</span>
                            <Sparkles className="w-3 h-3 text-emerald-600" />
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {t.nav.chatDesc}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateToSection('montaz')}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-100/90 transition-colors text-left cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-slate-800 group-hover:text-white transition-colors">
                          <Hammer className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">{t.nav.installGuide}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {t.nav.installDesc}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateToSection('b2b')}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-100/90 transition-colors text-left cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-slate-800 group-hover:text-white transition-colors">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">{t.nav.forB2B}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {t.nav.b2bDesc}
                          </p>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Contact */}
              <button
                type="button"
                onClick={() => navigateToSection('kontakt')}
                className="px-3.5 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition-all cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </nav>

            {/* Right Action Area */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Compact Retail / B2B Mode Toggle (md+) */}
              <div
                className="hidden md:flex bg-slate-100 p-1 rounded-xl border border-slate-200 items-center shadow-inner"
                role="group"
                aria-label={t.nav.priceModeLabel}
              >
                <button
                  type="button"
                  onClick={() => setIsB2BMode(false)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    !isB2BMode
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200/70'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.nav.b2cShort}
                </button>
                <button
                  type="button"
                  onClick={() => setIsB2BMode(true)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                    isB2BMode
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-emerald-800'
                  }`}
                >
                  <Building2 className="w-3 h-3" />
                  <span>{t.nav.b2bShort}</span>
                </button>
              </div>

              {/* Language Switcher (PL / EN / DE / ES) - Visible on sm+; on phones inside hamburger drawer */}
              <div className="hidden sm:block">
                <LanguageSwitcher />
              </div>

              {/* Mobile / Tablet Hamburger Menu Button (below lg) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 hover:text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50/60 transition-colors cursor-pointer shadow-2xs"
                aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5 text-emerald-700" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
                <span className="text-xs font-bold sm:hidden">Menu</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Left-Sliding Drawer (Rendered OUTSIDE <header> so backdrop-blur never clips fixed positioning) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs lg:hidden animate-in fade-in duration-200"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {mobileMenuOpen && (
        <aside
          className="fixed inset-y-0 left-0 z-50 w-[320px] max-w-[86vw] bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden lg:hidden animate-in slide-in-from-left duration-250 border-r border-slate-200"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.openMenu}
        >
          {/* Drawer Header */}
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-green-700 flex items-center justify-center text-white shadow-sm shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-base tracking-tight text-slate-900 font-heading leading-none">
                  OPLAST <span className="text-emerald-600">GARDEN</span>
                </div>
                <p className="text-[10px] font-semibold tracking-wider uppercase text-slate-400 mt-0.5">
                  {t.nav.factoryTagline}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
              aria-label={t.nav.closeMenu}
            >
              <X className="w-5 h-5 text-slate-700" />
            </button>
          </div>

          {/* Drawer Scrollable Body — Structured Sections */}
          <div className="p-4 space-y-5 flex-1 overflow-y-auto overflow-x-hidden">
            {/* Section 1: Language & Price Mode */}
            <section className="space-y-2.5">
              <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                {t.nav.menuSettingsGroup}
              </h3>
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/90 space-y-3">
                <LanguageSwitcher compact />

                <div className="pt-2.5 border-t border-slate-200/80">
                  <span className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                    {t.nav.priceModeLabel}:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsB2BMode(false)}
                      className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        !isB2BMode
                          ? 'bg-white border-emerald-600 text-emerald-900 shadow-xs'
                          : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                      }`}
                    >
                      {t.nav.b2cShort}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsB2BMode(true)}
                      className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        isB2BMode
                          ? 'bg-emerald-700 border-emerald-700 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{t.nav.b2bShort}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Factory Offer (Products) */}
            <section className="space-y-1.5">
              <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                {t.nav.menuOfferGroup}
              </h3>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => navigateToSection('produkty', 'kratki')}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 active:bg-slate-200 text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Grid className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900">{t.nav.lawnGrids}</p>
                    <p className="text-[11px] text-slate-500 truncate">{t.nav.gridsDesc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateToSection('produkty', 'obrzeza')}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 active:bg-slate-200 text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900">{t.nav.gardenBorders}</p>
                    <p className="text-[11px] text-slate-500 truncate">{t.nav.bordersDesc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateToSection('produkty', 'akcesoria')}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 active:bg-slate-200 text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Box className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900">{t.nav.accessories}</p>
                    <p className="text-[11px] text-slate-500 truncate">{t.nav.accessoriesDesc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                </button>
              </div>
            </section>

            {/* Section 3: Tools & Purchasing */}
            <section className="space-y-1.5">
              <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                {t.nav.menuToolsGroup}
              </h3>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={openProductChat}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-left transition-colors cursor-pointer shadow-xs"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <MessageSquareText className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold">{t.nav.chatLabel}</p>
                    <p className="text-[11px] text-emerald-100 truncate">{t.nav.chatDesc}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={navigateToPartners}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-950 hover:bg-emerald-100 text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold">{t.nav.partnersShort}</p>
                    <p className="text-[11px] text-emerald-800/80 truncate">{t.nav.partnersDesc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-emerald-500 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={openCalculator}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Calculator className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900">{t.nav.m2Calculator}</p>
                    <p className="text-[11px] text-slate-500 truncate">{t.nav.calculatorDesc}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigateToSection('montaz')}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Hammer className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900">{t.nav.installGuide}</p>
                    <p className="text-[11px] text-slate-500 truncate">{t.nav.installDesc}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigateToSection('b2b')}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900">{t.nav.forB2B}</p>
                    <p className="text-[11px] text-slate-500 truncate">{t.nav.b2bDesc}</p>
                  </div>
                </button>
              </div>
            </section>

            {/* Section 4: Contact & App */}
            <section className="space-y-2">
              <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                {t.nav.menuSupportGroup}
              </h3>

              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-800 block">
                    {t.nav.hotlineLabel}:
                  </span>
                  <a
                    href="tel:+48537200630"
                    className="flex items-center gap-1.5 text-emerald-950 font-bold text-sm hover:underline mt-0.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>+48 537 200 630</span>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => navigateToSection('kontakt')}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  {t.nav.contact}
                </button>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Download className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{t.nav.installAppTitle}</p>
                    <p className="text-[10px] text-slate-500 truncate">{t.nav.installAppSub}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    window.dispatchEvent(new Event('trigger-pwa-install'));
                  }}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  {t.nav.installAppBtn}
                </button>
              </div>
            </section>
          </div>

          {/* Drawer Footer */}
          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsB2BMode(true);
                setIsInquiryOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <Building2 className="w-4 h-4" />
              <span>{t.nav.investmentQuote}</span>
            </button>

            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsPrivacyPolicyOpen(true);
                }}
                className="hover:text-emerald-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Shield className="w-3 h-3 text-emerald-600" />
                <span>{t.footer.privacyPolicy}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsCookieSettingsOpen(true);
                }}
                className="hover:text-emerald-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Cookie className="w-3 h-3 text-slate-400" />
                <span>Cookies</span>
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
};
