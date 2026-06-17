/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { AdoptionInquiry } from '../types';
import { Clock, Phone, Mail, Trash2, Calendar, CheckSquare, XCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdoptionInquiriesProps {
  user: User | null;
}

export default function AdoptionInquiries({ user }: AdoptionInquiriesProps) {
  const [inquiries, setInquiries] = useState<AdoptionInquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !user.email) {
      setInquiries([]);
      setLoading(false);
      return;
    }

    const inquiriesCollection = 'inquiries';
    const q = query(
      collection(db, inquiriesCollection),
      where('userEmail', '==', user.email),
      orderBy('createdAt', 'desc')
    );

    setLoading(true);
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: AdoptionInquiry[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          list.push({
            id: doc.id,
            catId: data.catId || '',
            catName: data.catName || '貓咪',
            userName: data.userName || '',
            userEmail: data.userEmail || '',
            userPhone: data.userPhone || '',
            reason: data.reason || '',
            status: data.status || '待審核',
            createdAt: data.createdAt || new Date().toISOString()
          });
        });
        setInquiries(list);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, inquiriesCollection);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleCancelClick = async (inquiryId: string) => {
    const inquiriesCollection = 'inquiries';
    if (window.confirm('確定要取消此認養申請嗎？此動作將會從資料庫移除該筆資料。')) {
      try {
        await deleteDoc(doc(db, inquiriesCollection, inquiryId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `${inquiriesCollection}/${inquiryId}`);
      }
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      if (isNaN(date.getTime())) return isoStr;
      
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      
      return `${y}/${m}/${d}`;
    } catch (e) {
      return isoStr;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case '待審核':
        return 'bg-amber-50 text-amber-700 border-2 border-amber-300 font-black px-3 py-1';
      case '已核准':
        return 'bg-emerald-50 text-emerald-700 border-2 border-emerald-300 font-black px-3 py-1';
      case '已婉拒':
        return 'bg-rose-50 text-rose-700 border-2 border-rose-300 font-black px-3 py-1';
      default:
        return 'bg-gray-100 text-gray-600 border-2 border-gray-300 font-black px-3 py-1';
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-[2rem] border-2 border-dashed border-orange-200 bg-white/60">
        <p className="text-gray-500 text-sm font-black">登入後即可瀏覽與管理您遞交的認養意願申請書！🐾</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-black text-gray-900 tracking-tight font-sans">
            📋 我的認養申請進度列表
          </h3>
          <p className="text-xs text-orange-600 font-bold mt-1">
            篩選條件：僅顯示由您的帳號 &ldquo;{user.email}&rdquo; 遞交的 Firestore 申請。
          </p>
        </div>
        {loading && <div className="text-xs text-orange-400 animate-pulse font-bold">更新中...</div>}
      </div>

      {loading && inquiries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border-2 border-orange-100 rounded-[2rem] shadow-md">
          <span className="animate-spin rounded-full h-6 w-6 border-2 border-orange-500 border-t-transparent" />
          <p className="text-xs text-orange-500 mt-3 font-bold">載入中...</p>
        </div>
      ) : inquiries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-[#2D2D2D]/60 border-2 border-dashed border-orange-200 rounded-[2rem] bg-white/60 text-center">
          <CheckSquare size={36} className="text-orange-400 mb-2" />
          <p className="text-sm font-black">尚未遞交過任何申請</p>
          <p className="text-xs text-gray-400 mt-1 font-bold">選定喜歡的貓咪，點選「申請認養牠」並填寫資料即可提交！</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <AnimatePresence>
            {inquiries.map((inq) => (
              <motion.div
                key={inq.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="group relative rounded-[2rem] border-2 border-orange-100 bg-white p-6 shadow-md hover:shadow-lg transition duration-150 flex flex-col justify-between"
              >
                <div>
                  {/* Row 1: Cat name & Status badge */}
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-black text-[#2D2D2D] text-lg font-sans">
                      {inq.catName} 🐈
                    </h4>
                    <span className={`inline-flex items-center rounded-full text-xs border ${getStatusStyle(inq.status)}`}>
                      {inq.status}
                    </span>
                  </div>

                  {/* Submission Date */}
                  <div className="flex items-center gap-1.5 text-orange-400 font-mono text-[10px] font-bold mt-1.5">
                    <Calendar size={11} />
                    <span>申請日期：{formatDate(inq.createdAt)}</span>
                  </div>

                  {/* Applicant description summary */}
                  <div className="mt-4 space-y-2 border-t-2 border-orange-50 pt-4">
                    <div className="flex items-center gap-2 text-xs text-gray-600 font-bold">
                      <Phone size={12} className="text-orange-400" />
                      <span className="font-mono">聯絡電話：{inq.userPhone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600 font-bold">
                      <Mail size={12} className="text-orange-400" />
                      <span className="font-mono">聯絡信箱：{inq.userEmail}</span>
                    </div>
                    
                    <div className="mt-3">
                      <span className="block text-[10px] font-black text-orange-400 uppercase tracking-wider">認養意願說明：</span>
                      <p className="text-xs text-gray-600 leading-relaxed font-sans mt-1 bg-orange-50/20 p-3 rounded-2xl border border-orange-100/50 italic line-clamp-3 font-bold">
                        &ldquo;{inq.reason}&rdquo;
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom actions: Cancel application */}
                <div className="mt-4 pt-3 border-t-2 border-orange-50 flex justify-end">
                  <button
                    onClick={() => handleCancelClick(inq.id)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-black text-red-600 hover:bg-red-50 hover:text-red-700 rounded-xl transition duration-150 cursor-pointer"
                    title="取消當前申請資料"
                  >
                    <Trash2 size={12} />
                    取消並撤回此申請
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
