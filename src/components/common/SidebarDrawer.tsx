import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, FileText, Package, BarChart2, Settings, X, Zap, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'billing', label: 'Billing & Invoices', icon: FileText },
  { key: 'inventory', label: 'Inventory', icon: Package },
  { key: 'parties', label: 'Parties', icon: Users },
  { key: 'reports', label: 'Reports & GST', icon: BarChart2 },
  { key: 'profile', label: 'Settings', icon: Settings },
];

type Props = { activeTab: string; onTabChange: (key: string) => void; open: boolean; onClose: () => void };

export default function SidebarDrawer({ activeTab, onTabChange, open, onClose }: Props) {
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 bg-black/40 z-40 lg:hidden" />
        )}
      </AnimatePresence>

      {/* Desktop sidebar - always visible */}
      <div className="hidden lg:flex flex-col w-56 bg-[#0B132B] min-h-screen fixed left-0 top-0 z-30">
        <SidebarContent activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed left-0 top-0 h-full w-64 bg-[#0B132B] z-50 lg:hidden shadow-2xl">
            <div className="flex justify-end p-4">
              <button onClick={onClose} className="text-white/60 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <SidebarContent activeTab={activeTab} onTabChange={(key) => { onTabChange(key); onClose(); }} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({ activeTab, onTabChange }: { activeTab: string; onTabChange: (key: string) => void }) {
  return (
    <div className="flex flex-col h-full pt-4 pb-6">
      <div className="flex items-center gap-2.5 px-5 py-3 mb-4">
        <div className="w-8 h-8 bg-[#1D62F0] rounded-xl flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <span className="text-white font-bold text-base">Bhagyash</span>
      </div>
      <div className="px-3 flex-1">
        {navItems.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => onTabChange(key)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-1 transition-all',
              activeTab === key ? 'bg-[#1D62F0] text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'
            )}>
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>
      <div className="px-5 mt-4">
        <p className="text-white/20 text-xs"> Bhagyash</p>
      </div>
    </div>
  );
}
