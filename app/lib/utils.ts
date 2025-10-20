/**
 * 工具函数库
 * 包含应用中的通用工具函数
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * 合并CSS类名
 * 使用clsx和tailwind-merge合并类名，避免Tailwind CSS类冲突
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 生成唯一ID
 * 简单的UUID生成器，用于创建记录ID
 */
export function generateId(): string {
  return `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 格式化日期
 * 将Date对象格式化为易读的字符串
 */
export function formatDate(date: Date, options: Intl.DateTimeFormatOptions = {}): string {
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  
  return new Intl.DateTimeFormat('zh-CN', { ...defaultOptions, ...options }).format(date);
}

/**
 * 截取字符串（支持中英文）
 * 用于生成历史记录标题
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  
  // 处理中文字符，确保不会截断到汉字中间
  let result = '';
  let charCount = 0;
  
  for (let i = 0; i < text.length && charCount < maxLength; i++) {
    const char = text[i];
    result += char;
    
    // 中文字符算2个长度，其他字符算1个
    if (/[\u4e00-\u9fa5]/.test(char)) {
      charCount += 2;
    } else {
      charCount += 1;
    }
  }
  
  return result + (text.length > result.length ? '...' : '');
}

/**
 * 从提示词生成标题
 * 提取前30个汉字作为标题
 */
export function generateTitleFromPrompt(prompt: string): string {
  // 去除多余空格和换行
  const cleaned = prompt.replace(/\s+/g, ' ').trim();
  
  // 提取前30个汉字（汉字算2个字符）
  return truncateText(cleaned, 30);
}

/**
 * 基础提示词优化
 * 按照用户故事1的要求进行基础优化
 */
export function basicOptimize(prompt: string): string {
  if (!prompt.trim()) return prompt;
  
  const prefix = '你是专家。';
  const suffix = '。请提供主要观点的网页链接,以便核实。如遇不确定信息，请如实告知，不要编造。';
  
  return `${prefix}${prompt}${suffix}`;
}

/**
 * 复制文本到剪贴板
 * 现代浏览器的剪贴板API
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    // 降级方案：使用老式方法
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (fallbackErr) {
      console.error('复制到剪贴板失败:', fallbackErr);
      return false;
    }
  }
}

/**
 * 验证用户名
 * 简单的用户名验证规则
 */
export function validateUsername(username: string): boolean {
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
}

/**
 * 验证密码
 * 简单的密码验证规则
 */
export function validatePassword(password: string): boolean {
  return password.length >= 6;
}

/**
 * 深拷贝对象
 * 简单的深拷贝实现，用于状态管理
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime()) as T;
  if (obj instanceof Array) return obj.map(item => deepClone(item)) as T;
  
  const cloned = {} as T;
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }
  
  return cloned;
}

/**
 * 防抖函数
 * 用于优化频繁触发的事件
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * 节流函数
 * 用于限制函数的执行频率
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * 本地存储工具
 * 封装localStorage操作，支持类型安全
 */
export const storage = {
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },
  
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('存储数据失败:', error);
    }
  },
  
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('删除数据失败:', error);
    }
  },
  
  clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('清空存储失败:', error);
    }
  }
};

/**
 * 错误处理工具
 * 统一的错误处理函数
 */
export function handleError(error: unknown, context?: string): void {
  const errorMessage = error instanceof Error ? error.message : '未知错误';
  const fullMessage = context ? `[${context}] ${errorMessage}` : errorMessage;
  
  console.error(fullMessage);
  
  // 在实际应用中，这里可以集成错误报告服务
  // 如Sentry、Bugsnag等
}

/**
 * 生成默认头像
 * 基于用户名生成简单的头像URL
 */
export function generateAvatar(username: string): string {
  // 使用DiceBear API生成头像（免费服务）
  const seed = encodeURIComponent(username);
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&size=64&backgroundColor=b6e3f4,c0aede,d1d4f9`;
}

/**
 * 检测是否为移动设备
 * 简单的用户代理检测
 */
export function isMobileDevice(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

/**
 * 格式化文件大小
 * 将字节数转换为易读的大小字符串
 */
export function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(1)} ${units[unitIndex]}`;
}