import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Phone,
  Mail,
  MapPin,
  Plus,
  Sparkles,
  CheckCircle2,
  Clock,
  MessageSquare,
  Calendar,
  Trash2,
  Send,
  Zap,
  Package,
  X,
  TrendingUp,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { DistributorClient, DistributorLeadNote, DistributorLeadStatus } from '../types/partners';
import { PRODUCTS } from '../data/products';

const STATUS_META: Record<
  DistributorLeadStatus,
  { label: string; color: string; dot: string }
> = {
  new_lead: {
    label: 'Nowy potencjalny klient',
    color: 'bg-amber-100 text-amber-900 border-amber-300',
    dot: 'bg-amber-500',
  },
  contacted: {
    label: 'W kontakcie',
    color: 'bg-sky-100 text-sky-900 border-sky-300',
    dot: 'bg-sky-500',
  },
  quote_sent: {
    label: 'Wycena wysłana',
    color: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    dot: 'bg-indigo-500',
  },
  won: {
    label: 'Zrealizowany / Klient',
    color: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    dot: 'bg-emerald-500',
  },
  lost: {
    label: 'Utracony / Rezygnacja',
    color: 'bg-slate-200 text-slate-700 border-slate-300',
    dot: 'bg-slate-400',
  },
};

export const DistributorCrmWorkspace: React.FC = () => {
  const {
    partnerUser,
    partnersList,
    distributorClients,
    submitRetailInquiry,
    addDistributorClientManual,
    updateDistributorClient,
    addDistributorClientNote,
    deleteDistributorClient,
  } = useShop();

  const myPartnerId = partnerUser?.partnerId || 'partner-wloclawek-1';
  const myPartner = partnersList.find((p) => p.id === myPartnerId);

  const myClients = useMemo(
    () => distributorClients.filter((c) => c.partnerId === myPartnerId),
    [distributorClients, myPartnerId]
  );

  const [statusFilter, setStatusFilter] = useState<'all' | DistributorLeadStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(
    myClients[0]?.id || null
  );

  // Add Note Form State
  const [noteType, setNoteType] = useState<DistributorLeadNote['type']>('call');
  const [noteText, setNoteText] = useState('');

  // Manual New Client Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCity, setNewCity] = useState(myPartner?.address.city || '');
  const [newPostal, setNewPostal] = useState(myPartner?.address.postalCode || '');
  const [newProduct, setNewProduct] = useState(PRODUCTS[0].name);
  const [newQty, setNewQty] = useState('50 m²');
  const [newVal, setNewVal] = useState('');
  const [newMsg, setNewMsg] = useState('');

  // Simulation feedback banner
  const [simNotice, setSimNotice] = useState<string | null>(null);

  const filteredClients = useMemo(() => {
    return myClients.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const hay = `${c.customerName} ${c.phone} ${c.email} ${c.city || ''} ${c.postalCode || ''} ${c.requestedProduct}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [myClients, statusFilter, searchTerm]);

  const selectedClient: DistributorClient | undefined =
    myClients.find((c) => c.id === selectedClientId) || filteredClients[0];

  // KPIs
  const newLeadCount = myClients.filter((c) => c.status === 'new_lead').length;
  const activeCount = myClients.filter((c) => c.status === 'contacted' || c.status === 'quote_sent').length;
  const wonCount = myClients.filter((c) => c.status === 'won').length;
  const pipelineValue = myClients
    .filter((c) => c.status !== 'lost')
    .reduce((sum, c) => sum + (c.estimatedValuePln || 0), 0);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !noteText.trim()) return;
    addDistributorClientNote(selectedClient.id, {
      date: new Date().toISOString(),
      type: noteType,
      text: noteText.trim(),
    });
    if (selectedClient.status === 'new_lead') {
      updateDistributorClient(selectedClient.id, {
        status: noteType === 'quote' ? 'quote_sent' : 'contacted',
      });
    }
    setNoteText('');
  };

  const handleCreateManualClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    addDistributorClientManual({
      partnerId: myPartnerId,
      customerName: newName.trim(),
      phone: newPhone.trim(),
      email: newEmail.trim() || '-',
      city: newCity.trim(),
      postalCode: newPostal.trim(),
      requestedProduct: newProduct,
      estimatedQuantity: newQty.trim() || 'Do ustalenia',
      message: newMsg.trim() || 'Klient dodany z rozmowy lub wizyty na placu.',
      source: 'manual',
      status: 'new_lead',
      estimatedValuePln: newVal ? parseFloat(newVal) : undefined,
      nextFollowUpDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    });
    setIsAddModalOpen(false);
    setNewName('');
    setNewPhone('');
    setNewEmail('');
    setNewVal('');
    setNewMsg('');
  };

  const handleSimulateRetailInquiry = () => {
    const city = myPartner?.address.city || 'Włocławek';
    const postal = myPartner?.address.postalCode || '87-800';
    const sampleNames = [
      'Piotr Kamiński',
      'Agnieszka Lewandowska',
      'Krzysztof Dąbrowski',
      'Anna Wójcik',
    ];
    const pickedName = sampleNames[Math.floor(Math.random() * sampleNames.length)];
    const area = 40 + Math.floor(Math.random() * 60);

    const res = submitRetailInquiry({
      customerName: pickedName,
      phone: `+48 50${Math.floor(1 + Math.random() * 8)} ${Math.floor(100 + Math.random() * 899)} ${Math.floor(100 + Math.random() * 899)}`,
      email: `${pickedName.toLowerCase().replace(/\s+/g, '.').replace(/[łóśźżćńąę]/g, 'a')}@klient.pl`,
      city,
      postalCode: postal,
      requestedProduct: 'Kratka Parkingowa Oplast H40',
      estimatedQuantity: `${area} m² (~${Math.ceil(area * 4.4 * 1.05)} szt.)`,
      message: `Zapytanie detaliczne ze strony Oplast Garden — szukam kratek na podjazd (${area} m²) z odbiorem lub dostawą w okolicach ${city}.`,
    });

    if (res.lead) {
      setSelectedClientId(res.lead.id);
      setStatusFilter('all');
      setSimNotice(
        `Nowe zapytanie detaliczne z ${city} (${postal}) zostało automatycznie dopasowane do Twojego punktu i dodane jako potencjalny klient: ${pickedName}!`
      );
      setTimeout(() => setSimNotice(null), 6500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Auto-Lead Routing Info */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              <Zap className="w-3.5 h-3.5 text-emerald-600" />
              Auto-Routing Zapytań Detalicznych Aktywny
            </span>
            {myPartner && (
              <span className="text-xs font-semibold text-slate-500">
                Obszar: <strong className="text-slate-800">{myPartner.address.city} ({myPartner.address.postalCode})</strong>
              </span>
            )}
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 font-heading mt-1.5">
            Strefa CRM Dystrybutora — Potencjalni Klienci z Detalu
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Każde zapytanie detaliczne z portalu Oplast Garden, dla którego system wskaże Twój punkt jako najbliższego partnera (lub wysłane z Twojej wizytówki), trafia tutaj automatycznie jako nowy potencjalny klient.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSimulateRetailInquiry}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold transition-colors cursor-pointer"
            title="Przetestuj automatyczne przypisanie klienta detalicznego z okolicy"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Test: nowe zapytanie z okolicy</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Dodaj klienta ręcznie</span>
          </button>
        </div>
      </div>

      {simNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{simNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSimNotice(null)}
            className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Nowe potencjalne leady</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-amber-600 font-heading">{newLeadCount}</span>
            <Sparkles className="w-5 h-5 text-amber-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">W trakcie / Wycena</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-sky-700 font-heading">{activeCount}</span>
            <Clock className="w-5 h-5 text-sky-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Zrealizowani klienci</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-emerald-600 font-heading">{wonCount}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Wartość pipeline (szac.)</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-slate-900 font-heading">
              {pipelineValue.toLocaleString('pl-PL')} zł
            </span>
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
        </div>
      </div>

      {/* 2-Column CRM Master-Detail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Filterable Lead / Client List */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
          <div className="p-3.5 border-b border-slate-100 space-y-2.5 bg-slate-50/70">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Szukaj klienta, telefonu, miasta..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-hidden focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: `Wszystkie (${myClients.length})` },
                  { id: 'new_lead', label: `Nowe (${newLeadCount})` },
                  { id: 'contacted', label: 'W kontakcie' },
                  { id: 'quote_sent', label: 'Wycena' },
                  { id: 'won', label: 'Zrealizowane' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {filteredClients.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                <Users className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-700">Brak klientów w tym widoku.</p>
                <p>Wyślij testowe zapytanie detaliczne albo dodaj klienta ręcznie.</p>
              </div>
            ) : (
              filteredClients.map((client) => {
                const isSelected = selectedClient?.id === client.id;
                const meta = STATUS_META[client.status];
                return (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() => setSelectedClientId(client.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'bg-emerald-50/80 border-l-4 border-l-emerald-600'
                        : 'hover:bg-slate-50 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-slate-900 truncate">
                          {client.customerName}
                        </p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span className="truncate">
                            {[client.postalCode, client.city].filter(Boolean).join(' ') || 'Lokalizacja nieznana'}
                          </span>
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${meta.color}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-slate-700 truncate flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {client.requestedProduct} • {client.estimatedQuantity}
                      </span>
                    </p>

                    <div className="flex items-center justify-between pt-0.5 text-[10px]">
                      {client.source === 'auto_nearest' ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                          <Zap className="w-2.5 h-2.5" />
                          Auto-lead (Najbliższy partner)
                        </span>
                      ) : client.source === 'direct_card' ? (
                        <span className="font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-md">
                          Z Twojej wizytówki
                        </span>
                      ) : (
                        <span className="font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          Dodany ręcznie
                        </span>
                      )}

                      <span className="text-slate-400">
                        {new Date(client.createdAt).toLocaleDateString('pl-PL')}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected Potential Client Details & Timeline */}
        <div className="xl:col-span-7">
          {!selectedClient ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              Wybierz potencjalnego klienta z listy po lewej, aby zobaczyć szczegóły i historię kontaktu.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              {/* Client Header */}
              <div className="p-5 bg-slate-900 text-white space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-extrabold font-heading text-white">
                        {selectedClient.customerName}
                      </h3>
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                          STATUS_META[selectedClient.status].color
                        }`}
                      >
                        {STATUS_META[selectedClient.status].label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      <span>
                        {[selectedClient.postalCode, selectedClient.city].filter(Boolean).join(' ') || 'Brak adresu'}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Usunąć klienta ${selectedClient.customerName} z CRM?`)) {
                        deleteDistributorClient(selectedClient.id);
                        setSelectedClientId(null);
                      }
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-white/10 transition-colors cursor-pointer"
                    title="Usuń z bazy"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Contact Pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`tel:${selectedClient.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{selectedClient.phone}</span>
                  </a>
                  {selectedClient.email && selectedClient.email !== '-' && (
                    <a
                      href={`mailto:${selectedClient.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{selectedClient.email}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* Auto-Match Reason Banner */}
                {selectedClient.matchReason && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2">
                    <Zap className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold block">Źródło potencjalnego klienta:</span>
                      <span className="text-emerald-900">{selectedClient.matchReason}</span>
                    </div>
                  </div>
                )}

                {/* Inquiry Details Box */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
                    <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-emerald-600" />
                      {selectedClient.requestedProduct}
                    </span>
                    <span className="font-bold text-emerald-800 bg-white px-2.5 py-0.5 rounded-lg border border-emerald-200">
                      {selectedClient.estimatedQuantity}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                    „{selectedClient.message}”
                  </p>
                </div>

                {/* Pipeline Status Switcher */}
                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    Etap obsługi klienta (Pipeline):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(STATUS_META) as DistributorLeadStatus[]).map((st) => {
                      const active = selectedClient.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateDistributorClient(selectedClient.id, { status: st })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400'
                          }`}
                        >
                          {STATUS_META[st].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Estimated Value & Next Follow-up */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Szacowana wartość zamówienia (PLN):
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={selectedClient.estimatedValuePln ?? ''}
                      onChange={(e) =>
                        updateDistributorClient(selectedClient.id, {
                          estimatedValuePln: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      placeholder="np. 3200"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold focus:outline-hidden focus:border-emerald-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Następny kontakt (Follow-up):</span>
                    </label>
                    <input
                      type="date"
                      value={selectedClient.nextFollowUpDate || ''}
                      onChange={(e) =>
                        updateDistributorClient(selectedClient.id, {
                          nextFollowUpDate: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:outline-hidden focus:border-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Add Note / Interaction Log */}
                <form onSubmit={handleAddNote} className="space-y-2.5 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      Dodaj wpis do historii relacji
                    </span>
                    <div className="flex gap-1">
                      {(
                        [
                          { id: 'call', label: 'Telefon' },
                          { id: 'quote', label: 'Wycena' },
                          { id: 'meeting', label: 'Wizyta' },
                          { id: 'note', label: 'Notatka' },
                        ] as const
                      ).map((tItem) => (
                        <button
                          key={tItem.id}
                          type="button"
                          onClick={() => setNoteType(tItem.id)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            noteType === tItem.id
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {tItem.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Np. Oddzwoniłem, klient zdecydował się na 65 m² H40 czarnej + transport w piątek..."
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white"
                    />
                    <button
                      type="submit"
                      disabled={!noteText.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Zapisz</span>
                    </button>
                  </div>
                </form>

                {/* Timeline History */}
                <div className="space-y-2 pt-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    Historia kontaktów ({selectedClient.notes.length})
                  </p>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {selectedClient.notes.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase">
                          <span className="text-emerald-700">
                            {n.type === 'system'
                              ? 'System Oplast (Auto-Lead)'
                              : n.type === 'call'
                              ? 'Rozmowa tel.'
                              : n.type === 'quote'
                              ? 'Wysłana wycena'
                              : n.type === 'meeting'
                              ? 'Spotkanie na placu'
                              : 'Notatka'}
                          </span>
                          <span>{new Date(n.date).toLocaleString('pl-PL')}</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{n.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Manual Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-extrabold text-sm font-heading">Dodaj klienta do CRM Dystrybutora</h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateManualClient} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Imię i nazwisko / Firma *</label>
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="np. Jan Nowak"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Telefon *</label>
                  <input
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+48 600 000 000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">E-mail</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="klient@domena.pl"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Miejscowość</label>
                  <input
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kod pocztowy</label>
                  <input
                    value={newPostal}
                    onChange={(e) => setNewPostal(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Produkt</label>
                  <select
                    value={newProduct}
                    onChange={(e) => setNewProduct(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {PRODUCTS.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Szacowana ilość</label>
                  <input
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                    placeholder="np. 60 m²"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Szacowana wartość (PLN)</label>
                  <input
                    type="number"
                    value={newVal}
                    onChange={(e) => setNewVal(e.target.value)}
                    placeholder="np. 2800"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Notatka</label>
                  <textarea
                    rows={2}
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    placeholder="Ustalenia z rozmowy..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Zapisz w CRM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
