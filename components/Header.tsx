import React from 'react';
import { UserProfile } from '../types';
import { LogOut } from 'lucide-react';

interface HeaderProps {
  user?: UserProfile; // Made optional for safety
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  // Safety guard: If user data is missing, render a skeleton or minimal header
  if (!user) {
    return (
      <div className="sticky top-0 z-30 shadow-md bg-[#0F3B7F] h-16 flex items-center justify-between px-4">
        <div className="text-white font-bold">Memuat Profil...</div>
        <button onClick={onLogout} className="text-white"><LogOut className="w-5 h-5" /></button>
      </div>
    );
  }

  return (
    <div className="sticky top-0 z-30 shadow-md">
      {/* Yellow Top Bar Accent */}
      <div className="h-2 bg-[#FFC600] w-full"></div>
      
      {/* Main Header - Deep Blue */}
      <header className="bg-[#0F3B7F] border-b border-[#0A2A5E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              {/* Logo Container with White/Yellow accent */}
              <div className="flex-shrink-0 bg-white p-1 rounded-lg shadow-sm">
                <img 
                  src="https://pkkii.pendidikan.unair.ac.id/website/logo.jpeg" 
                  alt="Logo Direktorat Pendidikan" 
                  className="h-9 w-auto object-contain"
                />
              </div>
              <div className="hidden md:block ml-4">
                <h1 className="text-xl font-bold text-white tracking-wide">DIREKTORAT PENDIDIKAN</h1>
                <p className="text-[11px] text-[#FFC600] font-semibold uppercase tracking-wider">Universitas Airlangga</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-white">{user.name || 'Pengguna'}</p>
                  <p className="text-xs text-blue-200">{user.nim || '-'} - {user.department || '-'}</p>
                </div>
                <div className="p-0.5 bg-[#FFC600] rounded-full">
                  <img
                    className="h-9 w-9 rounded-full object-cover border-2 border-[#0F3B7F] bg-white"
                    src={user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}`}
                    alt={user.name || 'Avatar'}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=IMG';
                    }}
                  />
                </div>
              </div>
              <button 
                onClick={onLogout}
                className="p-2 text-blue-200 hover:text-[#FFC600] transition-colors rounded-full hover:bg-white/10"
                title="Keluar"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
};