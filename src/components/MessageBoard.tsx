/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  deleteDoc, 
  doc 
} from 'firebase/firestore';
import { GuestbookMessage } from '../types';
import { 
  Send, 
  RotateCcw, 
  MessageSquare, 
  Trash2, 
  Clock, 
  User as UserIcon, 
  AlertCircle, 
  CheckCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MessageBoardProps {
  user: User | null;
}

export default function MessageBoard({ user }: MessageBoardProps) {
  // Input form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');
  
  // Status states
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'err'; text: string } | null>(null);

  // Initialize form default values when user auth changes
  useEffect(() => {
    if (user) {
      setName(user.displayName || user.email?.split('@')[0] || '');
      setEmail(user.email || '');
    } else {
      setName('');
      setEmail('');
    }
  }, [user]);

  // Read messages in real-time from Firestore messages collection
  useEffect(() => {
    const messagesCollection = 'messages';
    const q = query(collection(db, messagesCollection), orderBy('createdAt', 'desc'));

    setLoading(true);
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const msgs: GuestbookMessage[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          msgs.push({
            id: doc.id,
            name: data.name || '無名氏',
            email: data.email || '未提供',
            content: data.content || '',
            createdAt: data.createdAt || new Date().toISOString()
          });
        });
        setMessages(msgs);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, messagesCollection);
      }
    );

    return () => unsubscribe();
  }, []);

  // Form submission: save content to Firestore
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    // Dynamic validations
    if (!content.trim()) {
      setFeedback({ type: 'err', text: '請輸入您想留言的文字內容！' });
      return;
    }

    const finalName = name.trim() || '熱心訪客';
    const finalEmail = email.trim() || 'guest@example.com';

    setSubmitting(true);
    const messagesCollection = 'messages';

    try {
      await addDoc(collection(db, messagesCollection), {
        name: finalName,
        email: finalEmail,
        content: content,
        createdAt: new Date().toISOString()
      });

      // Show success and clear input text field (excluding name/email for user convenience)
      setFeedback({ type: 'success', text: '恭喜！留言內容已成功存入 Firestore 資料庫。' });
      setContent('');
      
      // Clear notification after 4 seconds
      setTimeout(() => setFeedback(null), 4000);
    } catch (error) {
      setFeedback({ type: 'err', text: '寫入失敗，請確認資料庫開啟狀態！' });
      handleFirestoreError(error, OperationType.CREATE, messagesCollection);
    } finally {
      setSubmitting(false);
    }
  };

  // Form clear/reset button event handler (清除重填)
  const handleClear = () => {
    setContent('');
    setFeedback(null);
    if (!user) {
      setName('');
      setEmail('');
    } else {
      setName(user.displayName || '');
      setEmail(user.email || '');
    }
  };

  // Optional: delete message function
  const handleDelete = async (msgId: string) => {
    const messagesCollection = 'messages';
    try {
      await deleteDoc(doc(db, messagesCollection, msgId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${messagesCollection}/${msgId}`);
    }
  };

  // Format timestamp nicely
  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      if (isNaN(date.getTime())) return isoStr;
      
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      const hh = String(date.getHours()).padStart(2, '0');
      const mm = String(date.getMinutes()).padStart(2, '0');
      
      return `${y}/${m}/${d} ${hh}:${mm}`;
    } catch (e) {
      return isoStr;
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Title block */}
      <div className="rounded-[2rem] border-2 border-orange-200 bg-white p-6 shadow-md border-t-8 border-orange-500 relative overflow-hidden">
        <h3 className="text-xl font-black text-gray-900 tracking-tight font-sans flex items-center gap-2">
          <span className="p-2 bg-orange-100 rounded-xl">💬</span>
          <span>即時互動留言板 (Firestore 讀寫測試)</span>
        </h3>
        <p className="text-sm text-gray-600 mt-3 font-bold leading-relaxed">
          此區為您要求的核心展示功能！您可以在下方文字欄位輸入任意內容，按下「送出留言」按鈕後，程式會利用
          <span className="font-mono bg-orange-100 px-2 py-0.5 rounded text-orange-700 mx-1 font-black leading-none">addDoc()</span>
          將資料儲存到您的 Google Firestore 資料庫。系統偵測到變動後會透過
          <span className="font-mono bg-orange-100 px-2 py-0.5 rounded text-orange-700 mx-1 font-black leading-none">onSnapshot()</span>
          自動且無縫地即時更新，展現在右方的留言列表中！
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Input Form (5 cols) */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-[2rem] border-2 border-orange-100 bg-white p-6 shadow-md">
            <h4 className="text-md font-black text-gray-900 mb-4 pb-2 border-b-2 border-orange-50 flex items-center gap-2">
              <span>✍️</span> 撰寫留言內容
            </h4>

            {feedback && (
              <div className={`mb-4 flex items-start gap-2 rounded-2xl p-3.5 text-xs font-black border-2 ${
                feedback.type === 'success' 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}>
                {feedback.type === 'success' ? <CheckCircle size={15} className="mt-0.5 shrink-0" /> : <AlertCircle size={15} className="mt-0.5 shrink-0" />}
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                  發表暱稱 / 姓名
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-orange-400">
                    <UserIcon size={14} />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="例如：熱心貓奴 / 自訂名稱"
                    className="w-full pl-9 pr-4 py-3 text-sm bg-orange-50/20 border-2 border-orange-100 rounded-2xl outline-none focus:outline-none focus:border-orange-400 focus:bg-white transition-all font-bold placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                  電子信箱 (選填)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 text-sm bg-orange-50/20 border-2 border-orange-100 rounded-2xl outline-none focus:outline-none focus:border-orange-400 focus:bg-white transition-all font-bold placeholder:text-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                  輸入文字欄位 <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="請在此欄位輸入任意測試文字內容..."
                  className="w-full px-4 py-3 text-sm bg-orange-50/20 border-2 border-orange-100 rounded-2xl outline-none focus:outline-none focus:border-orange-400 focus:bg-white transition-all font-bold placeholder:text-gray-400 resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Responsive actions for submit and clear */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClear}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-3 border-2 border-gray-200 bg-gray-50 text-gray-500 font-black rounded-2xl text-sm transition hover:bg-gray-150 cursor-pointer"
                  title="清除當前輸入的全部欄位"
                >
                  <RotateCcw size={15} />
                  清除
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-3 bg-orange-500 text-white font-black rounded-2xl text-sm shadow-[0_4px_0_#9A3412] hover:translate-y-0.5 active:translate-y-1 active:shadow-none transition-all cursor-pointer disabled:opacity-55"
                >
                  {submitting ? (
                    <span className="inline-block animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                  ) : (
                    <Send size={15} />
                  )}
                  建立留言
                </button>
              </div>

            </form>
          </div>
        </div>

        {/* Right: Messages Live Stream Feed (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-md font-black text-gray-900 flex items-center gap-1.5 font-sans">
              <span>📋 即時留言列表</span>
              <span className="bg-orange-100 text-orange-700 font-sans text-xs px-2.5 py-0.5 rounded-full font-black uppercase">
                {messages.length} 筆資料
              </span>
            </h4>
            {loading && <div className="text-xs text-orange-400 animate-pulse font-bold">正在載入雲端資料...</div>}
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {loading && messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500 border-2 border-dashed border-orange-200 rounded-[2rem] bg-white/60">
                <span className="animate-spin rounded-full h-6 w-6 border-2 border-orange-500 border-t-transparent mb-3" />
                <p className="text-xs font-bold">正在從 Google Firestore 獲取即時留言資料...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500 border-2 border-dashed border-orange-200 rounded-[2rem] bg-white/60 text-center">
                <MessageSquare size={32} className="text-orange-300 mb-2" />
                <p className="text-sm font-black">資料庫目前空空如也！</p>
                <p className="text-xs text-gray-400 font-bold mt-1">快用左邊的表格輸入測試文字，送出第一則訊息吧！</p>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      layout
                      className="group relative rounded-[2rem] border-2 border-orange-50 bg-white p-5 shadow-sm hover:border-orange-200 transition duration-150"
                    >
                      {/* Name & Trash (Delete available to anyone due to rules) */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-sm font-black text-slate-800 font-sans">
                            {msg.name}
                          </span>
                          <span className="text-[10px] text-gray-400 ml-2 italic hidden sm:inline font-mono font-bold">
                            ({msg.email})
                          </span>
                        </div>
                        
                        <button
                          onClick={() => handleDelete(msg.id)}
                          className="text-gray-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-xl transition opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                          title="刪除此則留言紀錄 (寫入測試)"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      {/* Content */}
                      <p className="text-sm text-gray-600 font-bold leading-relaxed font-sans mt-2 whitespace-pre-wrap">
                        {msg.content}
                      </p>

                      {/* Footer Info */}
                      <div className="flex items-center gap-1 mt-4 text-[10px] text-orange-400 font-mono font-bold">
                        <Clock size={10} />
                        <span>儲存時間：{formatDate(msg.createdAt)}</span>
                        <span className="ml-auto bg-orange-100 text-orange-700 px-2.5 py-0.5 rounded-full text-[9px] uppercase font-black">
                          Live
                        </span>
                      </div>

                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
