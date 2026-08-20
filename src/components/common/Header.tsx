import React from 'react';
import { Zap, Bell, LogOut, Menu } from 'lucide-react';
import { useAuthInteractor } from '@/modules/auth/useAuthInteractor';

type Props = {
  title: string;
  onMenuClick?: () => void;
};

export default function Header({ title, onMenuClick }: Props) {
  const { signOut, user } = useAuthInteractor();
  return (
    <header className="bg-[#0B132B] text-white sticky top-0 z-50 shadow-lg">
      <div className="flex items-center gap-3 px-4 py-3">
        <button onClick={onMenuClick} className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 transition">
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-[#1D62F0] rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm tracking-tight hidden sm:block">Bhagyash</span>
        </div>
        <h1 className="text-sm font-semibold text-white/80 ml-1">{title}</h1>
        <div className="ml-auto flex items-center gap-2">
          <button className="p-1.5 rounded-lg hover:bg-white/10 transition">
            <Bell className="w-5 h-5 text-white/70" />
          </button>
          <div className="w-8 h-8 bg-[#1D62F0] rounded-full flex items-center justify-center text-xs font-bold">
            {user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <button onClick={signOut} className="p-1.5 rounded-lg hover:bg-white/10 transition" title="Sign Out">
            <LogOut className="w-4 h-4 text-white/70" />
          </button>
        </div>
      </div>
    </header>
  );
}
