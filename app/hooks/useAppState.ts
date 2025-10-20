/**
 * 应用状态管理Hook
 * 使用React Context和useReducer管理全局状态
 */

'use client';

import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AppState, User, OptimizationRecord, Theme, Language } from '@/types';
import { storage, generateId, generateAvatar } from '@/lib/utils';

// 初始状态
const initialState: AppState = {
  user: null,
  theme: 'light',
  language: 'zh',
  optimizationHistory: [],
  currentRecord: null,
  isLoading: false,
};

// Action类型定义
type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_THEME'; payload: Theme }
  | { type: 'SET_LANGUAGE'; payload: Language }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'ADD_OPTIMIZATION_RECORD'; payload: OptimizationRecord }
  | { type: 'SET_CURRENT_RECORD'; payload: OptimizationRecord | null }
  | { type: 'UPDATE_RECORD_TITLE'; payload: { id: string; title: string } }
  | { type: 'DELETE_RECORD'; payload: string }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'LOAD_STATE'; payload: Partial<AppState> };

// Reducer函数
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };

    case 'SET_THEME':
      return {
        ...state,
        theme: action.payload,
      };

    case 'SET_LANGUAGE':
      return {
        ...state,
        language: action.payload,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'ADD_OPTIMIZATION_RECORD':
      const newHistory = [action.payload, ...state.optimizationHistory];
      return {
        ...state,
        optimizationHistory: newHistory,
        currentRecord: action.payload,
      };

    case 'SET_CURRENT_RECORD':
      return {
        ...state,
        currentRecord: action.payload,
      };

    case 'UPDATE_RECORD_TITLE':
      const updatedHistory = state.optimizationHistory.map(record =>
        record.id === action.payload.id
          ? { ...record, title: action.payload.title }
          : record
      );
      return {
        ...state,
        optimizationHistory: updatedHistory,
        currentRecord: state.currentRecord?.id === action.payload.id
          ? { ...state.currentRecord, title: action.payload.title }
          : state.currentRecord,
      };

    case 'DELETE_RECORD':
      const filteredHistory = state.optimizationHistory.filter(
        record => record.id !== action.payload
      );
      return {
        ...state,
        optimizationHistory: filteredHistory,
        currentRecord: state.currentRecord?.id === action.payload
          ? null
          : state.currentRecord,
      };

    case 'CLEAR_HISTORY':
      return {
        ...state,
        optimizationHistory: [],
        currentRecord: null,
      };

    case 'LOAD_STATE':
      return {
        ...state,
        ...action.payload,
      };

    default:
      return state;
  }
}

// Context创建
const AppStateContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

// Provider组件
interface AppStateProviderProps {
  children: ReactNode;
}

export function AppStateProvider({ children }: AppStateProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // 初始化时从本地存储加载数据
  useEffect(() => {
    const savedTheme = storage.get<Theme>('promptyoo-theme');
    const savedLanguage = storage.get<Language>('promptyoo-language');
    const savedUser = storage.get<User>('promptyoo-user');
    const savedHistory = storage.get<OptimizationRecord[]>('promptyoo-history');

    dispatch({
      type: 'LOAD_STATE',
      payload: {
        theme: savedTheme || 'light',
        language: savedLanguage || 'zh',
        user: savedUser || null,
        optimizationHistory: savedHistory || [],
      },
    });
  }, []);

  // 状态变化时保存到本地存储
  useEffect(() => {
    storage.set('promptyoo-theme', state.theme);
    storage.set('promptyoo-language', state.language);
    if (state.user) {
      storage.set('promptyoo-user', state.user);
    }
    if (state.optimizationHistory.length > 0) {
      storage.set('promptyoo-history', state.optimizationHistory);
    }
  }, [state.theme, state.language, state.user, state.optimizationHistory]);

  return (
    <AppStateContext.Provider value={{ state, dispatch }}>
      {children}
    </AppStateContext.Provider>
  );
}

// 自定义Hook
function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}

// 派生状态和动作
function useAppActions() {
  const { state, dispatch } = useAppState();

  return {
    // 用户相关动作
    setUser: (user: User | null) => dispatch({ type: 'SET_USER', payload: user }),
    
    // 主题相关动作
    setTheme: (theme: Theme) => dispatch({ type: 'SET_THEME', payload: theme }),
    toggleTheme: () => dispatch({
      type: 'SET_THEME',
      payload: state.theme === 'light' ? 'dark' : 'light',
    }),
    
    // 语言相关动作
    setLanguage: (language: Language) => dispatch({ 
      type: 'SET_LANGUAGE', 
      payload: language 
    }),
    toggleLanguage: () => dispatch({
      type: 'SET_LANGUAGE',
      payload: state.language === 'zh' ? 'en' : 'zh',
    }),
    
    // 加载状态
    setLoading: (loading: boolean) => dispatch({ 
      type: 'SET_LOADING', 
      payload: loading 
    }),
    
    // 优化记录相关动作
    addOptimizationRecord: (
      originalPrompt: string, 
      optimizedPrompt: string, 
      isSmartOptimization = false
    ) => {
      const record: OptimizationRecord = {
        id: generateId(),
        title: originalPrompt.substring(0, 30), // 前30个字符作为标题
        originalPrompt,
        optimizedPrompt,
        createdAt: new Date(),
        userId: state.user?.id,
        isSmartOptimization,
      };
      dispatch({ type: 'ADD_OPTIMIZATION_RECORD', payload: record });
      return record;
    },
    
    setCurrentRecord: (record: OptimizationRecord | null) => 
      dispatch({ type: 'SET_CURRENT_RECORD', payload: record }),
    
    updateRecordTitle: (id: string, title: string) => {
      if (title.trim()) {
        dispatch({ type: 'UPDATE_RECORD_TITLE', payload: { id, title } });
      }
    },
    
    deleteRecord: (id: string) => dispatch({ type: 'DELETE_RECORD', payload: id }),
    
    clearHistory: () => dispatch({ type: 'CLEAR_HISTORY' }),
    
    // 用户认证动作
    login: (username: string, password: string) => {
      // 简化实现：直接创建用户
      const user: User = {
        id: generateId(),
        username,
        avatar: generateAvatar(username),
        createdAt: new Date(),
      };
      dispatch({ type: 'SET_USER', payload: user });
      return user;
    },
    
    register: (username: string, password: string) => {
      // 简化实现：与登录相同
      const user: User = {
        id: generateId(),
        username,
        avatar: generateAvatar(username),
        createdAt: new Date(),
      };
      dispatch({ type: 'SET_USER', payload: user });
      return user;
    },
    
    logout: () => {
      dispatch({ type: 'SET_USER', payload: null });
      dispatch({ type: 'CLEAR_HISTORY' });
      storage.remove('promptyoo-user');
      storage.remove('promptyoo-history');
    },
    
    // 获取特定用户的记录
    getUserRecords: () => {
      if (!state.user) return [];
      return state.optimizationHistory.filter(
        record => record.userId === state.user?.id
      );
    },
    
    // 获取今日记录
    getTodayRecords: () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      return state.optimizationHistory.filter(record => {
        const recordDate = new Date(record.createdAt);
        recordDate.setHours(0, 0, 0, 0);
        return recordDate.getTime() === today.getTime();
      });
    },
  };
}

export { useAppState, useAppActions };