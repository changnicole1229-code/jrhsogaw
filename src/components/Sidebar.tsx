/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Filter, Star, Heart, CheckCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBreed: string;
  setSelectedBreed: (breed: string) => void;
  selectedGender: string;
  setSelectedGender: (gender: string) => void;
  selectedStatus: string;
  setSelectedStatus: (status: string) => void;
  breeds: string[];
}

export default function Sidebar({
  isOpen,
  onClose,
  selectedBreed,
  setSelectedBreed,
  selectedGender,
  setSelectedGender,
  selectedStatus,
  setSelectedStatus,
  breeds
}: SidebarProps) {
  
  const handleReset = () => {
    setSelectedBreed('All');
    setSelectedGender('All');
    setSelectedStatus('All');
  };

  const filterContent = (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex items-center justify-between border-b-2 border-orange-100 pb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">🐾</span>
          <span className="font-sans font-black text-slate-800 text-sm">貓咪篩選</span>
        </div>
        <button 
          onClick={handleReset} 
          className="text-xs text-orange-500 hover:text-orange-600 font-black cursor-pointer"
        >
          清除重設
        </button>
      </div>

      {/* Filter by status */}
      <div className="space-y-2">
        <label className="text-xs font-black text-orange-400 uppercase tracking-widest block">認養狀態</label>
        <div className="flex flex-col gap-2">
          {['All', '待領養', '領養審核中', '已被領養'].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`w-full text-left px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
                selectedStatus === status
                  ? 'bg-orange-500 text-white shadow-[0_3px_0_#C2410C] translate-y-0.5'
                  : 'bg-white text-gray-500 border border-orange-100/70 hover:bg-orange-50/30'
              }`}
            >
              {status === 'All' ? '🐈 所有狀態' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Filter by breed */}
      <div className="space-y-2">
        <label className="text-xs font-black text-orange-400 uppercase tracking-widest block font-sans">貓咪品種</label>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => setSelectedBreed('All')}
            className={`w-full text-left px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
              selectedBreed === 'All'
                ? 'bg-orange-500 text-white shadow-[0_3px_0_#C2410C] translate-y-0.5'
                : 'bg-white text-gray-500 border border-orange-100/70 hover:bg-orange-50/30'
            }`}
          >
            😽 全部品種
          </button>
          {breeds.map((breed) => (
            <button
              key={breed}
              onClick={() => setSelectedBreed(breed)}
              className={`w-full text-left px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
                selectedBreed === breed
                  ? 'bg-orange-500 text-white shadow-[0_3px_0_#C2410C] translate-y-0.5'
                  : 'bg-white text-gray-500 border border-orange-100/70 hover:bg-orange-50/30'
              }`}
            >
              🐱 {breed}
            </button>
          ))}
        </div>
      </div>

      {/* Filter by gender */}
      <div className="space-y-2">
        <label className="text-xs font-black text-orange-400 uppercase tracking-widest block">生理性別</label>
        <div className="flex flex-row gap-2">
          {['All', '公', '母'].map((gender) => (
            <button
              key={gender}
              onClick={() => setSelectedGender(gender)}
              className={`flex-1 text-center py-2.5 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
                selectedGender === gender
                  ? 'bg-orange-500 text-white shadow-[0_3px_0_#C2410C] translate-y-0.5'
                  : 'bg-white text-gray-500 border border-orange-100/70 hover:bg-orange-50/30'
              }`}
            >
              {gender === 'All' ? '全部' : gender + '貓'}
            </button>
          ))}
        </div>
      </div>

      {/* Educational message / Tip of the day */}
      <div className="rounded-2xl border-2 border-dashed border-orange-200 bg-orange-50/40 p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-black text-orange-700">
          <Info size={14} />
          領養小叮嚀
        </div>
        <p className="text-[11px] leading-relaxed text-orange-600 font-bold font-sans">
          「領養代替購買」能給浪浪一個重獲溫馨家園的機會！在提出申請前，請務必承諾愛牠們一輩子。
        </p>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden md:block w-64 flex-shrink-0">
        <div className="sticky top-24 rounded-[2rem] border-2 border-orange-100 bg-white/80 p-5 shadow-sm">
          {filterContent}
        </div>
      </aside>

      {/* Mobile Sidebar (Drawer Slide-in) */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex justify-start">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            />
            {/* Drawer */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', ease: 'easeOut', duration: 0.25 }}
              className="relative w-72 h-full bg-white p-5 overflow-y-auto flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-slate-800">尋貓篩選</span>
                  <button 
                    onClick={onClose}
                    className="p-1 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    關閉
                  </button>
                </div>
                {filterContent}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
