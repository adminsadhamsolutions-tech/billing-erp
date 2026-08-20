import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Mock implementation of Supabase client using LocalStorage for offline testing
class MockSupabaseClient {
  auth = {
    async getSession() {
      const sessionStr = localStorage.getItem('vespera_session');
      return { data: { session: sessionStr ? JSON.parse(sessionStr) : null }, error: null };
    },
    onAuthStateChange(callback: any) {
      const sessionStr = localStorage.getItem('vespera_session');
      const session = sessionStr ? JSON.parse(sessionStr) : null;
      setTimeout(() => callback('SIGNED_IN', session), 0);
      return { data: { subscription: { unsubscribe() {} } } };
    },
    async signUp({ email, password }: any) {
      const users = JSON.parse(localStorage.getItem('vespera_users') || '[]');
      if (users.find((u: any) => u.email === email)) {
        return { data: { user: null }, error: { message: 'User already exists' } };
      }
      const newUser = { id: crypto.randomUUID(), email };
      users.push({ ...newUser, password });
      localStorage.setItem('vespera_users', JSON.stringify(users));
      return { data: { user: newUser }, error: null };
    },
    async signInWithPassword({ email, password }: any) {
      const users = JSON.parse(localStorage.getItem('vespera_users') || '[]');
      const user = users.find((u: any) => u.email === email && u.password === password);
      if (!user) {
        return { data: null, error: { message: 'Invalid login credentials' } };
      }
      const session = { user: { id: user.id, email: user.email } };
      localStorage.setItem('vespera_session', JSON.stringify(session));
      setTimeout(() => window.location.reload(), 100);
      return { data: session, error: null };
    },
    async signOut() {
      localStorage.removeItem('vespera_session');
      setTimeout(() => window.location.reload(), 100);
      return { error: null };
    },
    async resetPasswordForEmail(email: string) {
      return { error: null };
    }
  };

  from(table: string) {
    const getItems = () => JSON.parse(localStorage.getItem(`vespera_${table}`) || '[]');
    const setItems = (items: any[]) => localStorage.setItem(`vespera_${table}`, JSON.stringify(items));
    
    const sessionStr = localStorage.getItem('vespera_session');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    const userId = session?.user?.id || 'default-user';

    class QueryBuilder {
      private data: any[];
      private error: any = null;
      private count: number | null = null;
      private isSingle = false;
      private isMaybeSingle = false;

      constructor(data: any[]) {
        this.data = data.filter((item: any) => !item.user_id || item.user_id === userId);
      }

      select(fields?: string, options?: any) {
        if (options?.count) {
          this.count = this.data.length;
        }
        if (fields && fields.includes('parties')) {
          const parties = JSON.parse(localStorage.getItem('vespera_parties') || '[]');
          this.data = this.data.map((tx: any) => {
            const party = parties.find((p: any) => p.id === tx.party_id);
            return { ...tx, parties: party || null };
          });
        }
        if (fields && fields.includes('transaction_items')) {
          const txItems = JSON.parse(localStorage.getItem('vespera_transaction_items') || '[]');
          this.data = this.data.map((tx: any) => {
            const items = txItems.filter((ti: any) => ti.transaction_id === tx.id);
            return { ...tx, transaction_items: items };
          });
        }
        return this;
      }

      order(column: string, options?: any) {
        const ascending = options?.ascending !== false;
        this.data.sort((a: any, b: any) => {
          if (a[column] < b[column]) return ascending ? -1 : 1;
          if (a[column] > b[column]) return ascending ? 1 : -1;
          return 0;
        });
        return this;
      }

      eq(column: string, value: any) {
        this.data = this.data.filter((item: any) => item[column] === value);
        return this;
      }

      single() {
        this.isSingle = true;
        return this;
      }

      maybeSingle() {
        this.isMaybeSingle = true;
        return this;
      }

      async insert(payload: any) {
        const currentItems = getItems();
        const records = Array.isArray(payload) ? payload : [payload];
        const newRecords = records.map((r: any) => ({
          id: r.id || crypto.randomUUID(),
          user_id: userId,
          created_at: new Date().toISOString(),
          ...r
        }));
        setItems([...currentItems, ...newRecords]);
        this.data = newRecords;
        return this;
      }

      async update(updates: any) {
        const currentItems = getItems();
        const targetIds = this.data.map((d: any) => d.id);
        const updatedItems = currentItems.map((item: any) => {
          if (targetIds.includes(item.id)) {
            return { ...item, ...updates, updated_at: new Date().toISOString() };
          }
          return item;
        });
        setItems(updatedItems);
        this.data = this.data.map((d: any) => ({ ...d, ...updates }));
        return this;
      }

      async delete() {
        const currentItems = getItems();
        const targetIds = this.data.map((d: any) => d.id);
        const remainingItems = currentItems.filter((item: any) => !targetIds.includes(item.id));
        setItems(remainingItems);
        this.data = [];
        return this;
      }

      then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any): Promise<any> {
        let result: any = this.data;
        if (this.isSingle) {
          result = this.data.length > 0 ? this.data[0] : null;
        } else if (this.isMaybeSingle) {
          result = this.data.length > 0 ? this.data[0] : null;
        }
        return Promise.resolve({ data: result, error: this.error, count: this.count }).then(onfulfilled, onrejected);
      }
    }

    return new QueryBuilder(getItems());
  }
}

// Automatically fallback to mock client if using the deleted default supabase url
const useMock = !supabaseUrl || supabaseUrl.includes('tcfhchniwewfunxmbtxy.supabase.co');

export const supabase = useMock 
  ? (new MockSupabaseClient() as any) 
  : createClient(supabaseUrl, supabaseAnonKey);

