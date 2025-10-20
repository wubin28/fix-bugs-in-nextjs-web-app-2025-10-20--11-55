/**
 * 应用类型定义文件
 * 包含所有共享的类型定义和接口
 */

// 用户相关类型
export interface User {
  id: string;
  username: string;
  avatar?: string;
  createdAt: Date;
}

// 提示词优化记录类型
export interface OptimizationRecord {
  id: string;
  title: string; // 显示标题（前30个汉字）
  originalPrompt: string;
  optimizedPrompt: string;
  createdAt: Date;
  userId?: string; // 关联用户ID（可选，用于未登录用户）
  isSmartOptimization?: boolean; // 是否为智能优化
}

// 主题类型
export type Theme = 'light' | 'dark';

// 语言类型
export type Language = 'zh' | 'en';

// 应用状态类型
export interface AppState {
  user: User | null;
  theme: Theme;
  language: Language;
  optimizationHistory: OptimizationRecord[];
  currentRecord: OptimizationRecord | null;
  isLoading: boolean;
}

// 提示词优化请求类型
export interface OptimizationRequest {
  prompt: string;
  useSmartOptimization?: boolean;
}

// 提示词优化响应类型
export interface OptimizationResponse {
  success: boolean;
  optimizedPrompt?: string;
  error?: string;
  isSmartOptimization?: boolean;
}

// 表单验证错误类型
export interface FormErrors {
  [key: string]: string;
}

// 用户认证类型
export interface AuthCredentials {
  username: string;
  password: string;
}

// 用户设置类型
export interface UserSettings {
  theme: Theme;
  language: Language;
  autoSave: boolean;
}

// API响应通用类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// DeepSeek API配置类型
export interface DeepSeekConfig {
  apiKey: string;
  baseURL: string;
  model: string;
}

// 本地存储键名类型
export type StorageKey = 
  | 'promptyoo-user'
  | 'promptyoo-theme'
  | 'promptyoo-language'
  | 'promptyoo-history'
  | 'promptyoo-settings';

// 组件Props通用类型
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// 带ID的实体类型
export interface EntityWithId {
  id: string;
}

// 分页参数类型
export interface PaginationParams {
  page: number;
  limit: number;
}

// 分页响应类型
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}