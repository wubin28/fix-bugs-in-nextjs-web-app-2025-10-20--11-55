/**
 * 头部导航组件
 * 包含主题切换、语言切换和应用标题
 */

'use client';

import { useAppState, useAppActions } from '@/hooks/useAppState';

// 中英文文本映射
const texts = {
  zh: {
    title: 'Promptyoo-1',
    subtitle: 'AI提示词优化工具',
    themeToggle: '切换主题',
    languageToggle: '切换语言',
  },
  en: {
    title: 'Promptyoo-1',
    subtitle: 'AI Prompt Optimization Tool',
    themeToggle: 'Toggle Theme',
    languageToggle: 'Toggle Language',
  }
} as const;

export default function Header() {
  const { state } = useAppState();
  const { toggleTheme, toggleLanguage } = useAppActions();
  
  const t = texts[state.language];

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* 左侧：应用标题 */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {t.title}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t.subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* 右侧：控制按钮 */}
          <div className="flex items-center space-x-2">
            {/* 语言切换按钮 - 用户故事7 */}
            <button
              onClick={toggleLanguage}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label={t.languageToggle}
              title={t.languageToggle}
            >
              <span className="text-sm font-medium">
                {state.language === 'zh' ? 'EN' : '中文'}
              </span>
            </button>

            {/* 主题切换按钮 - 用户故事8 */}
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label={t.themeToggle}
              title={t.themeToggle}
            >
              {state.theme === 'light' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}