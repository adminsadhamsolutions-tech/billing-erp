import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, FileText, Download, MoreVertical, CheckCircle, Clock, AlertCircle, Edit3 } from 'lucide-react';
import { useBillingInteractor } from './useBillingInteractor';
import InvoiceSheetView from './InvoiceSheetView';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { generateInvoicePDF } from '@/lib/pdfGenerator';
import { exportToTallyXML } from '@/lib/tallyExporter';
import { supabase } from '@/lib/supabase';
import type { Profile, TransactionWithParty } from '@/types/database.types';

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  PAID: { color: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle className="w-3 h-3" /> },
  OPEN: { color: 'bg-blue-100 text-blue-700', icon: <Clock className="w-3 h-3" /> },
  OVERDUE: { color: 'bg-red-100 text-red-700', icon: <AlertCircle className="w-3 h-3" /> },
  DRAFT: { color: 'bg-gray-100 text-gray-600', icon: <Edit3 className="w-3 h-3" /> },
};

export default function InvoiceListView() {
  const { transactions, loading, createInvoice, updateStatus, deleteTransaction } = useBillingInteractor();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('profiles').select('*').maybeSingle().then(({ data }) => setProfile(data as any));
  }, []);

  const filtered = transactions.filter(t => {
    const matchSearch = t.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
      (t.parties?.name || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDownloadPDF = async (tx: TransactionWithParty) => {
    if (!profile) return;
    await generateInvoicePDF(tx, profile);
    setMenuOpen(null);
  };

  const handleTallyExport = (tx: TransactionWithParty) => {
    exportToTallyXML(tx, profile?.business_name || 'My Business');
    setMenuOpen(null);
  };

  return (
    <div className="p-4 lg:p-6 pb-24 lg:pb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-[#0B132B]">Invoices</h2>
          <p className="text-sm text-gray-500">{transactions.length} total invoices</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => setSheetOpen(true)}
          className="bg-[#1D62F0] text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md">
          <Plus className="w-4 h-4" /> New Invoice
        </motion.button>
      </div>

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invoices..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] bg-white" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] bg-white">
          {['ALL', 'DRAFT', 'OPEN', 'PAID', 'OVERDUE'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-4 border-[#1D62F0] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-14 h-14 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No invoices found</p>
          <button onClick={() => setSheetOpen(true)} className="mt-4 bg-[#1D62F0] text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
            Create First Invoice
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((tx, i) => {
            const sc = statusConfig[tx.status];
            return (
              <motion.div key={tx.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-[#1D62F0]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-bold text-sm text-[#0B132B]">{tx.invoice_number}</p>
                    <span className={cn('flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium', sc.color)}>
                      {sc.icon}{tx.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 truncate">{tx.parties?.name || 'Walk-in Customer'}</p>
                  <p className="text-xs text-gray-400">{formatDate(tx.transaction_date)} · {tx.payment_mode}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-[#0B132B]">{formatCurrency(Number(tx.total_amount))}</p>
                  <div className="relative">
                    <button onClick={() => setMenuOpen(menuOpen === tx.id ? null : tx.id)}
                      className="mt-1 p-1 rounded-lg hover:bg-gray-100 transition">
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                    {menuOpen === tx.id && (
                      <div className="absolute right-0 top-8 bg-white rounded-xl shadow-xl border border-gray-100 z-20 w-44 py-1">
                        <button onClick={() => handleDownloadPDF(tx)} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2">
                          <Download className="w-4 h-4 text-gray-500" /> Download PDF
                        </button>
                        <button onClick={() => handleTallyExport(tx)} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-500" /> Export to Tally
                        </button>
                        {tx.status !== 'PAID' && (
                          <button onClick={() => { updateStatus(tx.id, 'PAID'); setMenuOpen(null); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-emerald-600">
                            <CheckCircle className="w-4 h-4" /> Mark as Paid
                          </button>
                        )}
                        <button onClick={() => { deleteTransaction(tx.id); setMenuOpen(null); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-red-500">
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <InvoiceSheetView open={sheetOpen} onClose={() => setSheetOpen(false)} onSave={createInvoice} profile={profile} />
    </div>
  );
}
