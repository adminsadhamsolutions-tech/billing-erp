import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { TransactionWithParty, Item } from '@/types/database.types';

export type ReportPeriod = 'today' | 'week' | 'month' | 'quarter' | 'year';

export function useReportsInteractor() {
  const [transactions, setTransactions] = useState<TransactionWithParty[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<ReportPeriod>('month');

  const getStartDate = (p: ReportPeriod): string => {
    const now = new Date();
    switch (p) {
      case 'today': return now.toISOString().split('T')[0];
      case 'week': {
        const d = new Date(now);
        d.setDate(d.getDate() - 7);
        return d.toISOString().split('T')[0];
      }
      case 'month': {
        return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      }
      case 'quarter': {
        const q = Math.floor(now.getMonth() / 3);
        return new Date(now.getFullYear(), q * 3, 1).toISOString().split('T')[0];
      }
      case 'year': {
        return new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
      }
    }
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [txRes, itemRes] = await Promise.all([
      supabase.from('transactions').select('*, parties(*), transaction_items(*)').order('transaction_date', { ascending: false }),
      supabase.from('items').select('*'),
    ]);
    setTransactions((txRes.data as any[]) || []);
    setItems((itemRes.data as any[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const startDate = getStartDate(period);
  const periodTx = transactions.filter(t => t.transaction_date >= startDate && t.status !== 'DRAFT');

  // GSTR-1 B2B vs B2C
  const b2b = periodTx.filter(t => t.parties?.gstin);
  const b2c = periodTx.filter(t => !t.parties?.gstin);

  const totalSales = periodTx.reduce((s, t) => s + Number(t.total_amount), 0);
  const totalTax = periodTx.reduce((s, t) => s + Number(t.tax_amount), 0);
  const taxableValue = periodTx.reduce((s, t) => s + Number(t.subtotal), 0);

  // HSN summary
  const hsnMap = new Map<string, { hsn: string; taxable: number; tax: number; qty: number; rate: number }>();
  periodTx.forEach(tx => {
    (tx.transaction_items || []).forEach((item: any) => {
      const key = item.hsn_sac || 'OTHER';
      const existing = hsnMap.get(key) || { hsn: key, taxable: 0, tax: 0, qty: 0, rate: Number(item.gst_rate) };
      existing.taxable += Number(item.taxable_amount);
      existing.tax += Number(item.tax_amount);
      existing.qty += Number(item.quantity);
      hsnMap.set(key, existing);
    });
  });
  const hsnSummary = Array.from(hsnMap.values()).sort((a, b) => b.taxable - a.taxable);

  // Stock movement
  const stockValue = items.reduce((s, i) => s + i.stock_quantity * Number(i.purchase_price), 0);
  const lowStock = items.filter(i => i.stock_quantity <= i.low_stock_threshold);

  // Party ledger
  const partyMap = new Map<string, { name: string; count: number; total: number; paid: number; due: number }>();
  periodTx.forEach(tx => {
    const name = tx.parties?.name || 'Walk-in Customer';
    const existing = partyMap.get(name) || { name, count: 0, total: 0, paid: 0, due: 0 };
    existing.count += 1;
    existing.total += Number(tx.total_amount);
    if (tx.status === 'PAID') existing.paid += Number(tx.total_amount);
    else existing.due += Number(tx.total_amount);
    partyMap.set(name, existing);
  });
  const partyLedger = Array.from(partyMap.values()).sort((a, b) => b.total - a.total);

  const exportCSV = (data: any[], filename: string) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(','), ...data.map(row => headers.map(h => `"${row[h] ?? ''}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return {
    loading, period, setPeriod,
    totalSales, totalTax, taxableValue,
    b2bCount: b2b.length, b2cCount: b2c.length,
    b2bSales: b2b.reduce((s, t) => s + Number(t.total_amount), 0),
    b2cSales: b2c.reduce((s, t) => s + Number(t.total_amount), 0),
    hsnSummary, stockValue, lowStock, partyLedger,
    invoiceCount: periodTx.length,
    exportCSV,
  };
}
