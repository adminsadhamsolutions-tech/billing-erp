export type Profile = {
  id: string;
  user_id: string;
  business_name: string;
  owner_name: string | null;
  gstin: string | null;
  phone: string | null;
  address: string | null;
  state_code: string | null;
  bank_name: string | null;
  account_number: string | null;
  ifsc_code: string | null;
  upi_id: string | null;
  signature_url: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Party = {
  id: string;
  user_id: string;
  name: string;
  gstin: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  state_code: string | null;
  party_type: 'customer' | 'supplier';
  created_at: string;
  updated_at: string;
};

export type Item = {
  id: string;
  user_id: string;
  name: string;
  sku: string | null;
  hsn_sac: string | null;
  sale_price: number;
  purchase_price: number;
  stock_quantity: number;
  low_stock_threshold: number;
  gst_rate: number;
  unit: string;
  created_at: string;
  updated_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  party_id: string | null;
  invoice_number: string;
  status: 'DRAFT' | 'OPEN' | 'PAID' | 'OVERDUE';
  transaction_date: string;
  due_date: string | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  round_off: number;
  total_amount: number;
  payment_mode: 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'CHEQUE' | 'CREDIT';
  is_inter_state: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type TransactionItem = {
  id: string;
  transaction_id: string;
  item_id: string | null;
  name: string;
  sku: string | null;
  hsn_sac: string | null;
  quantity: number;
  unit_price: number;
  discount_percent: number;
  gst_rate: number;
  taxable_amount: number;
  tax_amount: number;
  total_amount: number;
  created_at: string;
};

export type TransactionWithParty = Transaction & {
  parties: Party | null;
  transaction_items: TransactionItem[];
};

export type InvoiceLineItem = {
  item_id: string | null;
  name: string;
  sku: string;
  hsn_sac: string;
  quantity: number;
  unit_price: number;
  discount_percent: number;
  gst_rate: number;
};

export type TaxBreakdown = {
  hsn_sac: string;
  taxable_amount: number;
  gst_rate: number;
  cgst: number;
  sgst: number;
  igst: number;
};

export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Omit<Profile, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Omit<Profile, 'id' | 'user_id'>>; };
      parties: { Row: Party; Insert: Omit<Party, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Omit<Party, 'id' | 'user_id'>>; };
      items: { Row: Item; Insert: Omit<Item, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Omit<Item, 'id' | 'user_id'>>; };
      transactions: { Row: Transaction; Insert: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Omit<Transaction, 'id' | 'user_id'>>; };
      transaction_items: { Row: TransactionItem; Insert: Omit<TransactionItem, 'id' | 'created_at'>; Update: Partial<Omit<TransactionItem, 'id'>>; };
    };
  };
};
