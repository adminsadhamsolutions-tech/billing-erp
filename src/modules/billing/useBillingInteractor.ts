import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { TransactionWithParty, InvoiceLineItem } from '@/types/database.types';
import { calculateLineItem } from '@/lib/utils';
import { useToast } from '@/components/common/Toast';

export function useBillingInteractor() {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<TransactionWithParty[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('transactions')
      .select('*, parties(*), transaction_items(*)')
      .order('created_at', { ascending: false });
    if (!error) setTransactions((data as any[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const createInvoice = async (params: {
    partyId: string | null;
    lineItems: InvoiceLineItem[];
    paymentMode: string;
    status: string;
    notes: string;
    isInterState: boolean;
    profileStateCode: string;
  }) => {
    const { count } = await supabase.from('transactions').select('*', { count: 'exact', head: true });
    const invoiceNum = `INV-${new Date().getFullYear()}-${String((count || 0) + 1).padStart(3, '0')}`;

    let subtotal = 0, taxAmount = 0, discountAmount = 0;
    const itemsToInsert: any[] = [];

    for (const li of params.lineItems) {
      const calc = calculateLineItem(li.quantity, li.unit_price, li.discount_percent, li.gst_rate);
      subtotal += calc.taxableAmount;
      taxAmount += calc.taxAmount;
      discountAmount += calc.discountAmount;
      itemsToInsert.push({
        item_id: li.item_id,
        name: li.name,
        sku: li.sku,
        hsn_sac: li.hsn_sac,
        quantity: li.quantity,
        unit_price: li.unit_price,
        discount_percent: li.discount_percent,
        gst_rate: li.gst_rate,
        taxable_amount: calc.taxableAmount,
        tax_amount: calc.taxAmount,
        total_amount: calc.totalAmount,
      });
    }

    const rawTotal = subtotal + taxAmount;
    const roundOff = Math.round(rawTotal) - rawTotal;
    const totalAmount = rawTotal + roundOff;

    const { data: txData, error: txError } = await supabase.from('transactions').insert({
      party_id: params.partyId || null,
      invoice_number: invoiceNum,
      status: params.status as any,
      transaction_date: new Date().toISOString().split('T')[0],
      subtotal,
      discount_amount: discountAmount,
      tax_amount: taxAmount,
      round_off: roundOff,
      total_amount: totalAmount,
      payment_mode: params.paymentMode as any,
      is_inter_state: params.isInterState,
      notes: params.notes,
    }).select().single();

    if (txError) throw txError;

    const lineItemsWithTxId = itemsToInsert.map(item => ({ ...item, transaction_id: (txData as any).id }));
    const { error: liError } = await supabase.from('transaction_items').insert(lineItemsWithTxId);
    if (liError) throw liError;

    for (const li of params.lineItems) {
      if (li.item_id && params.status !== 'DRAFT') {
        const { data: itemData } = await supabase.from('items').select('stock_quantity').eq('id', li.item_id!).single();
        if (itemData) {
          await supabase.from('items').update({ stock_quantity: Math.max(0, (itemData as any).stock_quantity - li.quantity) }).eq('id', li.item_id!);
        }
      }
    }

    toast(`Invoice ${invoiceNum} created!`);
    await fetchTransactions();
    return txData;
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('transactions').update({ status: status as any }).eq('id', id);
    toast('Invoice status updated');
    await fetchTransactions();
  };

  const deleteTransaction = async (id: string) => {
    await supabase.from('transactions').delete().eq('id', id);
    toast('Invoice deleted');
    await fetchTransactions();
  };

  return { transactions, loading, createInvoice, updateStatus, deleteTransaction, refetch: fetchTransactions };
}
