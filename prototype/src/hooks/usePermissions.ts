import { useState, useEffect, useCallback } from 'react';
import type { 
  UserRole, 
  Permission, 
  RolePermissions, 
  PermissionConfig,
  TemporaryPermission,
  TemporaryPermissionFormData,
  DepartmentPermission,
  DepartmentAccessLevel,
  DepartmentInfo
} from '../types';

// システムの権限定義
const SYSTEM_PERMISSIONS: RolePermissions[] = [
  {
    role: 'general_user',
    permissions: [
      {
        resource: 'rentals',
        actions: ['read_own', 'create_own'], // 自分の貸出のみ閲覧・作成可能
      },
      {
        resource: 'devices',
        actions: ['read'], // デバイス一覧の閲覧のみ
      },
      {
        resource: 'users',
        actions: ['read_basic'], // 基本的なユーザー情報の閲覧のみ
      },
      {
        resource: 'departments',
        actions: ['read'], // 部門情報の閲覧のみ
      },
    ],
  },
  {
    role: 'department_manager',
    permissions: [
      {
        resource: 'rentals',
        actions: ['read', 'create', 'update', 'approve', 'return'], // 貸出管理
      },
      {
        resource: 'devices',
        actions: ['read', 'create', 'update', 'delete'], // デバイス管理
      },
      {
        resource: 'users',
        actions: ['read'], // ユーザー情報の閲覧（編集は不可）
      },
      {
        resource: 'logs',
        actions: ['read'], // ログの閲覧
      },
      {
        resource: 'departments',
        actions: ['read', 'update'], // 所属部門の管理
      },
      {
        resource: 'permissions',
        actions: ['read'], // 権限設定の閲覧
      },
    ],
  },
  {
    role: 'system_admin',
    permissions: [
      {
        resource: 'rentals',
        actions: ['read', 'create', 'update', 'delete', 'approve', 'return'], // 全権限
      },
      {
        resource: 'devices',
        actions: ['read', 'create', 'update', 'delete'], // 全権限
      },
      {
        resource: 'users',
        actions: ['read', 'create', 'update', 'delete'], // 全権限
      },
      {
        resource: 'logs',
        actions: ['read', 'create', 'delete'], // ログ管理
      },
      {
        resource: 'settings',
        actions: ['read', 'update'], // 設定管理
      },
      {
        resource: 'labels',
        actions: ['read', 'create', 'update', 'delete'], // ラベル管理
      },
      {
        resource: 'departments',
        actions: ['read', 'create', 'update', 'delete'], // 部門管理
      },
      {
        resource: 'permissions',
        actions: ['read', 'create', 'update', 'delete', 'grant', 'revoke'], // 権限管理
      },
    ],
  },
];

// 現在のユーザー情報（プロトタイプではモック）
const getCurrentUserRole = (): UserRole => {
  // プロトタイプでは localStorage から取得
  const stored = localStorage.getItem('current-user-role');
  return (stored as UserRole) || 'general_user';
};

const setCurrentUserRole = (role: UserRole): void => {
  localStorage.setItem('current-user-role', role);
};

export const usePermissions = () => {
  const [currentUserRole, setCurrentUserRoleState] = useState<UserRole>(getCurrentUserRole());
  const [loading, setLoading] = useState(false);

  // 現在のユーザーの権限を取得
  const getCurrentUserPermissions = useCallback((): Permission[] => {
    const rolePermissions = SYSTEM_PERMISSIONS.find(rp => rp.role === currentUserRole);
    return rolePermissions?.permissions || [];
  }, [currentUserRole]);

  // 特定のリソースとアクションに対する権限をチェック
  const hasPermission = useCallback((resource: string, action: string): boolean => {
    const permissions = getCurrentUserPermissions();
    const resourcePermission = permissions.find(p => p.resource === resource);
    return resourcePermission?.actions.includes(action) || false;
  }, [getCurrentUserPermissions]);

  // 複数のアクションのいずれかに権限があるかチェック
  const hasAnyPermission = useCallback((resource: string, actions: string[]): boolean => {
    return actions.some(action => hasPermission(resource, action));
  }, [hasPermission]);

  // すべてのアクションに権限があるかチェック
  const hasAllPermissions = useCallback((resource: string, actions: string[]): boolean => {
    return actions.every(action => hasPermission(resource, action));
  }, [hasPermission]);

  // 現在のユーザーロールを変更（プロトタイプ用）
  const switchUserRole = useCallback((role: UserRole): void => {
    setCurrentUserRole(role);
    setCurrentUserRoleState(role);
  }, []);

  // リソース別の権限一覧を取得
  const getResourcePermissions = useCallback((resource: string): string[] => {
    const permissions = getCurrentUserPermissions();
    const resourcePermission = permissions.find(p => p.resource === resource);
    return resourcePermission?.actions || [];
  }, [getCurrentUserPermissions]);

  // 権限レベルの表示名を取得
  const getRoleDisplayName = useCallback((role: UserRole): string => {
    switch (role) {
      case 'general_user':
        return '一般ユーザー';
      case 'department_manager':
        return '管理部門担当者';
      case 'system_admin':
        return 'システム管理者';
      default:
        return role;
    }
  }, []);

  // 現在のユーザーが管理者権限を持っているかチェック
  const isManager = useCallback((): boolean => {
    return currentUserRole === 'department_manager' || currentUserRole === 'system_admin';
  }, [currentUserRole]);

  // 現在のユーザーがシステム管理者かチェック
  const isSystemAdmin = useCallback((): boolean => {
    return currentUserRole === 'system_admin';
  }, [currentUserRole]);

  // UIコンポーネント用の権限チェック関数群
  const canManageUsers = useCallback((): boolean => {
    return hasAnyPermission('users', ['create', 'update', 'delete']);
  }, [hasAnyPermission]);

  const canViewUsers = useCallback((): boolean => {
    return hasPermission('users', 'read') || hasPermission('users', 'read_basic');
  }, [hasPermission]);

  const canCreateUsers = useCallback((): boolean => {
    return hasPermission('users', 'create');
  }, [hasPermission]);

  const canUpdateUsers = useCallback((): boolean => {
    return hasPermission('users', 'update');
  }, [hasPermission]);

  const canDeleteUsers = useCallback((): boolean => {
    return hasPermission('users', 'delete');
  }, [hasPermission]);

  const canManageDevices = useCallback((): boolean => {
    return hasAnyPermission('devices', ['create', 'update', 'delete']);
  }, [hasAnyPermission]);

  const canViewDevices = useCallback((): boolean => {
    return hasPermission('devices', 'read');
  }, [hasPermission]);

  const canManageRentals = useCallback((): boolean => {
    return hasAnyPermission('rentals', ['approve', 'return', 'update', 'delete']);
  }, [hasAnyPermission]);

  const canViewAllRentals = useCallback((): boolean => {
    return hasPermission('rentals', 'read');
  }, [hasPermission]);

  const canViewOwnRentals = useCallback((): boolean => {
    return hasPermission('rentals', 'read_own') || hasPermission('rentals', 'read');
  }, [hasPermission]);

  const canManageLabels = useCallback((): boolean => {
    return hasAnyPermission('labels', ['create', 'update', 'delete']);
  }, [hasAnyPermission]);

  const canViewLogs = useCallback((): boolean => {
    return hasPermission('logs', 'read');
  }, [hasPermission]);

  const canManageSettings = useCallback((): boolean => {
    return hasPermission('settings', 'update');
  }, [hasPermission]);

  const canManageDepartments = useCallback((): boolean => {
    return hasAnyPermission('departments', ['create', 'update', 'delete']);
  }, [hasAnyPermission]);

  const canViewDepartments = useCallback((): boolean => {
    return hasPermission('departments', 'read');
  }, [hasPermission]);

  const canManagePermissions = useCallback((): boolean => {
    return hasAnyPermission('permissions', ['create', 'update', 'delete', 'grant', 'revoke']);
  }, [hasAnyPermission]);

  const canGrantPermissions = useCallback((): boolean => {
    return hasPermission('permissions', 'grant');
  }, [hasPermission]);

  const canRevokePermissions = useCallback((): boolean => {
    return hasPermission('permissions', 'revoke');
  }, [hasPermission]);

  // 削除操作の確認が必要かチェック
  const requiresDeleteConfirmation = useCallback((resource: string): boolean => {
    // システム管理者以外は削除操作に確認が必要
    return !isSystemAdmin();
  }, [isSystemAdmin]);

  // 初期化
  useEffect(() => {
    setLoading(false);
  }, []);

  return {
    // 基本情報
    currentUserRole,
    loading,
    
    // 権限チェック
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    getCurrentUserPermissions,
    getResourcePermissions,
    
    // ロール管理
    switchUserRole,
    getRoleDisplayName,
    isManager,
    isSystemAdmin,
    
    // UI用権限チェック
    canManageUsers,
    canViewUsers,
    canCreateUsers,
    canUpdateUsers,
    canDeleteUsers,
    canManageDevices,
    canViewDevices,
    canManageRentals,
    canViewAllRentals,
    canViewOwnRentals,
    canManageLabels,
    canViewLogs,
    canManageSettings,
    canManageDepartments,
    canViewDepartments,
    canManagePermissions,
    canGrantPermissions,
    canRevokePermissions,
    
    // その他
    requiresDeleteConfirmation,
  };
};

// 権限チェック用のユーティリティ関数
export const checkPermission = (userRole: UserRole, resource: string, action: string): boolean => {
  const rolePermissions = SYSTEM_PERMISSIONS.find(rp => rp.role === userRole);
  if (!rolePermissions) return false;
  
  const resourcePermission = rolePermissions.permissions.find(p => p.resource === resource);
  return resourcePermission?.actions.includes(action) || false;
};

// すべての権限定義を取得
export const getAllPermissions = (): RolePermissions[] => {
  return SYSTEM_PERMISSIONS;
};

// 型をエクスポート
export type { Permission, RolePermissions };