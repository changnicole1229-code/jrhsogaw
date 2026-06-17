/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Cat } from '../types';
import { X, Phone, Heart, ClipboardCheck, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdoptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  cat: Cat | null;
  user: User | null;
  onSuccess: () => void;
}

export default function AdoptionModal({
  isOpen,
  onClose,
  cat,
  user,
  onSuccess
}: AdoptionModalProps) {
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPhone('');
      setReason('');
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!cat || !user) {
      setError('用戶未登入或未選擇理想貓咪');
      return;
    }

    if (!phone.trim()) {
      setError('請提供您的聯絡電話');
      return;
    }

    if (reason.trim().length < 15) {
      setError('請多填寫一些認養緣由（至少 15 字），讓我們了解您的養貓計畫');
      return;
    }

    setLoading(true);
    const inquiriesCollection = 'inquiries';

    try {
      await addDoc(collection(db, inquiriesCollection), {
        catId: cat.id,
        catName: cat.name,
        userName: user.displayName || user.email?.split('@')[0] || '會員',
        userEmail: user.email || '',
        userPhone: phone.trim(),
        reason: reason.trim(),
        status: '待審核',
        createdAt: new Date().toISOString()
      });

      onSuccess();
    } catch (err) {
      setError('儲存申請失敗，請檢查網路。');
      handleFirestoreError(err, OperationType.CREATE, inquiriesCollection);
    } finally {
      setLoading(false);
    }
  };

  if (!cat) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Modal content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-lg overflow-hidden rounded-[2.5rem] bg-white shadow-2xl z-10 border-t-8 border-orange-500 border-x border-b border-orange-100"
          >
            <button 
              onClick={onClose}
              className="absolute right-5 top-5 text-gray-400 hover:text-gray-600 transition cursor-pointer p-1 bg-gray-50 rounded-full"
            >
              <X size={20} />
            </button>

            <div className="p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
              {/* Cat Profile Summary info */}
              <div className="flex items-center gap-4 border-b-2 border-orange-50 pb-5 mb-5">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-16 w-16 object-cover rounded-2xl border-2 border-orange-100 shadow-sm shrink-0"
                />
                <div>
                  <span className="text-xs font-black text-orange-600 bg-orange-100 px-2.5 py-1 rounded-full uppercase">
                    🐾 認養志願對象
                  </span>
                  <h3 className="text-lg font-black text-gray-900 tracking-tight mt-1.5 font-sans">
                    提交認養意願書給 - {cat.name}
                  </h3>
                  <p className="text-xs text-orange-500 font-bold">{cat.breed} · {cat.age}</p>
                </div>
              </div>

              {error && (
                <div className="mb-4 rounded-2xl bg-red-50 p-3.5 text-xs text-red-700 border-2 border-red-200 font-bold">
                  ⚠️ {error}
                </div>
              )}

              {/* Adoption Inquiry Question Forms */}
              <form onSubmit={handleSubmit} className="space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                      申請人姓名
                    </label>
                    <input
                      type="text"
                      disabled
                      value={user?.displayName || '會員'}
                      className="w-full bg-orange-50/20 border-2 border-orange-150 text-gray-500 font-bold text-sm px-4 py-3 rounded-2xl cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                      電子信箱
                    </label>
                    <input
                      type="text"
                      disabled
                      value={user?.email || ''}
                      className="w-full bg-orange-50/20 border-2 border-orange-150 text-gray-500 font-bold text-sm px-4 py-3 rounded-2xl cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                    聯絡電話 / 手機號碼 <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-orange-400 font-bold">
                      <Phone size={15} />
                    </div>
                    <input
                      type="tel"
                      required
                      placeholder="如：0912-345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-4 py-3 text-sm bg-orange-50/20 border-2 border-orange-100 rounded-2xl outline-none focus:outline-none focus:border-orange-400 focus:bg-white transition-all font-bold placeholder:text-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                    認養緣由與目前環境評估 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="例如：家裡大小約 30 坪有養貓經驗，全體家人均同意，會採精緻飲食餵食..."
                    className="w-full px-4 py-3 text-sm bg-orange-50/20 border-2 border-orange-100 rounded-2xl outline-none focus:outline-none focus:border-orange-400 focus:bg-white transition-all font-bold placeholder:text-gray-400 resize-none font-sans leading-relaxed"
                  />
                  <p className="text-[10px] text-orange-500 mt-1.5 font-bold">
                    * 至少填寫 15 個字。詳細的養育說明能大大提升您的審核通過機率！
                  </p>
                </div>

                {/* Info Note */}
                <div className="flex gap-2 rounded-2xl bg-orange-50/40 p-4 border-2 border-dashed border-orange-200 text-xs leading-relaxed text-orange-700 font-sans font-bold">
                  <Info size={16} className="shrink-0 mt-0.5 text-orange-500" />
                  <div>
                    此資料將即時記錄在 Firestore 資料庫中。志工在收到後會透過電話或電子信箱與您聯絡，感謝您的愛心！
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-3 border-2 border-gray-200 bg-gray-50 text-gray-500 font-black rounded-2xl text-xs transition hover:bg-gray-150 cursor-pointer"
                  >
                    取消關閉
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-1.5 bg-orange-500 text-white font-black px-6 py-3 rounded-2xl text-xs shadow-[0_4px_0_#9A3412] hover:translate-y-0.5 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
                  >
                    {loading ? (
                      <span className="inline-block animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mm-1.5" />
                    ) : (
                      <ClipboardCheck size={14} />
                    )}
                    安全遞交申請書
                  </button>
                </div>

              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
