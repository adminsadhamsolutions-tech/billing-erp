import React from 'react';
import { motion } from 'framer-motion';
import { IndianRupee, FileText, AlertTriangle, TrendingUp, Plus, Package, BarChart2 } from 'lucide-react';
import { useDashboardInteractor } from './useDashboardInteractor';
import StatCard from '@/components/common/StatCard';
import { formatCurrency, formatDate, cn } from '@/lib/utils';

type Props = { onNavigate: (tab: string) => void };

const statusColors: Record<string, string> = {
  PAID: 'bg-emerald-100 text-emerald-700',
  OPEN: 'bg-blue-100 text-blue-700',
  OVERDUE: 'bg-red-100 text-red-700',
  DRAFT: 'bg-gray-100 text-gray-600',
};

export default function DashboardView({ onNavigate }: Props) {
  const { stats, loading } = useDashboardInteractor();

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-[#1D62F0] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const maxSales = Math.max(...(stats?.monthlySales.map(m => m.amount) || [1]), 1);

  return (
    <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0B132B]">Business Overview</h2>
          <p className="text-sm text-gray-500">Here's how your business is doing</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }}
          onClick={() => onNavigate('billing')}
          className="bg-[#1D62F0] text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md">
          <Plus className="w-4 h-4" /> New Invoice
        </motion.button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="This Month Sales" value={formatCurrency(stats?.totalSalesMonth || 0)} icon={<IndianRupee className="w-5 h-5" />} color="blue" />
        <StatCard title="Outstanding Dues" value={formatCurrency(stats?.outstandingDues || 0)} icon={<AlertTriangle className="w-5 h-5" />} color="amber" />
        <StatCard title="Total Invoices" value={String(stats?.totalInvoices || 0)} subtitle={`${stats?.paidInvoices || 0} paid, ${stats?.overdueInvoices || 0} overdue`} icon={<FileText className="w-5 h-5" />} color="slate" />
        <StatCard title="Low Stock Items" value={String(stats?.lowStockItems || 0)} icon={<Package className="w-5 h-5" />} color={stats?.lowStockItems ? 'red' : 'green'} />
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-[#1D62F0]" />
            <h3 className="font-semibold text-[#0B132B] text-sm">Sales - Last 6 Months</h3>
          </div>
          <div className="flex items-end gap-2 h-32">
            {stats?.monthlySales.map((m, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full relative flex items-end justify-center" style={{ height: '100px' }}>
                  <motion.div
                    initial={{ height: 0 }} animate={{ height: `${(m.amount / maxSales) * 100}%` }}
                    transition={{ delay: i * 0.1, duration: 0.6, ease: 'easeOut' }}
                    className="w-full bg-[#1D62F0] rounded-t-lg min-h-[4px]"
                  />
                </div>
                <span className="text-xs text-gray-400 font-medium">{m.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-[#0B132B] text-sm mb-3">Quick Actions</h3>
          <div className="space-y-2.5">
            {[
              { label: 'Create New Invoice', icon: <FileText className="w-4 h-4" />, tab: 'billing', color: 'bg-[#1D62F0]' },
              { label: 'Add Inventory Item', icon: <Package className="w-4 h-4" />, tab: 'inventory', color: 'bg-[#059669]' },
              { label: 'View Reports', icon: <BarChart2 className="w-4 h-4" />, tab: 'reports', color: 'bg-[#D97706]' },
            ].map(a => (
              <motion.button key={a.tab} whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate(a.tab)}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition text-left">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-white', a.color)}>{a.icon}</div>
                <span className="text-sm font-medium text-gray-700">{a.label}</span>
              </motion.button>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">Annual Sales</p>
            <p className="text-lg font-bold text-[#0B132B]">{formatCurrency(stats?.totalSalesYear || 0)}</p>
            <p className="text-xs text-gray-400">Stock Value: {formatCurrency(stats?.totalStockValue || 0)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-[#0B132B] text-sm">Recent Invoices</h3>
          <button onClick={() => onNavigate('billing')} className="text-xs text-[#1D62F0] font-medium hover:underline">View All</button>
        </div>
        {(stats?.recentTransactions || []).length === 0 ? (
          <div className="text-center py-10">
            <FileText className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No invoices yet. Create your first one!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {stats?.recentTransactions.map(t => (
              <div key={t.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4 text-[#1D62F0]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{(t as any).parties?.name || 'Walk-in Customer'}</p>
                  <p className="text-xs text-gray-400">{t.invoice_number} · {formatDate(t.transaction_date)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#0B132B]">{formatCurrency(Number(t.total_amount))}</p>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusColors[t.status])}>{t.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
