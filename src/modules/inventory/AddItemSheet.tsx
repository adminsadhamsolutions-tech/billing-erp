import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package } from 'lucide-react';
import { GST_RATES } from '@/lib/utils';
import type { Item } from '@/types/database.types';

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (item: Partial<Item>) => Promise<void>;
  editItem?: Item | null;
};

const defaultForm = {
  name: '', sku: '', hsn_sac: '', sale_price: 0, purchase_price: 0,
  stock_quantity: 0, low_stock_threshold: 5, gst_rate: 18, unit: 'PCS',
};

export default function AddItemSheet({ open, onClose, onSave, editItem }: Props) {
  const [form, setForm] = useState({ ...defaultForm });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editItem) {
      setForm({
        name: editItem.name, sku: editItem.sku || '', hsn_sac: editItem.hsn_sac || '',
        sale_price: Number(editItem.sale_price), purchase_price: Number(editItem.purchase_price),
        stock_quantity: editItem.stock_quantity, low_stock_threshold: editItem.low_stock_threshold,
        gst_rate: Number(editItem.gst_rate), unit: editItem.unit || 'PCS',
      });
    } else {
      setForm({ ...defaultForm });
    }
  }, [editItem, open]);

  const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form as any);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 bg-black/40 z-50" />
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[90vh] overflow-y-auto lg:max-w-lg lg:left-auto lg:top-1/2 lg:-translate-y-1/2 lg:right-8 lg:rounded-2xl lg:bottom-auto lg:max-h-[85vh]">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between rounded-t-3xl z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-[#059669] rounded-xl flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <h2 className="font-bold text-[#0B132B]">{editItem ? 'Edit Item' : 'Add New Item'}</h2>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-500" /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Item Name *</label>
                  <input type="text" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Hikvision CCTV Camera" required
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">SKU Code</label>
                  <input type="text" value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="HIK-DS-2CD"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">HSN/SAC Code</label>
                  <input type="text" value={form.hsn_sac} onChange={e => set('hsn_sac', e.target.value)} placeholder="85258000"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Sale Price (Rs) *</label>
                  <input type="number" value={form.sale_price} onChange={e => set('sale_price', parseFloat(e.target.value) || 0)} placeholder="0.00" required
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Purchase Price (Rs)</label>
                  <input type="number" value={form.purchase_price} onChange={e => set('purchase_price', parseFloat(e.target.value) || 0)} placeholder="0.00"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Stock Quantity</label>
                  <input type="number" value={form.stock_quantity} onChange={e => set('stock_quantity', parseInt(e.target.value) || 0)} placeholder="0"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Low Stock Alert</label>
                  <input type="number" value={form.low_stock_threshold} onChange={e => set('low_stock_threshold', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">GST Rate</label>
                  <select value={form.gst_rate} onChange={e => set('gst_rate', parseFloat(e.target.value))}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] bg-white">
                    {GST_RATES.map(r => <option key={r} value={r}>{r}% GST</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Unit</label>
                  <select value={form.unit} onChange={e => set('unit', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] bg-white">
                    {['PCS', 'NOS', 'BOX', 'SET', 'MTR', 'KG', 'LTR'].map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={saving || !form.name}
                  className="flex-1 py-3 bg-[#059669] text-white rounded-xl text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
                  {editItem ? 'Update Item' : 'Add Item'}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
