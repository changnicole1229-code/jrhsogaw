/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './firebase';
import { INITIAL_CATS } from './data/initialCats';
import { Cat } from './types';

// Importing components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import CatCard from './components/CatCard';
import MessageBoard from './components/MessageBoard';
import AdoptionModal from './components/AdoptionModal';
import AdoptionInquiries from './components/AdoptionInquiries';
import AuthModal from './components/AuthModal';

import { Sparkles, Heart, ClipboardCheck, MessageSquare, AlertCircle, CheckCircle2, ChevronRight, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Current user auth state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Layout tab & menus states
  const [currentTab, setCurrentTab] = useState<string>('cats'); // 'cats' | 'messages' | 'inquiries'
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Modal control states
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdoptOpen, setIsAdoptOpen] = useState(false);
  const [selectedCat, setSelectedCat] = useState<Cat | null>(null);

  // Status notification states
  const [globalNotification, setGlobalNotification] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  // List filters states
  const [selectedBreed, setSelectedBreed] = useState<string>('All');
  const [selectedGender, setSelectedGender] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Load and listen to authentication status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Compute list of breeds dynamically from initial list
  const availableBreeds = useMemo(() => {
    const breedsSet = new Set<string>();
    INITIAL_CATS.forEach((cat) => {
      breedsSet.add(cat.breed);
    });
    return Array.from(breedsSet);
  }, []);

  // Memoized filter calculation
  const filteredCats = useMemo(() => {
    return INITIAL_CATS.filter((cat) => {
      const matchBreed = selectedBreed === 'All' || cat.breed === selectedBreed;
      const matchGender = selectedGender === 'All' || cat.gender === selectedGender;
      const matchStatus = selectedStatus === 'All' || cat.status === selectedStatus;
      return matchBreed && matchGender && matchStatus;
    });
  }, [selectedBreed, selectedGender, selectedStatus]);

  // Handle Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setGlobalNotification({ type: 'info', text: '您已成功登出系統。' });
      setCurrentTab('cats'); // Go back to cat list
      setTimeout(() => setGlobalNotification(null), 3000);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Trigger Adoption Form
  const handleAdoptClick = (cat: Cat) => {
    if (!user) {
      // Prompt they need login
      setGlobalNotification({ type: 'info', text: '需要先登入會員，才能提出認養申請喔！' });
      setIsAuthOpen(true);
      setTimeout(() => setGlobalNotification(null), 4000);
    } else {
      setSelectedCat(cat);
      setIsAdoptOpen(true);
    }
  };

  // Submit Adoption Form Success
  const handleAdoptionSuccess = () => {
    setIsAdoptOpen(false);
    setGlobalNotification({ 
      type: 'success', 
      text: `已成功為您送出 💖 ${selectedCat?.name} 💖 的認養申請意願書！請至「我的認養申請」確認進度。` 
    });
    setCurrentTab('inquiries'); // Redirect them to view in real-time
    setTimeout(() => setGlobalNotification(null), 6000);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-[#2D2D2D] font-sans selection:bg-orange-100 selection:text-orange-850 antialiased flex flex-col">
      
      {/* Navbar segment */}
      <Navbar
        user={user}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onToggleSidebar={() => setMobileSidebarOpen(true)}
      />

      {/* Hero Banner Area */}
      {currentTab === 'cats' && (
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 pt-8">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border-t-8 border-orange-500 flex flex-col gap-4 relative overflow-hidden">
            <div className="absolute -top-1 -right-8 bg-yellow-400 text-black font-black px-8 py-2 rounded-lg transform rotate-12 shadow-md text-xs tracking-wider uppercase">
              浪愛啟航 🐾
            </div>
            
            <div className="max-w-2xl">
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 leading-tight flex items-center gap-2">
                <span className="bg-orange-100 p-2 rounded-xl text-2xl">🏡</span> 
                尋找陪伴溫暖您一生的喵星人
              </h2>
              <p className="text-gray-600 mt-4 text-sm font-bold leading-relaxed">
                每一隻流浪毛孩，都在期待一個能全心愛牠的溫暖臂彎。
                在這裡註冊、登入以遞交正式認養意願書，讓牠們重新擁有幸福家庭。Firestore 資料庫安全同步中，立即送出申請吧！
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast / Notification Container */}
      <AnimatePresence>
        {globalNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4"
          >
            <div className={`flex items-start gap-3 rounded-2xl p-4 shadow-xl border-2 ${
              globalNotification.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-emerald-200/20'
                : 'bg-orange-50 text-orange-850 border-orange-300 shadow-orange-200/20'
            }`}>
              {globalNotification.type === 'success' ? (
                <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={18} />
              ) : (
                <AlertCircle className="text-orange-600 shrink-0 mt-0.5" size={18} />
              )}
              <div className="text-xs font-black leading-relaxed">
                {globalNotification.text}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Structural Content Grid */}
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 flex-1 flex flex-col md:flex-row gap-8">
        
        {/* Left Side: Filtering Sidebar (Specific to Cats listing) */}
        {currentTab === 'cats' && (
          <Sidebar
            isOpen={mobileSidebarOpen}
            onClose={() => setMobileSidebarOpen(false)}
            selectedBreed={selectedBreed}
            setSelectedBreed={setSelectedBreed}
            selectedGender={selectedGender}
            setSelectedGender={setSelectedGender}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
            breeds={availableBreeds}
          />
        )}

        {/* Right Side / Content Body pane */}
        <div className="flex-1 min-w-0">
          
          {/* Section 1: Adoptable Cats Directory */}
          {currentTab === 'cats' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight font-sans">
                    🐾 最新待領養貓咪花名冊
                  </h3>
                  <p className="text-xs text-orange-600 font-bold mt-1">
                    當前篩選出 <b>{filteredCats.length}</b> 隻愛心貓咪符合條件
                  </p>
                </div>
                {/* Visual statistics overlay */}
                <div className="hidden sm:flex items-center gap-2">
                  <span className="text-[11px] font-black px-3 py-1.5 rounded-full bg-orange-100 text-orange-700 border-2 border-orange-200">
                    總共 5 隻
                  </span>
                  <span className="text-[11px] font-black px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 border-2 border-emerald-200">
                    目前 4 隻待愛護
                  </span>
                </div>
              </div>

              {filteredCats.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-16 text-[#2D2D2D]/60 border-2 border-dashed border-orange-200 rounded-[2rem] bg-white/60">
                  <p className="font-sans text-sm font-black">沒有找到合適的貓咪夥伴 🐈</p>
                  <p className="text-xs mt-1 font-bold">請嘗試清除或調整看看左側的篩選條件條件喔！</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCats.map((cat) => (
                    <CatCard
                      key={cat.id}
                      cat={cat}
                      onAdoptClick={handleAdoptClick}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Section 2: Requested Test Message Board */}
          {currentTab === 'messages' && (
            <MessageBoard user={user} />
          )}

          {/* Section 3: Applications status list */}
          {currentTab === 'inquiries' && (
            <AdoptionInquiries user={user} />
          )}

        </div>

      </main>

      {/* Footer information section */}
      <footer className="mt-auto border-t-4 border-orange-400 bg-white py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 text-center text-xs text-gray-500 font-sans space-y-1 font-bold">
          <p>© 2026 萌寵尋家官網 🐾 採用 Google Firestore 即時連線安全架構.</p>
          <p className="font-mono text-[10px] text-orange-500">所有安全性規則、資料傳輸均已高度合規配置。</p>
        </div>
      </footer>

      {/* Auth Modal Trigger */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Adoption Form Request Modal Trigger */}
      <AdoptionModal
        isOpen={isAdoptOpen}
        onClose={() => setIsAdoptOpen(false)}
        cat={selectedCat}
        user={user}
        onSuccess={handleAdoptionSuccess}
      />

    </div>
  );
}
