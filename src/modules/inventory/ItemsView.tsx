import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Package, AlertTriangle, Edit2, Trash2 } from 'lucide-react';
import { useInventoryInteractor } from './useInventoryInteractor';
import AddItemSheet from './AddItemSheet';
import { formatCurrency, cn } from '@/lib/utils';
import type { Item } from '@/types/database.types';

export default function ItemsView() {
  const { items, loading, search, setSearch, addItem, updateItem, deleteItem } = useInventoryInteractor();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleSave = async (data: Partial<Item>) => {
    if (editItem) {
      await updateItem(editItem.id, data);
    } else {
      await addItem(data);
    }
    setEditItem(null);
  };

  const handleEdit = (item: Item) => {
    setEditItem(item);
    setSheetOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteItem(id);
    setDeleteConfirm(null);
  };

  const totalValue = items.reduce((s, i) => s + i.stock_quantity * Number(i.purchase_price), 0);
  const lowStock = items.filter(i => i.stock_quantity <= i.low_stock_threshold);

  return (
    <div className="p-4 lg:p-6 pb-24 lg:pb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-[#0B132B]">Inventory</h2>
          <p className="text-sm text-gray-500">Stock Value: {formatCurrency(totalValue)}</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setEditItem(null); setSheetOpen(true); }}
          className="bg-[#059669] text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md">
          <Plus className="w-4 h-4" /> Add Item
        </motion.button>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800 font-medium">{lowStock.length} item(s) running low on stock</p>
        </div>
      )}

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, SKU, or HSN code..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] bg-white" />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-4 border-[#059669] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-14 h-14 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No items found</p>
          <p className="text-sm text-gray-400 mt-1">Add your first product to get started</p>
          <button onClick={() => setSheetOpen(true)} className="mt-4 bg-[#059669] text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
            Add First Item
          </button>
        </div>
      ) : (
        <>
          <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[#0B132B] text-white">
                <tr>
                  {['Item', 'SKU / HSN', 'Sale Price', 'Stock', 'GST', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map((item, i) => {
                  const isLow = item.stock_quantity <= item.low_stock_threshold;
                  return (
                    <motion.tr key={item.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                      className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                            <Package className="w-4 h-4 text-[#1D62F0]" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{item.name}</p>
                            <p className="text-xs text-gray-400">{item.unit}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        <div>{item.sku || '—'}</div>
                        <div className="text-gray-400">{item.hsn_sac || '—'}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#0B132B]">{formatCurrency(Number(item.sale_price))}</td>
                      <td className="px-4 py-3">
                        <span className={cn('px-2.5 py-1 rounded-full text-xs font-semibold', isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700')}>
                          {isLow && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                          {item.stock_quantity} {item.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{item.gst_rate}%</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleEdit(item)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteConfirm(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {items.map(item => {
              const isLow = item.stock_quantity <= item.low_stock_threshold;
              return (
                <div key={item.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-800">{item.name}</p>
                      <p className="text-xs text-gray-400">{item.sku} · HSN: {item.hsn_sac || '—'}</p>
                    </div>
                    <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold', isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700')}>
                      {item.stock_quantity} {item.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">{formatCurrency(Number(item.sale_price))}</p>
                      <p className="text-xs text-gray-400">GST: {item.gst_rate}%</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(item)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteConfirm(item.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <AddItemSheet open={sheetOpen} onClose={() => { setSheetOpen(false); setEditItem(null); }} onSave={handleSave} editItem={editItem} />

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-2">Delete Item?</h3>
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
