import React from 'react';
import { LayoutDashboard, FileText, Package, BarChart2, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

type NavItem = { key: string; label: string; icon: React.ReactNode };

const navItems: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { key: 'billing', label: 'Invoice', icon: <FileText className="w-5 h-5" /> },
  { key: 'inventory', label: 'Stock', icon: <Package className="w-5 h-5" /> },
  { key: 'reports', label: 'Reports', icon: <BarChart2 className="w-5 h-5" /> },
  { key: 'profile', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
];

type Props = { activeTab: string; onTabChange: (key: string) => void };

export default function BottomNav({ activeTab, onTabChange }: Props) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 lg:hidden shadow-lg">
      <div className="flex">
        {navItems.map(item => (
          <button
            key={item.key}
            onClick={() => onTabChange(item.key)}
            className={cn(
              'flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors',
              activeTab === item.key ? 'text-[#1D62F0]' : 'text-gray-400 hover:text-gray-600'
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
