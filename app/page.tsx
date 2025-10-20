/**
 * 主页组件
 * Promptyoo-1应用的主界面，包含完整的提示词优化功能
 */

'use client';

import { useState } from 'react';
import { useAppState, useAppActions } from '@/hooks/useAppState';
import { basicOptimize } from '@/lib/utils';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import OptimizationInterface from '@/components/optimization/OptimizationInterface';
import AuthModal from '@/components/auth/AuthModal';

export default function HomePage() {
  const { state } = useAppState();
  const { 
    addOptimizationRecord, 
    setCurrentRecord,
    login, 
    register 
  } = useAppActions();
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  /**
   * 处理提示词优化
   */
  const handleOptimize = async (prompt: string, useSmartOptimization = false) => {
    if (!prompt.trim()) {
      // 用户故事1验收条件2：提示必填项
      alert(state.language === 'zh' ? '请输入提示词内容' : 'Please enter your prompt');
      return;
    }

    try {
      let optimizedPrompt: string;
      let isSmart = false;

      if (useSmartOptimization) {
        // 用户故事9：智能优化模式
        // TODO: 集成DeepSeek API
        optimizedPrompt = await smartOptimize(prompt);
        isSmart = true;
      } else {
        // 用户故事1：基础优化模式
        optimizedPrompt = basicOptimize(prompt);
      }

      // 保存优化记录
      const record = addOptimizationRecord(prompt, optimizedPrompt, isSmart);
      
      // 显示成功消息
      showToast(
        state.language === 'zh' ? '优化成功！' : 'Optimization successful!', 
        'success'
      );

      return optimizedPrompt;
    } catch (error) {
      // 用户故事9验收条件2：智能优化失败时降级到基础优化
      const fallbackPrompt = basicOptimize(prompt);
      const record = addOptimizationRecord(prompt, fallbackPrompt, false);
      
      showToast(
        state.language === 'zh' 
          ? '智能优化失败，已使用基础优化' 
          : 'Smart optimization failed, using basic optimization',
        'warning'
      );

      return fallbackPrompt;
    }
  };

  /**
   * 智能优化函数（DeepSeek API集成）
   */
  const smartOptimize = async (prompt: string): Promise<string> => {
    // TODO: 实现DeepSeek API调用
    // 临时模拟智能优化
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 模拟智能优化结果
    return `你是人工智能领域的专家，${prompt}。请提供详细的分析和实用的建议，并附上相关的参考资料链接。如遇不确定信息，请如实告知，不要编造。`;
  };

  /**
   * 显示Toast消息
   */
  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    // TODO: 实现Toast组件
    console.log(`[${type.toUpperCase()}] ${message}`);
  };

  /**
   * 处理认证操作
   */
  const handleAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  /**
   * 处理认证提交
   */
  const handleAuthSubmit = async (credentials: { username: string; password: string }) => {
    try {
      if (authMode === 'login') {
        login(credentials.username, credentials.password);
      } else {
        register(credentials.username, credentials.password);
      }
      
      setShowAuthModal(false);
      showToast(
        state.language === 'zh' 
          ? `${authMode === 'login' ? '登录' : '注册'}成功！` 
          : `${authMode === 'login' ? 'Login' : 'Registration'} successful!`,
        'success'
      );
    } catch (error) {
      showToast(
        state.language === 'zh' 
          ? `${authMode === 'login' ? '登录' : '注册'}失败` 
          : `${authMode === 'login' ? 'Login' : 'Registration'} failed`,
        'error'
      );
    }
  };

  /**
   * 处理新的优化任务
   */
  const handleNewOptimization = () => {
    setCurrentRecord(null);
    // 用户故事2：清空当前输入和结果
    // 具体清空逻辑在OptimizationInterface组件中实现
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-300 ${
      state.theme === 'dark' ? 'dark bg-gray-900' : 'bg-gray-50'
    }`}>
      {/* 左侧边栏 */}
      <Sidebar 
        onNewOptimization={handleNewOptimization}
        onAuth={handleAuth}
      />
      
      {/* 主内容区域 */}
      <div className="flex-1 flex flex-col">
        {/* 顶部导航栏 */}
        <Header />
        
        {/* 主要内容 */}
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-4xl mx-auto">
            <OptimizationInterface 
              onOptimize={handleOptimize}
              currentRecord={state.currentRecord}
            />
          </div>
        </main>
      </div>

      {/* 认证模态框 */}
      {showAuthModal && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuthModal(false)}
          onSubmit={handleAuthSubmit}
          onSwitchMode={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
        />
      )}
    </div>
  );
}