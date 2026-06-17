/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Cat } from '../types';
import { Heart, User, Sparkles, Check, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface CatCardProps {
  cat: Cat;
  onAdoptClick: (cat: Cat) => void;
  key?: string | number;
}

export default function CatCard({ cat, onAdoptClick }: CatCardProps) {
  const [likes, setLikes] = useState(cat.likes);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLiked) {
      setLikes(likes - 1);
      setIsLiked(false);
    } else {
      setLikes(likes + 1);
      setIsLiked(true);
    }
  };

  // Build responsive status tags
  const getStatusBadge = () => {
    switch (cat.status) {
      case '待領養':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 border-2 border-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            待認養
          </span>
        );
      case '領養審核中':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700 border-2 border-amber-300">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            審核中
          </span>
        );
      case '已被領養':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-3 py-1 text-xs font-black text-gray-500 border-2 border-gray-300">
            <Check size={12} />
            已獲安全認養
          </span>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col overflow-hidden rounded-[2rem] border-2 border-orange-100 bg-white shadow-md hover:shadow-lg transition-all duration-250"
    >
      {/* Cat Image & Badges */}
      <div className="relative h-56 overflow-hidden bg-orange-50/20">
        <img
          src={cat.image}
          alt={cat.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {/* Absolute positions */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5 items-start">
          {getStatusBadge()}
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black tracking-wide border ${
            cat.gender === '公' 
              ? 'bg-blue-50 text-blue-600 border-blue-200' 
              : 'bg-pink-50 text-pink-600 border-pink-200'
          }`}>
            {cat.gender === '公' ? '公貓 ♂' : '母貓 ♀'}
          </span>
        </div>

        {/* Floating Like Button */}
        <button
          onClick={handleLike}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 backdrop-blur-sm shadow-md transition duration-200 cursor-pointer ${
            isLiked ? 'text-red-500 scale-110' : 'text-slate-400 hover:text-red-500'
          }`}
          title="喜愛"
        >
          <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Cat Details */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline justify-between gap-1 mb-1">
          <h4 className="text-xl font-black text-slate-800 tracking-tight font-sans">
            {cat.name}
          </h4>
          <span className="text-xs text-orange-650 bg-orange-50 px-2.5 py-1 rounded-xl font-black border border-orange-100">
            {cat.age}
          </span>
        </div>

        {/* Breed info */}
        <div className="text-xs font-black text-orange-400 mb-2 font-mono uppercase tracking-widest">
          品種: {cat.breed}
        </div>

        {/* Narrative / Story - Line Clamp */}
        <p className="text-sm text-gray-500 mb-4 line-clamp-2 italic leading-relaxed font-sans">
          「{cat.story}」
        </p>

        {/* Core health descriptions */}
        <div className="border-t-2 border-orange-50 pt-4 mt-auto space-y-3">
          <div className="flex items-start gap-1.5 text-gray-600 text-xs leading-normal font-sans font-bold">
            <span className="text-orange-500 font-black text-lg leading-none">✦</span>
            <span>{cat.description}</span>
          </div>

          <div className="flex items-center justify-between text-xs pt-2">
            <span className="text-gray-500 font-mono font-bold">
              ❤️ <b className="font-black text-orange-500">{likes}</b> 人心動
            </span>

            {/* Application CTAs */}
            {cat.status === '已被領養' ? (
              <button
                disabled
                className="rounded-xl bg-gray-100 px-3.5 py-2 text-xs font-black text-gray-400 cursor-not-allowed border border-gray-200"
              >
                已享家庭福樂
              </button>
            ) : (
              <button
                onClick={() => onAdoptClick(cat)}
                className={`flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-black transition-all cursor-pointer ${
                  cat.status === '領養審核中'
                    ? 'bg-orange-50 hover:bg-orange-150 text-orange-700 border-2 border-orange-200'
                    : 'bg-orange-500 text-white shadow-[0_3px_0_#9A3412] hover:translate-y-0.5 active:shadow-none active:translate-y-1'
                }`}
              >
                {cat.status === '領養審核中' ? '排隊審核中' : '申請認養牠'}
              </button>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
