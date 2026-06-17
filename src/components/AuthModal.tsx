/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';
import { X, Mail, Lock, User, Cat } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (isRegister) {
        if (!displayName.trim()) {
          throw new Error('請輸入姓名/暱稱');
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, {
          displayName: displayName
        });
        setSuccess('註冊成功！已自動登入。');
        setTimeout(() => {
          onClose();
          // Reset form
          setEmail('');
          setPassword('');
          setDisplayName('');
          setSuccess(null);
        }, 1500);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        setSuccess('登入成功！歡迎回來。');
        setTimeout(() => {
          onClose();
          // Reset form
          setEmail('');
          setPassword('');
          setSuccess(null);
        }, 1500);
      }
    } catch (err: any) {
      console.error(err);
      let localizedError = '發生錯誤，請稍後再試。';
      if (err.code === 'auth/email-already-in-use') {
        localizedError = '此電子信箱已被註冊。';
      } else if (err.code === 'auth/invalid-email') {
        localizedError = '不合法的電子信箱格式。';
      } else if (err.code === 'auth/weak-password') {
        localizedError = '密碼強度不足，其長度至少需要 6 個字元。';
      } else if (err.code === 'auth/invalid-credential') {
        localizedError = '電子信箱或密碼錯誤。';
      } else if (err.message) {
        localizedError = err.message;
      }
      setError(localizedError);
    } finally {
      setLoading(false);
    }
  };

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

          {/* Modal Container */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.3 }}
            className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] bg-white shadow-2xl z-10 border-t-8 border-orange-500 border-x border-b border-orange-100"
          >
            <button 
              onClick={onClose}
              className="absolute right-5 top-5 text-gray-400 hover:text-gray-650 transition p-1 bg-gray-50 rounded-full cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="p-6 sm:p-8">
              <div className="flex flex-col items-center mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600 border-2 border-orange-200 mb-3">
                  <Cat size={24} />
                </div>
                <h3 className="text-xl font-black text-gray-900 font-sans">
                  {isRegister ? '加入貓咪認養會員' : '登入認養系統'}
                </h3>
                <p className="text-xs text-orange-500 font-bold mt-1">
                  {isRegister ? '註冊帳戶以提交認養意願申請書' : '登入以瀏覽您的認養申請動態'}
                </p>
              </div>

              {error && (
                <div className="mb-4 rounded-2xl bg-red-50 p-3 text-xs text-red-700 border-2 border-red-200 font-bold">
                  ⚠️ {error}
                </div>
              )}

              {success && (
                <div className="mb-4 rounded-2xl bg-emerald-50 p-3 text-xs text-emerald-800 border-2 border-emerald-200 font-bold">
                  🎉 {success}
                </div>
              )}

              <form onSubmit={handleAuth} className="space-y-4">
                {isRegister && (
                  <div>
                    <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                      您的姓名 / 暱稱
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-orange-400">
                        <User size={16} />
                      </div>
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="例如: 小林"
                        className="w-full pl-9 pr-4 py-3 text-sm bg-orange-50/20 border-2 border-orange-100 rounded-2xl outline-none focus:outline-none focus:border-orange-400 focus:bg-white transition-all font-bold placeholder:text-gray-400"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                    電子信箱 (Email)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-orange-400">
                      <Mail size={16} />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="user@example.com"
                      className="w-full pl-9 pr-4 py-3 text-sm bg-orange-50/20 border-2 border-orange-100 rounded-2xl outline-none focus:outline-none focus:border-orange-400 focus:bg-white transition-all font-bold placeholder:text-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-orange-400 uppercase tracking-widest mb-1.5">
                    登入密碼 (Password)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-orange-400">
                      <Lock size={16} />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="至少 6 位數密碼"
                      className="w-full pl-9 pr-4 py-3 text-sm bg-orange-50/20 border-2 border-orange-100 rounded-2xl outline-none focus:outline-none focus:border-orange-400 focus:bg-white transition-all font-bold placeholder:text-gray-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-3 rounded-2xl text-sm bg-orange-500 text-white font-black shadow-[0_4px_0_#9A3412] hover:translate-y-0.5 active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center justify-center"
                >
                  {loading && (
                    <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                  )}
                  {isRegister ? '註冊新帳號' : '會員安全登入'}
                </button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t-2 border-orange-50" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 font-bold text-gray-400">或者切換模式</span>
                </div>
              </div>

              <div className="text-center text-xs text-gray-500 font-bold">
                {isRegister ? (
                  <span>
                    已經有帳戶了？{' '}
                    <button 
                      onClick={() => { setIsRegister(false); setError(null); }}
                      className="text-orange-600 hover:underline font-black cursor-pointer"
                    >
                      立即登入
                    </button>
                  </span>
                ) : (
                  <span>
                    還沒有帳戶？{' '}
                    <button 
                      onClick={() => { setIsRegister(true); setError(null); }}
                      className="text-orange-600 hover:underline font-black cursor-pointer"
                    >
                      免費註冊
                    </button>
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
