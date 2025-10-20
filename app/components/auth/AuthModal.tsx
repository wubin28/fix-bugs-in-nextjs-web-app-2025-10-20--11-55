/**
 * 认证模态框组件
 * 处理用户登录和注册
 */

'use client';

import { useState } from 'react';
import { useAppState } from '@/hooks/useAppState';
import { validateUsername, validatePassword } from '@/lib/utils';

// 中英文文本映射
const texts = {
  zh: {
    login: {
      title: '登录',
      button: '登录',
      switchText: '没有账号？',
      switchLink: '注册',
    },
    register: {
      title: '注册',
      button: '注册',
      switchText: '已有账号？',
      switchLink: '登录',
      confirmPassword: '确认密码',
      passwordMismatch: '密码不匹配',
    },
    common: {
      username: '用户名',
      password: '密码',
      usernamePlaceholder: '请输入用户名',
      passwordPlaceholder: '请输入密码',
      usernameError: '用户名应为3-20位字母、数字或下划线',
      passwordError: '密码至少6位',
      close: '关闭',
    }
  },
  en: {
    login: {
      title: 'Sign In',
      button: 'Sign In',
      switchText: 'Don\'t have an account?',
      switchLink: 'Sign Up',
    },
    register: {
      title: 'Sign Up',
      button: 'Sign Up',
      switchText: 'Already have an account?',
      switchLink: 'Sign In',
      confirmPassword: 'Confirm Password',
      passwordMismatch: 'Passwords do not match',
    },
    common: {
      username: 'Username',
      password: 'Password',
      usernamePlaceholder: 'Enter your username',
      passwordPlaceholder: 'Enter your password',
      usernameError: 'Username must be 3-20 characters (letters, numbers, underscore)',
      passwordError: 'Password must be at least 6 characters',
      close: 'Close',
    }
  }
} as const;

interface AuthModalProps {
  mode: 'login' | 'register';
  onClose: () => void;
  onSubmit: (credentials: { username: string; password: string }) => void;
  onSwitchMode: () => void;
}

export default function AuthModal({ mode, onClose, onSubmit, onSwitchMode }: AuthModalProps) {
  const { state } = useAppState();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const t = texts[state.language];
  const isRegister = mode === 'register';

  /**
   * 验证表单
   */
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // 用户名验证
    if (!username.trim()) {
      newErrors.username = t.common.usernameError;
    } else if (!validateUsername(username)) {
      newErrors.username = t.common.usernameError;
    }

    // 密码验证
    if (!password.trim()) {
      newErrors.password = t.common.passwordError;
    } else if (!validatePassword(password)) {
      newErrors.password = t.common.passwordError;
    }

    // 注册模式下的密码确认
    if (isRegister) {
      if (!confirmPassword.trim()) {
        newErrors.confirmPassword = t.register.passwordMismatch;
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = t.register.passwordMismatch;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * 处理表单提交
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit({ username, password });
    }
  };

  /**
   * 重置表单
   */
  const resetForm = () => {
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
  };

  /**
   * 处理模态框关闭
   */
  const handleClose = () => {
    resetForm();
    onClose();
  };

  /**
   * 处理模式切换
   */
  const handleSwitchMode = () => {
    resetForm();
    onSwitchMode();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md">
        {/* 背景模糊效果 */}
        <div 
          className="absolute inset-0 bg-white/10 backdrop-blur-lg rounded-2xl"
          aria-hidden="true"
        />
        
        {/* 模态框内容 */}
        <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          {/* 头部 */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {isRegister ? t.register.title : t.login.title}
              </h2>
              <button
                onClick={handleClose}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full transition-colors duration-200"
                aria-label={t.common.close}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* 表单 */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* 用户名输入 */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t.common.username}
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t.common.usernamePlaceholder}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors duration-200"
                autoComplete="username"
              />
              {errors.username && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.username}</p>
              )}
            </div>

            {/* 密码输入 */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t.common.password}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.common.passwordPlaceholder}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors duration-200"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.password}</p>
              )}
            </div>

            {/* 注册模式下的密码确认 */}
            {isRegister && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t.register.confirmPassword}
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.common.passwordPlaceholder}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors duration-200"
                  autoComplete="new-password"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.confirmPassword}</p>
                )}
              </div>
            )}

            {/* 提交按钮 */}
            <button
              type="submit"
              className="w-full bg-primary-500 hover:bg-primary-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              {isRegister ? t.register.button : t.login.button}
            </button>
          </form>

          {/* 底部链接 */}
          <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              <span>{isRegister ? t.register.switchText : t.login.switchText}</span>
              {' '}
              <button
                onClick={handleSwitchMode}
                className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium transition-colors duration-200"
              >
                {isRegister ? t.register.switchLink : t.login.switchLink}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}