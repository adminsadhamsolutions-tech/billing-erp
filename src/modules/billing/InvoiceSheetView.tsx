import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, Search, Plus, Minus, Check, User, FileText } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { cn, formatCurrency, calculateLineItem } from '@/lib/utils';
import type { Party, Item, InvoiceLineItem, Profile } from '@/types/database.types';

type Step = 1 | 2 | 3;

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  profile: Profile | null;
};

export default function InvoiceSheetView({ open, onClose, onSave, profile }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [parties, setParties] = useState<Party[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [partySearch, setPartySearch] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([]);
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [status, setStatus] = useState('OPEN');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      supabase.from('parties').select('*').eq('party_type', 'customer').order('name').then(({ data }) => setParties((data as any[]) || []));
      supabase.from('items').select('*').order('name').then(({ data }) => setItems((data as any[]) || []));
      setStep(1); setSelectedParty(null); setLineItems([]); setPaymentMode('CASH'); setStatus('OPEN'); setNotes('');
    }
  }, [open]);

  const isInterState = () => {
    if (!selectedParty || !profile?.state_code) return false;
    return selectedParty.state_code !== profile.state_code;
  };

  const filteredParties = parties.filter(p => p.name.toLowerCase().includes(partySearch.toLowerCase()) || (p.phone || '').includes(partySearch));
  const filteredItems = items.filter(i => i.name.toLowerCase().includes(itemSearch.toLowerCase()) || (i.sku || '').includes(itemSearch));

  const getItemQty = (itemId: string) => lineItems.find(li => li.item_id === itemId)?.quantity || 0;

  const adjustQty = (item: Item, delta: number) => {
    setLineItems(prev => {
      const existing = prev.find(li => li.item_id === item.id);
      if (!existing) {
        if (delta <= 0) return prev;
        return [...prev, {
          item_id: item.id, name: item.name, sku: item.sku || '', hsn_sac: item.hsn_sac || '',
          quantity: 1, unit_price: Number(item.sale_price), discount_percent: 0, gst_rate: Number(item.gst_rate),
        }];
      }
      const newQty = existing.quantity + delta;
      if (newQty <= 0) return prev.filter(li => li.item_id !== item.id);
      return prev.map(li => li.item_id === item.id ? { ...li, quantity: newQty } : li);
    });
  };

  const updateLineItem = (idx: number, field: keyof InvoiceLineItem, value: any) => {
    setLineItems(prev => prev.map((li, i) => i === idx ? { ...li, [field]: value } : li));
  };

  const totals = lineItems.reduce((acc, li) => {
    const calc = calculateLineItem(li.quantity, li.unit_price, li.discount_percent, li.gst_rate);
    return { subtotal: acc.subtotal + calc.taxableAmount, tax: acc.tax + calc.taxAmount, total: acc.total + calc.totalAmount };
  }, { subtotal: 0, tax: 0, total: 0 });
  const roundOff = Math.round(totals.total) - totals.total;

  const handleSave = async () => {
    if (!lineItems.length) return;
    setSaving(true);
    try {
      await onSave({
        partyId: selectedParty?.id || null,
        lineItems, paymentMode, status, notes,
        isInterState: isInterState(),
        profileStateCode: profile?.state_code || '',
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const stepTitles = ['Select Party', 'Add Items', 'Review & Save'];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/50 z-50" />
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30 }}
            className="fixed inset-x-0 bottom-0 bg-white rounded-t-3xl z-50 flex flex-col" style={{ maxHeight: '92vh' }}>

            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#1D62F0] rounded-xl flex items-center justify-center">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-[#0B132B] text-sm">New Invoice</h2>
                  <p className="text-xs text-gray-400">Step {step} of 3 · {stepTitles[step - 1]}</p>
                </div>
              </div>
              <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
            </div>

            <div className="flex px-5 py-3 gap-2 shrink-0">
              {([1, 2, 3] as Step[]).map(s => (
                <div key={s} className={cn('h-1 flex-1 rounded-full transition-all', s <= step ? 'bg-[#1D62F0]' : 'bg-gray-200')} />
              ))}
            </div>

            <div className="flex-1 overflow-y-auto">
              {step === 1 && (
                <div className="p-5">
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input value={partySearch} onChange={e => setPartySearch(e.target.value)} placeholder="Search customers..."
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                  </div>

                  <button onClick={() => { setSelectedParty(null); setStep(2); }}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-gray-200 hover:border-[#1D62F0] text-gray-500 hover:text-[#1D62F0] mb-3 transition">
                    <User className="w-4 h-4" /> Skip - Walk-in Customer
                  </button>

                  <div className="space-y-2">
                    {filteredParties.map(party => (
                      <button key={party.id} onClick={() => { setSelectedParty(party); setStep(2); }}
                        className={cn('w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition',
                          selectedParty?.id === party.id ? 'border-[#1D62F0] bg-blue-50' : 'border-gray-100 hover:border-gray-200 bg-white')}>
                        <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-[#1D62F0] font-bold text-sm">
                          {party.name[0].toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800 text-sm">{party.name}</p>
                          <p className="text-xs text-gray-400">{party.phone || ''} {party.gstin ? `· ${party.gstin}` : ''}</p>
                        </div>
                        {selectedParty?.id === party.id && <Check className="w-4 h-4 text-[#1D62F0]" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="p-5">
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input value={itemSearch} onChange={e => setItemSearch(e.target.value)} placeholder="Search products..."
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                  </div>

                  {lineItems.length > 0 && (
                    <div className="bg-blue-50 rounded-xl p-3 mb-3 flex items-center justify-between">
                      <span className="text-sm text-blue-700 font-medium">{lineItems.length} item(s) selected</span>
                      <span className="text-sm font-bold text-[#1D62F0]">{formatCurrency(totals.total + roundOff)}</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    {filteredItems.map(item => {
                      const qty = getItemQty(item.id);
                      const isLow = item.stock_quantity <= item.low_stock_threshold;
                      return (
                        <div key={item.id} className={cn('bg-white rounded-xl border p-3.5 flex items-center gap-3', qty > 0 ? 'border-[#1D62F0]' : 'border-gray-100')}>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                            <p className="text-xs text-gray-400">{item.hsn_sac || 'No HSN'} · GST {item.gst_rate}%</p>
                            <p className="text-sm font-bold text-[#1D62F0] mt-0.5">{formatCurrency(Number(item.sale_price))}</p>
                            {isLow && <span className="text-xs text-red-500">Low stock: {item.stock_quantity}</span>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {qty > 0 ? (
                              <>
                                <button onClick={() => adjustQty(item, -1)} className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200">
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="w-8 text-center font-bold text-sm">{qty}</span>
                                <button onClick={() => adjustQty(item, 1)} className="w-8 h-8 bg-[#1D62F0] rounded-lg flex items-center justify-center hover:bg-blue-700 text-white">
                                  <Plus className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <button onClick={() => adjustQty(item, 1)} className="w-8 h-8 bg-[#1D62F0] rounded-lg flex items-center justify-center hover:bg-blue-700 text-white">
                                <Plus className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="p-5 space-y-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-500 mb-1">Customer</p>
                    <p className="font-semibold text-gray-800">{selectedParty?.name || 'Walk-in Customer'}</p>
                    {selectedParty?.phone && <p className="text-xs text-gray-400">{selectedParty.phone}</p>}
                    {isInterState() && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full mt-1 inline-block">Inter-state · IGST applies</span>}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Items</p>
                    {lineItems.map((li, idx) => {
                      const calc = calculateLineItem(li.quantity, li.unit_price, li.discount_percent, li.gst_rate);
                      return (
                        <div key={idx} className="bg-white rounded-xl border border-gray-100 p-3.5">
                          <div className="flex items-start justify-between mb-2">
                            <p className="font-semibold text-sm text-gray-800">{li.name}</p>
                            <p className="font-bold text-[#0B132B]">{formatCurrency(calc.totalAmount)}</p>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="text-xs text-gray-400">Qty</label>
                              <input type="number" value={li.quantity} min={1}
                                onChange={e => updateLineItem(idx, 'quantity', parseInt(e.target.value) || 1)}
                                className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm text-center focus:ring-1 focus:ring-[#1D62F0] focus:outline-none" />
                            </div>
                            <div>
                              <label className="text-xs text-gray-400">Rate (Rs)</label>
                              <input type="number" value={li.unit_price}
                                onChange={e => updateLineItem(idx, 'unit_price', parseFloat(e.target.value) || 0)}
                                className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm text-center focus:ring-1 focus:ring-[#1D62F0] focus:outline-none" />
                            </div>
                            <div>
                              <label className="text-xs text-gray-400">Disc %</label>
                              <input type="number" value={li.discount_percent} min={0} max={100}
                                onChange={e => updateLineItem(idx, 'discount_percent', parseFloat(e.target.value) || 0)}
                                className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm text-center focus:ring-1 focus:ring-[#1D62F0] focus:outline-none" />
                            </div>
                          </div>
                          <p className="text-xs text-gray-400 mt-1.5">
                            Taxable: {formatCurrency(calc.taxableAmount)} · {isInterState() ? 'IGST' : 'CGST+SGST'} ({li.gst_rate}%): {formatCurrency(calc.taxAmount)}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-[#0B132B] rounded-xl p-4 text-white space-y-2">
                    <div className="flex justify-between text-sm text-white/70"><span>Subtotal</span><span>{formatCurrency(totals.subtotal)}</span></div>
                    <div className="flex justify-between text-sm text-white/70"><span>{isInterState() ? 'IGST' : 'CGST + SGST'}</span><span>{formatCurrency(totals.tax)}</span></div>
                    <div className="flex justify-between text-sm text-white/70"><span>Round Off</span><span>{formatCurrency(roundOff)}</span></div>
                    <div className="flex justify-between font-bold text-lg border-t border-white/20 pt-2 mt-1"><span>Total</span><span>{formatCurrency(totals.total + roundOff)}</span></div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5">Payment Mode</label>
                      <select value={paymentMode} onChange={e => setPaymentMode(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#1D62F0] focus:outline-none bg-white">
                        {['CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE', 'CREDIT'].map(m => <option key={m}>{m}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5">Invoice Status</label>
                      <select value={status} onChange={e => setStatus(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#1D62F0] focus:outline-none bg-white">
                        {['DRAFT', 'OPEN', 'PAID', 'OVERDUE'].map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Notes (optional)</label>
                    <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Any additional notes..."
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#1D62F0] focus:outline-none resize-none" />
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 px-5 py-4 flex gap-3 shrink-0 bg-white">
              {step > 1 && (
                <button onClick={() => setStep(s => (s - 1) as Step)}
                  className="flex items-center gap-1.5 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              )}
              {step < 3 ? (
                <button onClick={() => setStep(s => (s + 1) as Step)}
                  disabled={step === 2 && lineItems.length === 0}
                  className="flex-1 bg-[#1D62F0] text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50">
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button onClick={handleSave} disabled={saving || lineItems.length === 0}
                  className="flex-1 bg-[#059669] text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                  Save Invoice
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
