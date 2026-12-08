import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  Save,
  CheckCircle2,
  MapPin,
  Phone,
  Clock,
  Globe,
  Sparkles,
  Store,
  Trash2,
  Plus,
  ExternalLink,
  Eye,
  Upload,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { Partner, PartnerType } from '../types/partners';
import { VOIVODESHIPS } from '../data/partners';
import { PRODUCTS } from '../data/products';
import { resizeAvatarFileToDataUrl } from '../utils/partnerMatcher';

const PRESET_SERVICES = [
  'Odbiór od ręki',
  'Transport HDS z rozładunkiem',
  'Sprzedaż na sztuki i palety',
  'Kruszywa granitowe i bazaltowe',
  'Doradztwo techniczne',
  'Płatność kartą i BLIK',
  'Ekspozycja nawierzchni na żywo',
  'Usługa montażu kratek',
];

export const PartnerProfileEditor: React.FC = () => {
  const {
    partnersList,
    partnerUser,
    updatePartner,
    updateUserAvatar,
    setCurrentView,
  } = useShop();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const myPartner: Partner | undefined =
    partnersList.find((p) => p.id === partnerUser?.partnerId) || partnersList[0];

  const [form, setForm] = useState<Partner | null>(myPartner ? { ...myPartner } : null);
  const [customService, setCustomService] = useState('');
  const [avatarUrlInput, setAvatarUrlInput] = useState(myPartner?.avatarUrl || '');
  const [savedNotice, setSavedNotice] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (myPartner) {
      setForm({
        ...myPartner,
        address: { ...myPartner.address },
        openingHours: { ...myPartner.openingHours },
        stockedProducts: [...myPartner.stockedProducts],
        services: [...myPartner.services],
      });
      setAvatarUrlInput(myPartner.avatarUrl || '');
    }
  }, [myPartner?.id]);

  if (!form || !myPartner) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
        Nie znaleziono przypisanego profilu punktu partnerskiego.
      </div>
    );
  }

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Wybierz plik graficzny (JPG, PNG lub WebP).');
      return;
    }
    try {
      const dataUrl = await resizeAvatarFileToDataUrl(file, 256);
      setForm((prev) => (prev ? { ...prev, avatarUrl: dataUrl } : prev));
      setAvatarUrlInput(dataUrl);
      updateUserAvatar(dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Błąd wczytywania zdjęcia.');
    }
  };

  const handleApplyAvatarUrl = () => {
    const trimmed = avatarUrlInput.trim();
    setForm((prev) => (prev ? { ...prev, avatarUrl: trimmed || undefined } : prev));
    updateUserAvatar(trimmed || undefined);
  };

  const handleRemoveAvatar = () => {
    setForm((prev) => (prev ? { ...prev, avatarUrl: undefined } : prev));
    setAvatarUrlInput('');
    updateUserAvatar(undefined);
  };

  const toggleProduct = (prodId: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      const exists = prev.stockedProducts.includes(prodId);
      return {
        ...prev,
        stockedProducts: exists
          ? prev.stockedProducts.filter((id) => id !== prodId)
          : [...prev.stockedProducts, prodId],
      };
    });
  };

  const toggleService = (service: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      const exists = prev.services.includes(service);
      return {
        ...prev,
        services: exists
          ? prev.services.filter((s) => s !== service)
          : [...prev.services, service],
      };
    });
  };

  const handleAddCustomService = () => {
    const clean = customService.trim();
    if (!clean) return;
    if (!form.services.includes(clean)) {
      setForm({ ...form, services: [...form.services, clean] });
    }
    setCustomService('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const googleMapsQuery = `${form.address.city}+${form.address.street}`.replace(/\s+/g, '+');
    updatePartner(myPartner.id, {
      name: form.name,
      type: form.type,
      badge: form.badge,
      avatarUrl: form.avatarUrl,
      tagline: form.tagline,
      aboutBusiness: form.aboutBusiness,
      specialOffer: form.specialOffer,
      address: form.address,
      phone: form.phone,
      email: form.email,
      website: form.website,
      openingHours: form.openingHours,
      stockedProducts: form.stockedProducts,
      services: form.services,
      googleMapsQuery,
    });
    updateUserAvatar(form.avatarUrl);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  const getTypeLabel = (type: PartnerType): string => {
    switch (type) {
      case 'building_depot':
        return 'Hurtownia Budowlana';
      case 'paving_depot':
        return 'Centrum Brukarskie';
      case 'garden_center':
        return 'Centrum Ogrodnicze';
      case 'regional_distributor':
        return 'Dystrybutor Regionalny';
    }
  };

  const initials = form.name
    .replace(/["'„”]/g, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            <Store className="w-3.5 h-3.5" />
            Wizytówka Biznesu na Oplast Garden
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 font-heading mt-1.5">
            Edycja Profilu, Awatara i Wizytówki Firmy
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Zmiany zapisane tutaj od razu aktualizują Twoją publiczną stronę wizytówkę w katalogu „Gdzie kupić / Partnerzy”.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCurrentView('partners')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer shrink-0"
        >
          <Eye className="w-4 h-4 text-emerald-700" />
          <span>Zobacz publiczną wizytówkę</span>
        </button>
      </div>

      {/* Main 2-Column Studio: Left Form + Right Live Business Card Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form Column */}
        <form onSubmit={handleSave} className="xl:col-span-7 space-y-5">
          {/* Card 1: Avatar / Logo */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 font-heading flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-600" />
              Awatar i Logo Firmy
            </h3>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Avatar Preview Circle */}
              <div className="relative shrink-0">
                {form.avatarUrl ? (
                  <img
                    src={form.avatarUrl}
                    alt={form.name}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-md bg-white"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-600 to-green-700 text-white font-extrabold text-2xl font-heading flex items-center justify-center shadow-md">
                    {initials || 'OP'}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white shadow-md cursor-pointer transition-colors"
                  title="Wgraj zdjęcie z dysku"
                >
                  <Upload className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 w-full space-y-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Wgraj własny awatar / logo</span>
                  </button>

                  {form.avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Usuń zdjęcie</span>
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={avatarUrlInput.startsWith('data:') ? '' : avatarUrlInput}
                    onChange={(e) => setAvatarUrlInput(e.target.value)}
                    placeholder="...lub wklej link URL do logo firmy (https://...)"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleApplyAvatarUrl}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    Ustaw URL
                  </button>
                </div>

                {uploadError && <p className="text-xs text-red-600 font-semibold">{uploadError}</p>}
              </div>
            </div>
          </div>

          {/* Card 2: Brand & Description */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 font-heading flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Treść Wizytówki Biznesowej
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Nazwa firmy / punktu *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Typ działalności</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as PartnerType })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white focus:outline-hidden focus:border-emerald-600"
                >
                  <option value="paving_depot">Centrum Brukarskie</option>
                  <option value="building_depot">Hurtownia Budowlana</option>
                  <option value="garden_center">Centrum Ogrodnicze</option>
                  <option value="regional_distributor">Dystrybutor Regionalny</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Wyróżnik / odznaka</label>
                <input
                  type="text"
                  value={form.badge || ''}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="np. Magazyn Regionalny Kujawy"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Krótkie hasło reklamowe (slogan)</label>
                <input
                  type="text"
                  value={form.tagline || ''}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  placeholder="np. Kratki Oplast, kostka brukowa i kruszywa od ręki z transportem HDS"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Opis Twojego biznesu (widoczny na wizytówce)</label>
                <textarea
                  rows={3}
                  value={form.aboutBusiness || ''}
                  onChange={(e) => setForm({ ...form, aboutBusiness: e.target.value })}
                  placeholder="Opisz doświadczenie firmy, dostępność towaru, ekspozycję na placu, obsługiwany rejon..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs leading-relaxed focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-emerald-800 mb-1">
                  Baner oferty specjalnej / promocji dla klientów z Oplast Garden
                </label>
                <input
                  type="text"
                  value={form.specialOffer || ''}
                  onChange={(e) => setForm({ ...form, specialOffer: e.target.value })}
                  placeholder="np. Transport HDS gratis do 25 km przy zamówieniu min. 40 m²!"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50/40 text-xs font-semibold text-emerald-950 focus:outline-hidden focus:border-emerald-600 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Contact, Address & Hours */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 font-heading flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Dane Kontaktowe, Adres i Godziny Otwarcia
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Telefon *</label>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Adres E-mail *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Strona internetowa (WWW)</label>
                <input
                  type="url"
                  value={form.website || ''}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://twojafirma.pl"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Ulica i numer</label>
                <input
                  type="text"
                  value={form.address.street}
                  onChange={(e) => setForm({ ...form, address: { ...form.address, street: e.target.value } })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kod pocztowy</label>
                <input
                  type="text"
                  value={form.address.postalCode}
                  onChange={(e) => setForm({ ...form, address: { ...form.address, postalCode: e.target.value } })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Miejscowość</label>
                <input
                  type="text"
                  value={form.address.city}
                  onChange={(e) => setForm({ ...form, address: { ...form.address, city: e.target.value } })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Województwo</label>
                <select
                  value={form.address.voivodeship}
                  onChange={(e) => setForm({ ...form, address: { ...form.address, voivodeship: e.target.value } })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-hidden focus:border-emerald-600"
                >
                  {VOIVODESHIPS.filter((v) => v.id !== 'all').map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Godziny Pn – Pt</label>
                <input
                  type="text"
                  value={form.openingHours.weekdays}
                  onChange={(e) =>
                    setForm({ ...form, openingHours: { ...form.openingHours, weekdays: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Godziny Sobota</label>
                <input
                  type="text"
                  value={form.openingHours.saturday}
                  onChange={(e) =>
                    setForm({ ...form, openingHours: { ...form.openingHours, saturday: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>
            </div>
          </div>

          {/* Card 4: Products & Services */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 font-heading mb-2">
                Asortyment Oplast dostępny od ręki
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {PRODUCTS.map((prod) => {
                  const active = form.stockedProducts.includes(prod.id);
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => toggleProduct(prod.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {prod.name.replace('Kratka Parkingowa ', '').replace('Kratka Drogowa ', '').replace('Kratka Ogrodowa ', '')}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900 font-heading mb-2">
                Usługi i udogodnienia dla klientów
              </h3>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {Array.from(new Set([...PRESET_SERVICES, ...form.services])).map((srv) => {
                  const active = form.services.includes(srv);
                  return (
                    <button
                      key={srv}
                      type="button"
                      onClick={() => toggleService(srv)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {srv}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customService}
                  onChange={(e) => setCustomService(e.target.value)}
                  placeholder="Dodaj własną usługę (np. Projekt podjazdu gratis)"
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-emerald-600"
                />
                <button
                  type="button"
                  onClick={handleAddCustomService}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Dodaj
                </button>
              </div>
            </div>
          </div>

          {/* Save Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            {savedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Wizytówka i awatar zostały zapisane! Zmiany są widoczne na stronie.
              </span>
            ) : (
              <span className="text-xs text-slate-500">
                Wszystkie zmiany zapisują się natychmiast na Twojej publicznej wizytówce.
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Zapisz wizytówkę i profil</span>
            </button>
          </div>
        </form>

        {/* Live Public Business Card Preview Column */}
        <div className="xl:col-span-5 xl:sticky xl:top-24 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Podgląd Twojej Wizytówki na żywo
            </span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              Widok Klienta
            </span>
          </div>

          <div className="bg-white rounded-3xl border-2 border-emerald-300 shadow-lg overflow-hidden">
            {/* Card Header */}
            <div className="p-5 bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 border-b border-slate-100 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-slate-900 text-white tracking-wider">
                  {getTypeLabel(form.type)}
                </span>
                {form.badge && (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                    {form.badge}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3.5">
                {form.avatarUrl ? (
                  <img
                    src={form.avatarUrl}
                    alt={form.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-emerald-200 shadow-xs shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-green-700 text-white font-extrabold text-lg font-heading flex items-center justify-center shrink-0 shadow-xs">
                    {initials || 'OP'}
                  </div>
                )}
                <div className="min-w-0">
                  <h4 className="text-base font-extrabold text-slate-900 font-heading leading-snug">
                    {form.name}
                  </h4>
                  {form.tagline && (
                    <p className="text-xs font-medium text-emerald-700 mt-0.5">{form.tagline}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs text-slate-600 pt-1">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800">{form.address.street}</p>
                  <p>
                    {form.address.postalCode} {form.address.city}
                  </p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {form.specialOffer && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-bold flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{form.specialOffer}</span>
                </div>
              )}

              {form.aboutBusiness && (
                <p className="text-xs text-slate-600 leading-relaxed">{form.aboutBusiness}</p>
              )}

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Godziny:
                  </p>
                  <p className="font-semibold text-slate-800 text-[11px] mt-0.5">
                    Pn–Pt: {form.openingHours.weekdays}
                  </p>
                  <p className="text-[10px] text-slate-500">Sob: {form.openingHours.saturday}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Kontakt:
                  </p>
                  <p className="font-extrabold text-emerald-700 text-xs mt-0.5">{form.phone}</p>
                  {form.website && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 mt-0.5">
                      <Globe className="w-2.5 h-2.5" />
                      Strona WWW
                      <ExternalLink className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
              </div>

              {form.stockedProducts.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {form.stockedProducts.slice(0, 6).map((prodId) => {
                    const p = PRODUCTS.find((item) => item.id === prodId);
                    return (
                      <span
                        key={prodId}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200/80"
                      >
                        {p ? p.name.replace('Kratka Parkingowa ', '').replace('Obrzeże Ogrodowe ', '') : prodId}
                      </span>
                    );
                  })}
                </div>
              )}

              {form.services.length > 0 && (
                <ul className="space-y-1 text-[11px] text-slate-600">
                  {form.services.slice(0, 5).map((srv, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span>{srv}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
