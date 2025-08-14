import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { ToastContainer, useToast } from './Toast';
import { createContext, useContext, useState } from 'react';
import { usePermissions } from '../hooks/usePermissions';
import type { UserRole } from '../types';
import { getRoleDisplayName } from '../utils/userUtils';

interface LayoutProps {
  children: ReactNode;
}

interface NavigationItem {
  path: string;
  label: string;
  icon: string;
  permission?: () => boolean; // 権限チェック関数（オプション）
}

// ナビゲーションメニューの定義ファクトリ
const createNavigationItems = (permissions: ReturnType<typeof usePermissions>): NavigationItem[] => [
  { path: '/', label: 'ダッシュボード', icon: '📊' },
  { 
    path: '/devices', 
    label: 'デバイス管理', 
    icon: '💻',
    permission: () => permissions.canViewDevices()
  },
  { 
    path: '/rentals', 
    label: '貸出管理', 
    icon: '📦',
    permission: () => permissions.canViewAllRentals() || permissions.canViewOwnRentals()
  },
  { 
    path: '/users', 
    label: '社員管理', 
    icon: '👥',
    permission: () => permissions.canViewUsers()
  },
  { 
    path: '/logs', 
    label: '操作ログ', 
    icon: '📋',
    permission: () => permissions.canViewLogs()
  },
  { 
    path: '/settings', 
    label: '設定', 
    icon: '⚙️',
    permission: () => permissions.canManageSettings()
  },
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
  const permissions = usePermissions();
  const [showRoleSwitch, setShowRoleSwitch] = useState(false);
  
  const navigationItems = createNavigationItems(permissions);
  
  // 権限レベル切り替えハンドラー（プロトタイプ用）
  const handleRoleSwitch = (role: UserRole) => {
    permissions.switchUserRole(role);
    setShowRoleSwitch(false);
    toast.addToast('success', `権限レベルを「${getRoleDisplayName(role)}」に変更しました`);
  };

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
              {/* 権限レベル表示・切り替え（プロトタイプ用） */}
              <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">現在の権限レベル</div>
                <button
                  onClick={() => setShowRoleSwitch(!showRoleSwitch)}
                  className="w-full text-left text-sm font-medium text-gray-700 hover:text-gray-900 flex items-center justify-between"
                >
                  <span>{getRoleDisplayName(permissions.currentUserRole)}</span>
                  <span className="text-xs">▼</span>
                </button>
                
                {showRoleSwitch && (
                  <div className="mt-2 space-y-1">
                    <button
                      onClick={() => handleRoleSwitch('general_user')}
                      className="w-full text-left px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded"
                    >
                      一般ユーザー
                    </button>
                    <button
                      onClick={() => handleRoleSwitch('department_manager')}
                      className="w-full text-left px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded"
                    >
                      管理部門担当者
                    </button>
                    <button
                      onClick={() => handleRoleSwitch('system_admin')}
                      className="w-full text-left px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded"
                    >
                      システム管理者
                    </button>
                  </div>
                )}
              </div>
              
              <ul className="space-y-2">
                {navigationItems
                  .filter(item => !item.permission || item.permission())
                  .map((item) => (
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
                  ))
                }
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