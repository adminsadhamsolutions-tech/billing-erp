import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, CreditCard, Save } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/common/Toast';
import { INDIAN_STATES } from '@/lib/utils';
import type { Profile } from '@/types/database.types';

export default function ProfileView() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<Profile>>({
    business_name: '', owner_name: '', gstin: '', phone: '',
    address: '', state_code: '', bank_name: '', account_number: '',
    ifsc_code: '', upi_id: '',
  });

  useEffect(() => {
    supabase.from('profiles').select('*').maybeSingle().then(({ data }) => {
      if (data) setForm(data as Profile);
      setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const { data: existing } = await supabase.from('profiles').select('id').maybeSingle();
      if (existing) {
        const { error } = await supabase.from('profiles').update(form).eq('id', (existing as any).id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('profiles').insert(form as any);
        if (error) throw error;
      }
      toast('Profile saved successfully!');
    } catch {
      toast('Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const set = (key: keyof Profile, val: string) => setForm(f => ({ ...f, [key]: val }));

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-[#1D62F0] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const Section = ({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-gray-50 bg-gray-50">
        <div className="w-7 h-7 bg-[#1D62F0] rounded-lg flex items-center justify-center text-white">{icon}</div>
        <h3 className="font-semibold text-[#0B132B] text-sm">{title}</h3>
      </div>
      <div className="p-5 grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );

  const Field = ({ label, value, onChange, placeholder, full = false }: {
    label: string; value: string; onChange: (v: string) => void; placeholder?: string; full?: boolean;
  }) => (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      <input type="text" value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] focus:border-transparent transition" />
    </div>
  );

  return (
    <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#0B132B]">Business Settings</h2>
        <motion.button whileTap={{ scale: 0.95 }} onClick={save} disabled={saving}
          className="bg-[#1D62F0] text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 disabled:opacity-60">
          {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </motion.button>
      </div>

      <Section title="Business Information" icon={<Building2 className="w-4 h-4" />}>
        <Field label="Business Name" value={form.business_name || ''} onChange={v => set('business_name', v)} placeholder="Your Company Name" />
        <Field label="Owner Name" value={form.owner_name || ''} onChange={v => set('owner_name', v)} placeholder="Full Name" />
        <Field label="GSTIN" value={form.gstin || ''} onChange={v => set('gstin', v)} placeholder="22AAAAA0000A1Z5" />
        <Field label="Phone Number" value={form.phone || ''} onChange={v => set('phone', v)} placeholder="+91 9876543210" />
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-500 mb-1.5">State</label>
          <select value={form.state_code || ''} onChange={e => set('state_code', e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1D62F0] bg-white">
            <option value="">Select State</option>
            {INDIAN_STATES.map(s => <option key={s.code} value={s.code}>{s.code} - {s.name}</option>)}
          </select>
        </div>
        <Field label="Address" value={form.address || ''} onChange={v => set('address', v)} placeholder="Full business address" full />
      </Section>

      <Section title="Bank & Payment Details" icon={<CreditCard className="w-4 h-4" />}>
        <Field label="Bank Name" value={form.bank_name || ''} onChange={v => set('bank_name', v)} placeholder="State Bank of India" />
        <Field label="Account Number" value={form.account_number || ''} onChange={v => set('account_number', v)} placeholder="XXXXXXXXXXXXXXXX" />
        <Field label="IFSC Code" value={form.ifsc_code || ''} onChange={v => set('ifsc_code', v)} placeholder="SBIN0001234" />
        <Field label="UPI ID" value={form.upi_id || ''} onChange={v => set('upi_id', v)} placeholder="yourname@upi" />
      </Section>
    </div>
  );
}
