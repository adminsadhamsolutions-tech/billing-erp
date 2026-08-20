import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type Props = {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  color?: 'blue' | 'green' | 'amber' | 'red' | 'slate';
  trend?: number;
};

const colorMap = {
  blue: { bg: 'bg-blue-50', icon: 'bg-[#1D62F0] text-white', text: 'text-[#1D62F0]' },
  green: { bg: 'bg-emerald-50', icon: 'bg-[#059669] text-white', text: 'text-[#059669]' },
  amber: { bg: 'bg-amber-50', icon: 'bg-[#D97706] text-white', text: 'text-[#D97706]' },
  red: { bg: 'bg-red-50', icon: 'bg-[#DC2626] text-white', text: 'text-[#DC2626]' },
  slate: { bg: 'bg-slate-50', icon: 'bg-[#0B132B] text-white', text: 'text-[#0B132B]' },
};

export default function StatCard({ title, value, subtitle, icon, color = 'blue', trend }: Props) {
  const c = colorMap[color];
  return (
    <motion.div whileHover={{ y: -2 }} className={cn('rounded-2xl p-5 border border-gray-100 bg-white shadow-sm', c.bg)}>
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', c.icon)}>
          {icon}
        </div>
        {trend !== undefined && (
          <span className={cn('text-xs font-semibold px-2 py-1 rounded-full', trend >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700')}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <p className={cn('text-2xl font-bold mt-0.5', c.text)}>{value}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </motion.div>
  );
}
