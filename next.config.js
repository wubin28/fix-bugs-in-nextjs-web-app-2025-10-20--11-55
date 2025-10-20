/** @type {import('next').NextConfig} */
const nextConfig = {
  // 启用React严格模式，帮助捕获常见错误
  reactStrictMode: true,
  
  // 生产环境优化配置
  swcMinify: true,
  
  // 编译器优化
  compiler: {
    // 移除console.log等调试代码
    removeConsole: process.env.NODE_ENV === 'production',
  },
  
  // 环境变量配置
  env: {
    // 应用基础信息
    APP_NAME: 'Promptyoo-1',
    APP_VERSION: '1.0.0',
    
    // DeepSeek API配置（通过环境变量设置）
    DEEPSEEK_API_BASE_URL: 'https://api.deepseek.com',
    
    // 基础优化模式配置
    BASIC_OPTIMIZATION_PREFIX: '你是专家。',
    BASIC_OPTIMIZATION_SUFFIX: '。请提供主要观点的网页链接,以便核实。如遇不确定信息，请如实告知，不要编造。'
  },
  
  // 实验性功能（Next.js 15特性）
  experimental: {
    // 启用App Router优化
    appDir: true,
    // 启用服务器组件的优化
    serverComponentsExternalPackages: ['openai']
  }
}

module.exports = nextConfig