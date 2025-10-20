/**
 * 优化界面组件
 * 核心的提示词优化功能界面
 */

'use client';

import { useState, useEffect } from 'react';
import { useAppState } from '@/hooks/useAppState';
import { copyToClipboard } from '@/lib/utils';

// 中英文文本映射
const texts = {
  zh: {
    originalPrompt: '原始提示词',
    optimizedPrompt: '优化后的提示词',
    placeholder: '例如："请为我推荐几个提示词优化工具"',
    optimizeButton: '优化提示词',
    smartOptimization: '智能优化',
    basicOptimization: '基础优化',
    copy: '复制',
    copied: '已复制！',
    copyError: '复制失败',
    emptyPrompt: '请输入提示词内容',
    optimizing: '优化中...',
    defaultOptimizedPrompt: '优化后的提示词将显示在这里。立即优化您的提示词！',
  },
  en: {
    originalPrompt: 'Original Prompt',
    optimizedPrompt: 'Optimized Prompt',
    placeholder: 'e.g. "recommend me some prompt optimization tools"',
    optimizeButton: 'Optimize Prompt',
    smartOptimization: 'Smart Optimization',
    basicOptimization: 'Basic Optimization',
    copy: 'Copy',
    copied: 'Copied!',
    copyError: 'Copy failed',
    emptyPrompt: 'Please enter your prompt',
    optimizing: 'Optimizing...',
    defaultOptimizedPrompt: 'Your Optimized prompt will be displayed here. Optimize your prompt now!',
  }
} as const;

interface OptimizationInterfaceProps {
  onOptimize: (prompt: string, useSmartOptimization?: boolean) => Promise<string | void>;
  currentRecord?: any;
}

export default function OptimizationInterface({ onOptimize, currentRecord }: OptimizationInterfaceProps) {
  const { state } = useAppState();
  const [originalPrompt, setOriginalPrompt] = useState('');
  const [optimizedPrompt, setOptimizedPrompt] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [useSmartOptimization, setUseSmartOptimization] = useState(true);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const t = texts[state.language];

  // 当选择历史记录时，填充数据
  useEffect(() => {
    if (currentRecord) {
      setOriginalPrompt(currentRecord.originalPrompt);
      setOptimizedPrompt(currentRecord.optimizedPrompt);
    } else {
      // 用户故事2：新建优化时清空内容
      setOriginalPrompt('');
      setOptimizedPrompt(t.defaultOptimizedPrompt);
    }
  }, [currentRecord, t.defaultOptimizedPrompt]);

  /**
   * 处理优化操作
   */
  const handleOptimize = async () => {
    if (!originalPrompt.trim()) {
      // 用户故事1验收条件2：空输入提示
      alert(t.emptyPrompt);
      return;
    }

    setIsOptimizing(true);
    
    try {
      const result = await onOptimize(originalPrompt, useSmartOptimization);
      if (result) {
        setOptimizedPrompt(result);
      }
    } catch (error) {
      console.error('优化失败:', error);
      // 错误处理在父组件中完成
    } finally {
      setIsOptimizing(false);
    }
  };

  /**
   * 处理复制操作
   */
  const handleCopy = async () => {
    if (!optimizedPrompt.trim() || optimizedPrompt === t.defaultOptimizedPrompt) {
      return;
    }

    const success = await copyToClipboard(optimizedPrompt);
    
    if (success) {
      setCopyStatus('success');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } else {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus('idle'), 2000);
    }
  };

  /**
   * 获取复制按钮文本
   */
  const getCopyButtonText = () => {
    switch (copyStatus) {
      case 'success':
        return t.copied;
      case 'error':
        return t.copyError;
      default:
        return t.copy;
    }
  };

  /**
   * 获取复制按钮样式
   */
  const getCopyButtonClass = () => {
    const baseClass = "absolute top-3 right-3 px-3 py-1 text-xs font-medium rounded transition-colors duration-200";
    
    switch (copyStatus) {
      case 'success':
        return `${baseClass} bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-300`;
      case 'error':
        return `${baseClass} bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-300`;
      default:
        return `${baseClass} bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600`;
    }
  };

  return (
    <div className="space-y-6">
      {/* 优化模式选择 */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t.optimizedPrompt}
        </h2>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setUseSmartOptimization(true)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                useSmartOptimization
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {t.smartOptimization}
            </button>
            <button
              onClick={() => setUseSmartOptimization(false)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                !useSmartOptimization
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {t.basicOptimization}
            </button>
          </div>
        </div>
      </div>

      {/* 原始提示词输入区域 */}
      <div className="space-y-2">
        <label htmlFor="original-prompt" className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t.originalPrompt}
        </label>
        <div className="relative">
          <textarea
            id="original-prompt"
            value={originalPrompt}
            onChange={(e) => setOriginalPrompt(e.target.value)}
            placeholder={t.placeholder}
            rows={4}
            className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800 dark:text-white transition-colors duration-200"
            disabled={!!currentRecord}
          />
        </div>
      </div>

      {/* 优化按钮 */}
      <div className="flex justify-center">
        <button
          onClick={handleOptimize}
          disabled={isOptimizing || !!currentRecord}
          className="bg-primary-500 hover:bg-primary-600 disabled:bg-gray-400 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-200 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          {isOptimizing ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{t.optimizing}</span>
            </>
          ) : (
            <span>{t.optimizeButton}</span>
          )}
        </button>
      </div>

      {/* 优化后的提示词显示区域 */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t.optimizedPrompt}
        </label>
        <div className="relative">
          <div
            className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg min-h-[120px] whitespace-pre-wrap"
          >
            {optimizedPrompt}
          </div>
          
          {/* 复制按钮 - 用户故事1验收条件3 */}
          {optimizedPrompt && optimizedPrompt !== t.defaultOptimizedPrompt && (
            <button
              onClick={handleCopy}
              className={getCopyButtonClass()}
              disabled={copyStatus !== 'idle'}
            >
              {getCopyButtonText()}
            </button>
          )}
        </div>
      </div>

      {/* 优化说明 */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 mt-0.5">
            <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="text-sm text-blue-700 dark:text-blue-300">
            <strong>{useSmartOptimization ? t.smartOptimization : t.basicOptimization}</strong>
            <br />
            {useSmartOptimization 
              ? state.language === 'zh' 
                ? '使用DeepSeek AI进行智能优化，提供更专业、更完整的提示词改进。' 
                : 'Uses DeepSeek AI for intelligent optimization, providing more professional and complete prompt improvements.'
              : state.language === 'zh'
                ? '基础优化模式：添加专家角色前缀和引用要求，提高提示词质量。'
                : 'Basic optimization: Adds expert role prefix and citation requirements to improve prompt quality.'
            }
          </div>
        </div>
      </div>
    </div>
  );
}