/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User } from 'firebase/auth';
import { Cat, MessageSquare, Briefcase, LogIn, LogOut, FileText, Menu, X } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onToggleSidebar: () => void;
}

export default function Navbar({
  user,
  currentTab,
  setCurrentTab,
  onOpenAuth,
  onLogout,
  onToggleSidebar
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b-4 border-orange-400 bg-white shrink-0 shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        
        {/* Left: Brand logo & trigger */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-orange-500 hover:bg-orange-50 md:hidden transition cursor-pointer"
            title="選單"
          >
            <Menu size={20} />
          </button>
          
          <div 
            onClick={() => setCurrentTab('cats')} 
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-505 bg-orange-500 text-white text-xl shadow-md shadow-orange-300/30 group-hover:scale-105 transition duration-200">
              🐾
            </div>
            <div className="flex items-center">
              <span className="text-xl sm:text-2xl font-black text-orange-600 tracking-tight font-sans">
                萌寵尋家
              </span>
              <span className="bg-orange-100 text-orange-600 text-[10px] font-black ml-2 px-2 py-0.5 rounded-full font-sans uppercase">
                Firestore 版
              </span>
            </div>
          </div>
        </div>

        {/* Center: Desktop Navigation Tab Options */}
        <nav className="hidden md:flex items-center gap-2">
          <button
            onClick={() => setCurrentTab('cats')}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-black rounded-xl transition duration-150 cursor-pointer ${
              currentTab === 'cats'
                ? 'text-orange-600 bg-orange-50'
                : 'text-gray-500 hover:bg-orange-50/50 hover:text-gray-900'
            }`}
          >
            <Cat size={16} />
            尋找貓咪
          </button>

          <button
            onClick={() => setCurrentTab('messages')}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-black rounded-xl transition duration-150 cursor-pointer ${
              currentTab === 'messages'
                ? 'text-orange-600 bg-orange-50'
                : 'text-gray-500 hover:bg-orange-50/50 hover:text-gray-900'
            }`}
          >
            <MessageSquare size={16} />
            互動留言板 (寫入測試)
          </button>

          {user && (
            <button
              onClick={() => setCurrentTab('inquiries')}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-black rounded-xl transition duration-150 cursor-pointer ${
                currentTab === 'inquiries'
                  ? 'text-orange-600 bg-orange-50'
                  : 'text-gray-500 hover:bg-orange-50/50 hover:text-gray-900'
              }`}
            >
              <FileText size={16} />
              我的認養申請
            </button>
          )}
        </nav>

        {/* Right: Auth Profile state & Action buttons */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-[10px] font-black text-orange-400 uppercase tracking-wider">目前登入</span>
                <span className="text-sm font-bold text-gray-750">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
              </div>
              <div 
                className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-orange-600 font-black border-2 border-orange-300"
                title={user.email || '會員'}
              >
                {(user.displayName?.charAt(0) || user.email?.charAt(0) || 'U').toUpperCase()}
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-red-650 border border-red-200 bg-red-50 hover:bg-red-100 transition cursor-pointer"
              >
                <LogOut size={13} />
                登出
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-5 py-2 rounded-xl text-sm font-black bg-orange-500 text-white shadow-[0_4px_0_#C2410C] hover:translate-y-0.5 active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center gap-1"
            >
              <LogIn size={15} />
              註冊 / 登入
            </button>
          )}
        </div>
        
      </div>
    </header>
  );
}
