import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { Transaction } from '@/types/database.types';

export type DashboardStats = {
  totalSalesMonth: number;
  totalSalesYear: number;
  outstandingDues: number;
  totalInvoices: number;
  paidInvoices: number;
  overdueInvoices: number;
  lowStockItems: number;
  totalStockValue: number;
  recentTransactions: (Transaction & { parties: { name: string } | null })[];
  monthlySales: { month: string; amount: number }[];
};

export function useDashboardInteractor() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const startOfYear = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];

      const [txRes, itemRes] = await Promise.all([
        supabase.from('transactions').select('*, parties(name)').order('created_at', { ascending: false }),
        supabase.from('items').select('*'),
      ]);

      const transactions = (txRes.data as any[]) || [];
      const items = (itemRes.data as any[]) || [];

      const totalSalesMonth = transactions
        .filter(t => t.transaction_date >= startOfMonth && t.status !== 'DRAFT')
        .reduce((sum, t) => sum + Number(t.total_amount), 0);

      const totalSalesYear = transactions
        .filter(t => t.transaction_date >= startOfYear && t.status !== 'DRAFT')
        .reduce((sum, t) => sum + Number(t.total_amount), 0);

      const outstandingDues = transactions
        .filter(t => t.status === 'OPEN' || t.status === 'OVERDUE')
        .reduce((sum, t) => sum + Number(t.total_amount), 0);

      const paidInvoices = transactions.filter(t => t.status === 'PAID').length;
      const overdueInvoices = transactions.filter(t => t.status === 'OVERDUE').length;
      const lowStockItems = items.filter(i => i.stock_quantity <= i.low_stock_threshold).length;
      const totalStockValue = items.reduce((sum, i) => sum + i.stock_quantity * Number(i.purchase_price), 0);

      const monthlySales: { month: string; amount: number }[] = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStart = d.toISOString().split('T')[0];
        const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0];
        const amount = transactions
          .filter(t => t.transaction_date >= monthStart && t.transaction_date <= monthEnd && t.status !== 'DRAFT')
          .reduce((sum, t) => sum + Number(t.total_amount), 0);
        monthlySales.push({ month: d.toLocaleString('en-IN', { month: 'short' }), amount });
      }

      setStats({
        totalSalesMonth, totalSalesYear, outstandingDues,
        totalInvoices: transactions.length, paidInvoices, overdueInvoices,
        lowStockItems, totalStockValue,
        recentTransactions: transactions.slice(0, 5) as any,
        monthlySales,
      });
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);
  return { stats, loading, refetch: fetchStats };
}
