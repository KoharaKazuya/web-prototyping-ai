import { useState, useEffect, useCallback } from 'react';
import type { User, UserFormData, Department, UserRole, UserStatus, PaginatedResponse, UserStats } from '../types';

const STORAGE_KEY = 'device-rental-users';
const ITEMS_PER_PAGE = 20;

// ユーザー検索・フィルター用の型
interface UserFilters {
  search: string;
  department?: Department;
  role?: UserRole;
  status?: UserStatus;
}

// ユーザーソート用の型
interface UserSort {
  field: keyof User;
  order: 'asc' | 'desc';
}

// モックデータの生成
const generateMockUsers = (): User[] => {
  const now = new Date().toISOString();
  const users: User[] = [
    {
      id: '1',
      firstName: '太郎',
      lastName: '田中',
      email: 'tanaka.taro@company.com',
      employeeId: 'EMP001',
      department: 'development',
      position: 'senior',
      role: 'general_user',
      status: 'active',
      joinDate: '2022-04-01',
      notes: 'フロントエンド開発チーム',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '2',
      firstName: '花子',
      lastName: '佐藤',
      email: 'sato.hanako@company.com',
      employeeId: 'EMP002',
      department: 'sales',
      position: 'manager',
      role: 'department_manager',
      status: 'active',
      joinDate: '2021-03-15',
      notes: '営業第1部マネージャー',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '3',
      firstName: '次郎',
      lastName: '鈴木',
      email: 'suzuki.jiro@company.com',
      employeeId: 'EMP003',
      department: 'marketing',
      position: 'member',
      role: 'general_user',
      status: 'active',
      joinDate: '2023-01-10',
      notes: 'デジタルマーケティング担当',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '4',
      firstName: '美咲',
      lastName: '高橋',
      email: 'takahashi.misaki@company.com',
      employeeId: 'EMP004',
      department: 'hr',
      position: 'section_chief',
      role: 'department_manager',
      status: 'active',
      joinDate: '2020-07-01',
      notes: '人事部採用担当',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '5',
      firstName: '健一',
      lastName: '伊藤',
      email: 'ito.kenichi@company.com',
      employeeId: 'EMP005',
      department: 'development',
      position: 'member',
      role: 'general_user',
      status: 'active',
      joinDate: '2023-04-01',
      notes: 'バックエンド開発チーム新人',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '6',
      firstName: '麻衣',
      lastName: '渡辺',
      email: 'watanabe.mai@company.com',
      employeeId: 'EMP006',
      department: 'general_affairs',
      position: 'member',
      role: 'general_user',
      status: 'active',
      joinDate: '2022-10-01',
      notes: '総務部庶務担当',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '7',
      firstName: '雄太',
      lastName: '山田',
      email: 'yamada.yuta@company.com',
      employeeId: 'EMP007',
      department: 'finance',
      position: 'senior',
      role: 'general_user',
      status: 'active',
      joinDate: '2021-08-15',
      notes: '経理部主任',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '8',
      firstName: '智子',
      lastName: '中村',
      email: 'nakamura.tomoko@company.com',
      employeeId: 'EMP008',
      department: 'sales',
      position: 'member',
      role: 'general_user',
      status: 'active',
      joinDate: '2023-07-01',
      notes: '営業第2部新人',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '9',
      firstName: '博之',
      lastName: '小林',
      email: 'kobayashi.hiroyuki@company.com',
      employeeId: 'EMP009',
      department: 'development',
      position: 'department_head',
      role: 'system_admin',
      status: 'active',
      joinDate: '2019-04-01',
      notes: '開発部部長',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '10',
      firstName: '優子',
      lastName: '加藤',
      email: 'kato.yuko@company.com',
      employeeId: 'EMP010',
      department: 'marketing',
      position: 'senior',
      role: 'general_user',
      status: 'inactive',
      joinDate: '2020-11-01',
      notes: '産休中',
      createdAt: now,
      updatedAt: now,
    },
  ];
  return users;
};

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // localStorageからデータを読み込む
  const loadUsers = useCallback(() => {
    try {
      setLoading(true);
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUsers(JSON.parse(stored));
      } else {
        // 初回起動時はモックデータを設定
        const mockUsers = generateMockUsers();
        setUsers(mockUsers);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mockUsers));
      }
    } catch (err) {
      setError('ユーザーデータの読み込みに失敗しました');
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // localStorageにデータを保存する
  const saveUsers = useCallback((newUsers: User[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newUsers));
      setUsers(newUsers);
    } catch (err) {
      setError('ユーザーデータの保存に失敗しました');
      console.error('Failed to save users:', err);
    }
  }, []);

  // メールアドレスの重複チェック
  const isEmailDuplicate = useCallback((email: string, excludeId?: string): boolean => {
    try {
      return users.some(user => 
        user.email.toLowerCase() === email.toLowerCase() && 
        (!excludeId || user.id !== excludeId)
      );
    } catch (err) {
      console.error('Failed to check email duplicate:', err);
      return false;
    }
  }, [users]);

  // 社員IDの重複チェック
  const isEmployeeIdDuplicate = useCallback((employeeId: string, excludeId?: string): boolean => {
    try {
      if (!employeeId) return false;
      return users.some(user => 
        user.employeeId === employeeId && 
        (!excludeId || user.id !== excludeId)
      );
    } catch (err) {
      console.error('Failed to check employee ID duplicate:', err);
      return false;
    }
  }, [users]);

  // 新規ユーザー作成
  const createUser = useCallback(async (data: UserFormData): Promise<User> => {
    try {
      // メールアドレスの重複チェック
      if (isEmailDuplicate(data.email)) {
        throw new Error('このメールアドレスは既に使用されています');
      }

      // 社員IDの重複チェック
      if (data.employeeId && isEmployeeIdDuplicate(data.employeeId)) {
        throw new Error('この社員IDは既に使用されています');
      }

      const now = new Date().toISOString();
      const newUser: User = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...data,
        status: 'active', // 新規作成時は有効
        createdAt: now,
        updatedAt: now,
      };
      
      const updatedUsers = [...users, newUser];
      saveUsers(updatedUsers);
      return newUser;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'ユーザーの作成に失敗しました';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [users, saveUsers, isEmailDuplicate, isEmployeeIdDuplicate]);

  // ユーザー更新
  const updateUser = useCallback(async (id: string, data: Partial<UserFormData>): Promise<User | null> => {
    try {
      const userIndex = users.findIndex(u => u.id === id);
      if (userIndex === -1) {
        setError('更新対象のユーザーが見つかりません');
        return null;
      }

      // メールアドレスの重複チェック（更新対象のユーザーは除外）
      if (data.email && isEmailDuplicate(data.email, id)) {
        throw new Error('このメールアドレスは既に使用されています');
      }

      // 社員IDの重複チェック（更新対象のユーザーは除外）
      if (data.employeeId && isEmployeeIdDuplicate(data.employeeId, id)) {
        throw new Error('この社員IDは既に使用されています');
      }

      const updatedUser: User = {
        ...users[userIndex],
        ...data,
        updatedAt: new Date().toISOString(),
      };

      const updatedUsers = [...users];
      updatedUsers[userIndex] = updatedUser;
      saveUsers(updatedUsers);
      return updatedUser;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'ユーザーの更新に失敗しました';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [users, saveUsers, isEmailDuplicate, isEmployeeIdDuplicate]);

  // ユーザー削除
  const deleteUser = useCallback(async (id: string, physicalDelete: boolean = false): Promise<boolean> => {
    try {
      const user = users.find(u => u.id === id);
      if (!user) {
        setError('削除対象のユーザーが見つかりません');
        return false;
      }

      // システム管理者の削除は制限
      if (user.role === 'system_admin') {
        setError('システム管理者は削除できません');
        return false;
      }

      // TODO: 実際のAPI接続時に貸出情報との整合性チェック
      // 現在貸出中のデバイスがある場合は削除を制限
      const activeRentalsKey = 'device-rental-rentals';
      const rentalsData = localStorage.getItem(activeRentalsKey);
      if (rentalsData) {
        const rentals = JSON.parse(rentalsData);
        const activeRentals = rentals.filter((rental: any) => 
          rental.userId === id && rental.status === 'active'
        );
        if (activeRentals.length > 0) {
          setError('貸出中のデバイスがあるため削除できません。先に返却処理を行ってください。');
          return false;
        }
      }

      if (physicalDelete) {
        // 物理削除：データから完全に削除
        const updatedUsers = users.filter(u => u.id !== id);
        saveUsers(updatedUsers);
      } else {
        // 論理削除：ステータスを'retired'に変更
        const updatedUsers = users.map(u => 
          u.id === id 
            ? { ...u, status: 'retired' as UserStatus, updatedAt: new Date().toISOString() }
            : u
        );
        saveUsers(updatedUsers);
      }

      return true;
    } catch (err) {
      setError('ユーザーの削除に失敗しました');
      console.error('Failed to delete user:', err);
      return false;
    }
  }, [users, saveUsers]);

  // ユーザー検索とフィルタリング
  const getFilteredUsers = useCallback((
    filters: UserFilters,
    sort: UserSort,
    page: number = 1
  ): PaginatedResponse<User> => {
    let filtered = [...users];

    // 検索フィルター
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(user => 
        user.firstName.toLowerCase().includes(searchLower) ||
        user.lastName.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.employeeId?.toLowerCase().includes(searchLower)
      );
    }

    // 部署フィルター
    if (filters.department) {
      filtered = filtered.filter(user => user.department === filters.department);
    }

    // 権限レベルフィルター
    if (filters.role) {
      filtered = filtered.filter(user => user.role === filters.role);
    }

    // ステータスフィルター
    if (filters.status) {
      filtered = filtered.filter(user => user.status === filters.status);
    }

    // ソート
    filtered.sort((a, b) => {
      const aValue = a[sort.field];
      const bValue = b[sort.field];
      
      // undefinedやnullの場合の処理
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;
      if (aValue === bValue) return 0;
      
      const comparison = aValue < bValue ? -1 : 1;
      return sort.order === 'asc' ? comparison : -comparison;
    });

    // ページネーション
    const total = filtered.length;
    const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
    const start = (page - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    const data = filtered.slice(start, end);

    return {
      data,
      total,
      page,
      limit: ITEMS_PER_PAGE,
      totalPages,
    };
  }, [users]);

  // IDでユーザーを取得
  const getUserById = useCallback((id: string): User | null => {
    return users.find(user => user.id === id) || null;
  }, [users]);

  // アクティブなユーザー一覧を取得
  const getActiveUsers = useCallback((): User[] => {
    return users.filter(user => user.status === 'active');
  }, [users]);

  // ユーザー統計情報を取得
  const getUserStats = useCallback((): UserStats => {
    try {
      const stats: UserStats = {
        total: users.length,
        byStatus: {
          active: 0,
          inactive: 0,
          retired: 0,
        },
        byDepartment: {
          sales: 0,
          development: 0,
          marketing: 0,
          hr: 0,
          general_affairs: 0,
          finance: 0,
          other: 0,
        },
        byRole: {
          general_user: 0,
          department_manager: 0,
          system_admin: 0,
        },
        withActiveRentals: 0,
      };

      // ステータス別、部署別、権限別の集計
      users.forEach(user => {
        stats.byStatus[user.status]++;
        stats.byDepartment[user.department]++;
        stats.byRole[user.role]++;
      });

      // TODO: 実際のAPI接続時に貸出情報との連携
      // 現在貸出中のユーザー数を取得
      const activeRentalsKey = 'device-rental-rentals';
      const rentalsData = localStorage.getItem(activeRentalsKey);
      if (rentalsData) {
        const rentals = JSON.parse(rentalsData);
        const activeUserIds = new Set(
          rentals
            .filter((rental: any) => rental.status === 'active')
            .map((rental: any) => rental.userId)
        );
        stats.withActiveRentals = activeUserIds.size;
      }

      return stats;
    } catch (err) {
      console.error('Failed to get user stats:', err);
      return {
        total: 0,
        byStatus: { active: 0, inactive: 0, retired: 0 },
        byDepartment: { sales: 0, development: 0, marketing: 0, hr: 0, general_affairs: 0, finance: 0, other: 0 },
        byRole: { general_user: 0, department_manager: 0, system_admin: 0 },
        withActiveRentals: 0,
      };
    }
  }, [users]);

  // 初期化
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return {
    users,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
    getFilteredUsers,
    getUserById,
    getActiveUsers,
    isEmailDuplicate,
    isEmployeeIdDuplicate,
    getUserStats,
    refreshUsers: loadUsers,
  };
};

// 型をエクスポート
export type { UserFilters, UserSort };