import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Users, X, Edit2, Trash2, Phone, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/common/Toast';
import { INDIAN_STATES, cn } from '@/lib/utils';
import type { Party } from '@/types/database.types';

export default function PartiesView() {
  const { toast } = useToast();
  const [parties, setParties] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editParty, setEditParty] = useState<Party | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', gstin: '', phone: '', email: '', address: '', state_code: '', party_type: 'customer' });

  const fetchParties = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('parties').select('*').order('name');
    setParties((data as any[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchParties(); }, [fetchParties]);

  const openAdd = () => {
    setEditParty(null);
    setForm({ name: '', gstin: '', phone: '', email: '', address: '', state_code: '', party_type: 'customer' });
    setSheetOpen(true);
  };

  const openEdit = (p: Party) => {
    setEditParty(p);
    setForm({ name: p.name, gstin: p.gstin || '', phone: p.phone || '', email: p.email || '', address: p.address || '', state_code: p.state_code || '', party_type: p.party_type });
    setSheetOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editParty) {
        const { error } = await supabase.from('parties').update(form).eq('id', editParty.id);
        if (error) throw error;
        toast('Party updated!');
      } else {
        const { error } = await supabase.from('parties').insert(form as any);
        if (error) throw error;
        toast('Party added!');
      }
      setSheetOpen(false);
      await fetchParties();
    } catch {
      toast('Failed to save party', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from('parties').delete().eq('id', id);
    toast('Party deleted');
    setDeleteConfirm(null);
    await fetchParties();
  };

  const filtered = parties.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || (p.phone || '').includes(search));

  return (
    <div className="p-4 lg:p-6 pb-24 lg:pb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-[#0B132B]">Parties</h2>
          <p className="text-sm text-gray-500">{parties.length} customers & suppliers</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={openAdd}
          className="bg-[#1D62F0] text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md">
          <Plus className="w-4 h-4" /> Add Party
        </motion.button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or phone..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] bg-white" />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-4 border-[#1D62F0] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-14 h-14 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No parties found</p>
          <button onClick={openAdd} className="mt-4 bg-[#1D62F0] text-white px-5 py-2.5 rounded-xl text-sm font-semibold">Add First Party</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-[#1D62F0] font-bold text-sm">{p.name[0].toUpperCase()}</div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{p.name}</p>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', p.party_type === 'customer' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600')}>{p.party_type}</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(p)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setDeleteConfirm(p.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              {p.phone && <p className="text-xs text-gray-400 flex items-center gap-1"><Phone className="w-3 h-3" /> {p.phone}</p>}
              {p.gstin && <p className="text-xs text-gray-400 mt-0.5">GSTIN: {p.gstin}</p>}
              {p.state_code && <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" /> {INDIAN_STATES.find(s => s.code === p.state_code)?.name || p.state_code}</p>}
            </motion.div>
          ))}
        </div>
      )}

      {/* Add/Edit Sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheetOpen(false)} className="fixed inset-0 bg-black/40 z-50" />
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[90vh] overflow-y-auto lg:max-w-lg lg:left-auto lg:top-1/2 lg:-translate-y-1/2 lg:right-8 lg:rounded-2xl lg:bottom-auto">
              <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between rounded-t-3xl z-10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-[#1D62F0] rounded-xl flex items-center justify-center"><Users className="w-4 h-4 text-white" /></div>
                  <h2 className="font-bold text-[#0B132B]">{editParty ? 'Edit Party' : 'Add New Party'}</h2>
                </div>
                <button onClick={() => setSheetOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-500" /></button>
              </div>
              <form onSubmit={handleSave} className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Name *</label>
                    <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Customer or supplier name"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">GSTIN</label>
                    <input type="text" value={form.gstin} onChange={e => setForm(f => ({ ...f, gstin: e.target.value }))} placeholder="22AAAAA0000A1Z5"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Phone</label>
                    <input type="text" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 9876543210"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Party Type</label>
                    <select value={form.party_type} onChange={e => setForm(f => ({ ...f, party_type: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] bg-white">
                      <option value="customer">Customer</option>
                      <option value="supplier">Supplier</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">State</label>
                    <select value={form.state_code} onChange={e => setForm(f => ({ ...f, state_code: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] bg-white">
                      <option value="">Select State</option>
                      {INDIAN_STATES.map(s => <option key={s.code} value={s.code}>{s.code} - {s.name}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Address</label>
                    <textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} rows={2} placeholder="Full address"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] resize-none" />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setSheetOpen(false)} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
                  <button type="submit" className="flex-1 py-3 bg-[#1D62F0] text-white rounded-xl text-sm font-semibold">{editParty ? 'Update' : 'Add Party'}</button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-2">Delete Party?</h3>
            <p className="text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
