import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { ToastContainer, useToast } from './Toast';
import { createContext, useContext } from 'react';

interface LayoutProps {
  children: ReactNode;
}

interface NavigationItem {
  path: string;
  label: string;
  icon: string;
}

// ナビゲーションメニューの定義
const navigationItems: NavigationItem[] = [
  { path: '/', label: 'ダッシュボード', icon: '📊' },
  { path: '/devices', label: 'デバイス管理', icon: '💻' },
  { path: '/rentals', label: '貸出管理', icon: '📦' },
  { path: '/users', label: 'ユーザー管理', icon: '👥' },
  { path: '/logs', label: '操作ログ', icon: '📋' },
  { path: '/settings', label: '設定', icon: '⚙️' },
];

// トーストコンテキストの作成
const ToastContext = createContext<ReturnType<typeof useToast> | null>(null);

export const useToastContext = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToastContext must be used within a Layout component');
  }
  return context;
};

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const toast = useToast();

  // 現在のパスがナビゲーションアイテムとマッチするかチェック
  const isActivePath = (path: string): boolean => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <ToastContext.Provider value={toast}>
      <div className="min-h-screen bg-gray-50">
        {/* ヘッダー */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4">
            <h1 className="text-xl font-semibold text-gray-900">
              貸出デバイス管理システム
            </h1>
          </div>
        </header>

        <div className="flex">
          {/* サイドバーナビゲーション */}
          <nav className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-[calc(100vh-73px)]">
            <div className="p-4">
              <ul className="space-y-2">
                {navigationItems.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`
                        flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors
                        ${
                          isActivePath(item.path)
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        }
                      `}
                    >
                      <span className="mr-3 text-lg">{item.icon}</span>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          {/* メインコンテンツエリア */}
          <main className="flex-1 p-6">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>

        {/* トーストコンテナ */}
        <ToastContainer messages={toast.messages} onRemove={toast.removeToast} />
      </div>
    </ToastContext.Provider>
  );
}