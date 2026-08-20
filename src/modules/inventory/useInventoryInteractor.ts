import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Item } from '@/types/database.types';
import { useToast } from '@/components/common/Toast';

export function useInventoryInteractor() {
  const { toast } = useToast();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from('items').select('*').order('created_at', { ascending: false });
    if (!error) setItems((data as any[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const addItem = async (item: Partial<Item>) => {
    const { error } = await supabase.from('items').insert(item as any);
    if (error) { toast('Failed to add item', 'error'); throw error; }
    toast('Item added successfully!');
    await fetchItems();
  };

  const updateItem = async (id: string, updates: Partial<Item>) => {
    const { error } = await supabase.from('items').update(updates).eq('id', id);
    if (error) { toast('Failed to update item', 'error'); throw error; }
    toast('Item updated!');
    await fetchItems();
  };

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from('items').delete().eq('id', id);
    if (error) { toast('Failed to delete item', 'error'); throw error; }
    toast('Item deleted');
    await fetchItems();
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    (item.sku || '').toLowerCase().includes(search.toLowerCase()) ||
    (item.hsn_sac || '').toLowerCase().includes(search.toLowerCase())
  );

  return { items: filteredItems, allItems: items, loading, search, setSearch, addItem, updateItem, deleteItem, refetch: fetchItems };
}
