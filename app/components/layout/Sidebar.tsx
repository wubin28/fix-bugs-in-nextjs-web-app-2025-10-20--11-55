/**
 * 侧边栏组件
 * 包含历史记录、用户认证和新优化按钮
 */

'use client';

import { useState } from 'react';
import { useAppState, useAppActions } from '@/hooks/useAppState';
import { formatDate } from '@/lib/utils';

// 中英文文本映射
const texts = {
  zh: {
    newOptimization: '新的优化',
    history: '历史记录',
    today: '今天',
    noHistory: '暂无历史记录',
    signIn: '登录',
    signUp: '注册',
    myProfile: '我的资料',
    settings: '设置',
    logOut: '退出登录',
    deleteConfirm: '是否删除？',
  },
  en: {
    newOptimization: 'New Optimization',
    history: 'History',
    today: 'Today',
    noHistory: 'No history yet',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    myProfile: 'My Profile',
    settings: 'Settings',
    logOut: 'Log Out',
    deleteConfirm: 'Are you sure you want to delete?',
  }
} as const;

interface SidebarProps {
  onNewOptimization: () => void;
  onAuth: (mode: 'login' | 'register') => void;
}

export default function Sidebar({ onNewOptimization, onAuth }: SidebarProps) {
  const { state } = useAppState();
  const { setCurrentRecord, deleteRecord, logout } = useAppActions();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const t = texts[state.language];

  /**
   * 处理历史记录点击
   */
  const handleHistoryClick = (recordId: string) => {
    const record = state.optimizationHistory.find(r => r.id === recordId);
    if (record) {
      setCurrentRecord(record);
    }
  };

  /**
   * 开始编辑标题
   */
  const startEditing = (recordId: string, currentTitle: string) => {
    setEditingId(recordId);
    setEditingTitle(currentTitle);
  };

  /**
   * 保存标题编辑
   */
  const saveEditing = (recordId: string) => {
    if (editingTitle.trim()) {
      // TODO: 实现标题更新功能
      console.log(`更新记录 ${recordId} 标题为: ${editingTitle}`);
    }
    setEditingId(null);
    setEditingTitle('');
  };

  /**
   * 删除历史记录
   */
  const handleDelete = (recordId: string, recordTitle: string) => {
    if (window.confirm(`${t.deleteConfirm} "${recordTitle}"`)) {
      deleteRecord(recordId);
    }
  };

  /**
   * 获取今日记录
   */
  const getTodayRecords = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return state.optimizationHistory.filter(record => {
      const recordDate = new Date(record.createdAt);
      recordDate.setHours(0, 0, 0, 0);
      return recordDate.getTime() === today.getTime();
    });
  };

  const todayRecords = getTodayRecords();

  return (
    <aside className="w-80 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      {/* 顶部：新优化按钮 */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={onNewOptimization}
          className="w-full bg-primary-500 hover:bg-primary-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          {t.newOptimization}
        </button>
      </div>

      {/* 中部：历史记录列表 */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
            {t.history}
          </h3>
          
          {todayRecords.length > 0 && (
            <div className="mb-6">
              <h4 className="text-xs font-medium text-gray-400 dark:text-gray-500 mb-2">
                {t.today}
              </h4>
              <div className="space-y-2">
                {todayRecords.map(record => (
                  <div
                    key={record.id}
                    className={`group relative p-3 rounded-lg cursor-pointer transition-colors duration-200 ${
                      state.currentRecord?.id === record.id
                        ? 'bg-primary-100 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800'
                        : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                    onClick={() => handleHistoryClick(record.id)}
                  >
                    {/* 记录标题 */}
                    {editingId === record.id ? (
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onBlur={() => saveEditing(record.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEditing(record.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="w-full text-sm bg-transparent border-b border-gray-300 focus:outline-none focus:border-primary-500"
                        autoFocus
                      />
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {record.title}
                        </span>
                        
                        {/* 悬停操作按钮 */}
                        <div className="flex opacity-0 group-hover:opacity-100 transition-opacity duration-200 space-x-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startEditing(record.id, record.title);
                            }}
                            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            title="编辑标题"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(record.id, record.title);
                            }}
                            className="p-1 text-red-400 hover:text-red-600"
                            title="删除记录"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {/* 记录时间 */}
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {formatDate(new Date(record.createdAt))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {state.optimizationHistory.length === 0 && (
            <div className="text-center py-8">
              <div className="text-gray-400 dark:text-gray-500 text-sm">
                {t.noHistory}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 底部：用户认证 */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        {state.user ? (
          <div className="flex items-center space-x-3">
            <img
              src={state.user.avatar}
              alt={state.user.username}
              className="w-8 h-8 rounded-full"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {state.user.username}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t.myProfile}
              </p>
            </div>
            <button
              onClick={logout}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              {t.logOut}
            </button>
          </div>
        ) : (
          <div className="flex space-x-2">
            <button
              onClick={() => onAuth('login')}
              className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-medium py-2 px-3 rounded text-sm transition-colors duration-200"
            >
              {t.signIn}
            </button>
            <button
              onClick={() => onAuth('register')}
              className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-medium py-2 px-3 rounded text-sm transition-colors duration-200"
            >
              {t.signUp}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}