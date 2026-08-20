import React from 'react';
import { motion } from 'framer-motion';
import { Download, FileBarChart, TrendingUp, Package, Users, Receipt, IndianRupee } from 'lucide-react';
import { useReportsInteractor } from './useReportsInteractor';
import { formatCurrency, cn } from '@/lib/utils';

const periods: { key: string; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'quarter', label: 'Quarter' },
  { key: 'year', label: 'Financial Year' },
];

export default function ReportsView() {
  const r = useReportsInteractor();

  if (r.loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-[#1D62F0] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0B132B]">Reports & GST</h2>
          <p className="text-sm text-gray-500">GSTR-1 summary and business analytics</p>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {periods.map(p => (
          <button key={p.key} onClick={() => r.setPeriod(p.key as any)}
            className={cn('px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition',
              r.period === p.key ? 'bg-[#1D62F0] text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50')}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><IndianRupee className="w-4 h-4 text-[#1D62F0]" /><span className="text-xs text-gray-500 font-medium">Total Sales</span></div>
          <p className="text-xl font-bold text-[#0B132B]">{formatCurrency(r.totalSales)}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><Receipt className="w-4 h-4 text-[#059669]" /><span className="text-xs text-gray-500 font-medium">Total Tax</span></div>
          <p className="text-xl font-bold text-[#0B132B]">{formatCurrency(r.totalTax)}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><FileBarChart className="w-4 h-4 text-[#D97706]" /><span className="text-xs text-gray-500 font-medium">Invoices</span></div>
          <p className="text-xl font-bold text-[#0B132B]">{r.invoiceCount}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><TrendingUp className="w-4 h-4 text-[#DC2626]" /><span className="text-xs text-gray-500 font-medium">Taxable Value</span></div>
          <p className="text-xl font-bold text-[#0B132B]">{formatCurrency(r.taxableValue)}</p>
        </div>
      </div>

      {/* GSTR-1 Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-[#0B132B] text-sm">GSTR-1 Summary</h3>
          <button onClick={() => r.exportCSV([
            { category: 'B2B', invoices: r.b2bCount, taxable_value: r.b2bSales.toFixed(2) },
            { category: 'B2C', invoices: r.b2cCount, taxable_value: r.b2cSales.toFixed(2) },
          ], 'gstr1_summary.csv')}
            className="flex items-center gap-1.5 text-xs text-[#1D62F0] font-medium hover:underline">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-50">
          <div className="p-5">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">B2B Sales</p>
            <p className="text-2xl font-bold text-[#0B132B]">{formatCurrency(r.b2bSales)}</p>
            <p className="text-sm text-gray-400 mt-1">{r.b2bCount} invoices (GSTIN registered)</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">B2C Sales</p>
            <p className="text-2xl font-bold text-[#0B132B]">{formatCurrency(r.b2cSales)}</p>
            <p className="text-sm text-gray-400 mt-1">{r.b2cCount} invoices (unregistered)</p>
          </div>
        </div>
      </div>

      {/* HSN Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-[#0B132B] text-sm">HSN/SAC Summary</h3>
          <button onClick={() => r.exportCSV(r.hsnSummary.map(h => ({ hsn: h.hsn, quantity: h.qty, taxable_amount: h.taxable.toFixed(2), tax_amount: h.tax.toFixed(2), gst_rate: h.rate })), 'hsn_summary.csv')}
            className="flex items-center gap-1.5 text-xs text-[#1D62F0] font-medium hover:underline">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
        {r.hsnSummary.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-8">No HSN data for this period</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>{['HSN/SAC', 'Qty', 'Taxable', 'Tax', 'GST Rate'].map(h => <th key={h} className="text-left px-5 py-2.5 text-xs font-semibold text-gray-500">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {r.hsnSummary.map((h, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-gray-800">{h.hsn}</td>
                    <td className="px-5 py-3 text-gray-500">{h.qty}</td>
                    <td className="px-5 py-3 text-gray-700">{formatCurrency(h.taxable)}</td>
                    <td className="px-5 py-3 text-gray-700">{formatCurrency(h.tax)}</td>
                    <td className="px-5 py-3"><span className="bg-blue-50 text-[#1D62F0] px-2 py-0.5 rounded-full text-xs font-medium">{h.rate}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Party Ledger */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-[#0B132B] text-sm">Party Ledger Statement</h3>
          <button onClick={() => r.exportCSV(r.partyLedger, 'party_ledger.csv')}
            className="flex items-center gap-1.5 text-xs text-[#1D62F0] font-medium hover:underline">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
        {r.partyLedger.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-8">No party transactions for this period</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {r.partyLedger.map((p, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center"><Users className="w-4 h-4 text-[#1D62F0]" /></div>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-gray-800">{p.name}</p>
                  <p className="text-xs text-gray-400">{p.count} invoice(s)</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-[#0B132B]">{formatCurrency(p.total)}</p>
                  <p className="text-xs text-emerald-600">Paid: {formatCurrency(p.paid)}</p>
                </div>
                {p.due > 0 && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">Due: {formatCurrency(p.due)}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stock Report */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-[#0B132B] text-sm">Stock Health</h3>
        </div>
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-50">
          <div className="p-5">
            <div className="flex items-center gap-2 mb-2"><Package className="w-4 h-4 text-[#059669]" /><span className="text-xs text-gray-500 font-medium">Total Stock Value</span></div>
            <p className="text-2xl font-bold text-[#0B132B]">{formatCurrency(r.stockValue)}</p>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2 mb-2"><Package className="w-4 h-4 text-[#DC2626]" /><span className="text-xs text-gray-500 font-medium">Low Stock Alerts</span></div>
            <p className="text-2xl font-bold text-[#0B132B]">{r.lowStock.length} item(s)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
