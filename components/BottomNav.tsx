import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, BarChart2, Users, User, Moon } from 'lucide-react';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/community') {
      return location.pathname === '/community' || location.pathname === '/friends';
    }
    return location.pathname === path;
  };

  const NavItem = ({ path, icon: Icon, label }: { path: string; icon: any; label?: string }) => (
    <button
      onClick={() => navigate(path)}
      className={`flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all duration-300 active:scale-90 ${
        isActive(path) 
          ? 'text-primary scale-110' 
          : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      <Icon size={24} fill={isActive(path) ? "currentColor" : "none"} strokeWidth={isActive(path) ? 2.5 : 2} />
    </button>
  );

  return (
    <div className="absolute bottom-6 left-6 right-6 z-40 animate-slide-up delay-200">
      <div className="bg-white/90 backdrop-blur-md rounded-full px-4 py-3 shadow-xl flex items-center justify-between border border-white/50">
        <NavItem path="/home" icon={Home} label="首页" />
        <NavItem path="/report" icon={BarChart2} label="分析" />
        
        {/* Center Action Button */}
        <button 
          onClick={() => navigate('/sounds')}
          className="w-14 h-14 bg-primary text-white rounded-full shadow-lg shadow-primary/30 flex items-center justify-center transform -translate-y-6 border-4 border-bg-cream transition-transform hover:scale-105 active:scale-95"
        >
          <Moon size={24} fill="currentColor" />
        </button>

        <NavItem path="/community" icon={Users} label="社区" />
        <NavItem path="/profile" icon={User} label="我的" />
      </div>
    </div>
  );
}