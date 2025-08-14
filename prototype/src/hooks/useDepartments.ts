import { useState, useEffect, useCallback } from 'react';
import type { 
  DepartmentInfo, 
  DepartmentHierarchy, 
  DepartmentFormData, 
  DepartmentFilters,
  User 
} from '../types';

// モックデータ - 実際の企業組織を想定
const MOCK_DEPARTMENTS: DepartmentInfo[] = [
  {
    id: 'dept-001',
    name: '本社',
    code: 'HQ',
    description: '本社機能',
    parentId: undefined,
    managerId: 'user-001',
    memberCount: 50,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-002',
    name: '営業本部',
    code: 'SALES',
    description: '営業・マーケティング統括',
    parentId: 'dept-001',
    managerId: 'user-002',
    memberCount: 25,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-003',
    name: '営業部',
    code: 'SALES-DIV',
    description: '営業担当部署',
    parentId: 'dept-002',
    managerId: 'user-003',
    memberCount: 15,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-004',
    name: 'マーケティング部',
    code: 'MKT',
    description: 'マーケティング・広報担当',
    parentId: 'dept-002',
    managerId: 'user-004',
    memberCount: 10,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-005',
    name: '技術本部',
    code: 'TECH',
    description: '技術開発統括',
    parentId: 'dept-001',
    managerId: 'user-005',
    memberCount: 40,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-006',
    name: '開発部',
    code: 'DEV',
    description: 'ソフトウェア開発',
    parentId: 'dept-005',
    managerId: 'user-006',
    memberCount: 25,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-007',
    name: 'QA部',
    code: 'QA',
    description: '品質保証・テスト',
    parentId: 'dept-005',
    managerId: 'user-007',
    memberCount: 8,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-008',
    name: 'インフラ部',
    code: 'INFRA',
    description: 'システムインフラ・運用',
    parentId: 'dept-005',
    managerId: 'user-008',
    memberCount: 7,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-009',
    name: '管理本部',
    code: 'ADMIN',
    description: '管理業務統括',
    parentId: 'dept-001',
    managerId: 'user-009',
    memberCount: 20,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-010',
    name: '人事部',
    code: 'HR',
    description: '人事・労務管理',
    parentId: 'dept-009',
    managerId: 'user-010',
    memberCount: 8,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-011',
    name: '総務部',
    code: 'GA',
    description: '総務・法務',
    parentId: 'dept-009',
    managerId: 'user-011',
    memberCount: 6,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-012',
    name: '経理部',
    code: 'FIN',
    description: '経理・財務',
    parentId: 'dept-009',
    managerId: 'user-012',
    memberCount: 6,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

// LocalStorageキー
const STORAGE_KEY = 'device-rental-departments';

export const useDepartments = () => {
  const [departments, setDepartments] = useState<DepartmentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // データの初期化
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setDepartments(JSON.parse(stored));
      } catch (e) {
        console.error('部門データの読み込みに失敗しました:', e);
        setDepartments(MOCK_DEPARTMENTS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_DEPARTMENTS));
      }
    } else {
      setDepartments(MOCK_DEPARTMENTS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_DEPARTMENTS));
    }
  }, []);

  // データの保存
  const saveDepartments = useCallback((newDepartments: DepartmentInfo[]) => {
    setDepartments(newDepartments);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newDepartments));
  }, []);

  // 階層構造の構築
  const buildHierarchy = useCallback((departments: DepartmentInfo[]): DepartmentHierarchy[] => {
    const departmentMap = new Map<string, DepartmentHierarchy>();
    const rootDepartments: DepartmentHierarchy[] = [];

    // 初期化：全部門をマップに登録
    departments.forEach(dept => {
      departmentMap.set(dept.id, {
        ...dept,
        children: [],
        level: 0,
        path: [],
      });
    });

    // 階層構造の構築
    departments.forEach(dept => {
      const hierarchyDept = departmentMap.get(dept.id)!;
      
      if (dept.parentId) {
        const parent = departmentMap.get(dept.parentId);
        if (parent) {
          hierarchyDept.level = parent.level + 1;
          hierarchyDept.path = [...parent.path, parent.id];
          parent.children.push(hierarchyDept);
        } else {
          // 親が見つからない場合はルートとして扱う
          rootDepartments.push(hierarchyDept);
        }
      } else {
        // 親がない場合はルート部門
        rootDepartments.push(hierarchyDept);
      }
    });

    return rootDepartments;
  }, []);

  // フィルタリング機能
  const filterDepartments = useCallback((filters: DepartmentFilters): DepartmentInfo[] => {
    return departments.filter(dept => {
      // 検索文字列のチェック
      if (filters.search && !dept.name.toLowerCase().includes(filters.search.toLowerCase()) &&
          !dept.code.toLowerCase().includes(filters.search.toLowerCase()) &&
          !dept.description?.toLowerCase().includes(filters.search.toLowerCase())) {
        return false;
      }

      // 親部署のチェック
      if (filters.parentId !== undefined && dept.parentId !== filters.parentId) {
        return false;
      }

      // アクティブ状態のチェック
      if (filters.isActive !== undefined && dept.isActive !== filters.isActive) {
        return false;
      }

      // 管理者のチェック
      if (filters.managerId && dept.managerId !== filters.managerId) {
        return false;
      }

      return true;
    });
  }, [departments]);

  // 部門の追加
  const addDepartment = useCallback(async (formData: DepartmentFormData): Promise<DepartmentInfo> => {
    setLoading(true);
    setError(null);

    try {
      const newDepartment: DepartmentInfo = {
        id: `dept-${Date.now()}`,
        name: formData.name,
        code: formData.code,
        description: formData.description,
        parentId: formData.parentId,
        managerId: formData.managerId,
        memberCount: 0,
        isActive: formData.isActive,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedDepartments = [...departments, newDepartment];
      saveDepartments(updatedDepartments);

      return newDepartment;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '部門の追加に失敗しました';
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [departments, saveDepartments]);

  // 部門の更新
  const updateDepartment = useCallback(async (id: string, formData: DepartmentFormData): Promise<DepartmentInfo> => {
    setLoading(true);
    setError(null);

    try {
      const updatedDepartments = departments.map(dept => {
        if (dept.id === id) {
          return {
            ...dept,
            name: formData.name,
            code: formData.code,
            description: formData.description,
            parentId: formData.parentId,
            managerId: formData.managerId,
            isActive: formData.isActive,
            updatedAt: new Date().toISOString(),
          };
        }
        return dept;
      });

      const updatedDepartment = updatedDepartments.find(dept => dept.id === id);
      if (!updatedDepartment) {
        throw new Error('部門が見つかりません');
      }

      saveDepartments(updatedDepartments);
      return updatedDepartment;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '部門の更新に失敗しました';
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [departments, saveDepartments]);

  // 部門の削除
  const deleteDepartment = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      // 子部門が存在するかチェック
      const hasChildren = departments.some(dept => dept.parentId === id);
      if (hasChildren) {
        throw new Error('子部門が存在するため削除できません');
      }

      const updatedDepartments = departments.filter(dept => dept.id !== id);
      saveDepartments(updatedDepartments);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '部門の削除に失敗しました';
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [departments, saveDepartments]);

  // 部門の取得（ID指定）
  const getDepartmentById = useCallback((id: string): DepartmentInfo | undefined => {
    return departments.find(dept => dept.id === id);
  }, [departments]);

  // 子部門の取得
  const getChildDepartments = useCallback((parentId: string): DepartmentInfo[] => {
    return departments.filter(dept => dept.parentId === parentId);
  }, [departments]);

  // パンくずリストの生成
  const getBreadcrumb = useCallback((departmentId: string): DepartmentInfo[] => {
    const breadcrumb: DepartmentInfo[] = [];
    let currentDept = getDepartmentById(departmentId);

    while (currentDept) {
      breadcrumb.unshift(currentDept);
      currentDept = currentDept.parentId ? getDepartmentById(currentDept.parentId) : undefined;
    }

    return breadcrumb;
  }, [getDepartmentById]);

  // ルート部門の取得
  const getRootDepartments = useCallback((): DepartmentInfo[] => {
    return departments.filter(dept => !dept.parentId);
  }, [departments]);

  // 部門の統計情報取得
  const getDepartmentStats = useCallback(() => {
    const totalDepartments = departments.length;
    const activeDepartments = departments.filter(dept => dept.isActive).length;
    const inactiveDepartments = totalDepartments - activeDepartments;
    const totalMembers = departments.reduce((sum, dept) => sum + (dept.memberCount || 0), 0);
    const maxLevel = Math.max(...buildHierarchy(departments).map(calcMaxLevel));

    function calcMaxLevel(dept: DepartmentHierarchy): number {
      if (dept.children.length === 0) return dept.level;
      return Math.max(dept.level, ...dept.children.map(calcMaxLevel));
    }

    return {
      totalDepartments,
      activeDepartments,
      inactiveDepartments,
      totalMembers,
      maxLevel,
    };
  }, [departments, buildHierarchy]);

  return {
    // データ
    departments,
    loading,
    error,

    // 階層構造
    buildHierarchy,
    
    // フィルタリング
    filterDepartments,

    // CRUD操作
    addDepartment,
    updateDepartment,
    deleteDepartment,

    // 検索・取得
    getDepartmentById,
    getChildDepartments,
    getBreadcrumb,
    getRootDepartments,

    // 統計
    getDepartmentStats,
  };
};