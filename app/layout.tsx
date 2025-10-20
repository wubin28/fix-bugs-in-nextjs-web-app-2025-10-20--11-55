/**
 * 根布局组件
 * 提供应用的全局结构和样式
 */

import { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AppStateProvider } from '@/hooks/useAppState';
import './globals.css';

// 加载Inter字体
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

// 应用元数据
export const metadata: Metadata = {
  title: {
    default: 'Promptyoo-1 - AI提示词优化工具',
    template: '%s | Promptyoo-1',
  },
  description: '专业的AI提示词优化工具，帮助您获得更好的AI对话体验。支持基础优化和DeepSeek智能优化。',
  keywords: ['AI', '提示词优化', 'DeepSeek', 'Next.js', 'React'],
  authors: [{ name: 'Promptyoo Team' }],
  creator: 'Promptyoo Team',
  publisher: 'Promptyoo Team',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('http://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    url: 'http://localhost:3000',
    title: 'Promptyoo-1 - AI提示词优化工具',
    description: '专业的AI提示词优化工具，帮助您获得更好的AI对话体验。',
    siteName: 'Promptyoo-1',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Promptyoo-1 - AI提示词优化工具',
    description: '专业的AI提示词优化工具，帮助您获得更好的AI对话体验。',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

// 根布局接口
interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="zh" className={`${inter.variable} scroll-smooth`} suppressHydrationWarning>
      <head>
        {/* 移动端视口配置 */}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        
        {/* 主题颜色 */}
        <meta name="theme-color" content="#3b82f6" />
        
        {/* PWA相关 */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        
        {/* 预加载关键资源 */}
        <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      
      <body className={`font-sans antialiased bg-background text-foreground min-h-screen`}>
        {/* 应用状态提供者 */}
        <AppStateProvider>
          {/* 主要内容区域 */}
          <main className="min-h-screen flex flex-col">
            {children}
          </main>
          
          {/* 全局加载指示器 */}
          <div id="global-loading" className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm transition-opacity duration-300 opacity-0 pointer-events-none">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
          
          {/* 全局Toast容器 */}
          <div id="toast-container" className="fixed top-4 right-4 z-50 flex flex-col gap-2"></div>
        </AppStateProvider>
        
        {/* 防止Flash of Unstyled Content (FOUC) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // 防止FOUC
              (function() {
                try {
                  var theme = localStorage.getItem('promptyoo-theme');
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </body>
    </html>
  );
}