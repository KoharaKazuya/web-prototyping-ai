import { useState, useEffect, useCallback } from 'react';
import type { 
  Rental, 
  RentalFormData, 
  RentalFilters, 
  RentalSort, 
  RentalStatus, 
  PaginatedResponse
} from '../types';
import { useDevices } from './useDevices';
import { useUsers } from './useUsers';

const STORAGE_KEY = 'device-rental-rentals';
const ITEMS_PER_PAGE = 20;
const HISTORY_ITEMS_PER_PAGE = 50;

// 日付ユーティリティ関数
const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('ja-JP');
};

const calculateDaysRemaining = (expectedReturnDate: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const returnDate = new Date(expectedReturnDate);
  returnDate.setHours(0, 0, 0, 0);
  return Math.ceil((returnDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

const calculateRentalDays = (startDate: string, endDate: string): number => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
};

// モックデータの生成
const generateMockRentals = (): Rental[] => {
  const now = new Date().toISOString();
  const today = new Date();
  const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const threeDaysLater = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const yesterday = new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const twoWeeksAgo = new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const tenDaysAgo = new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const rentals: Rental[] = [
    {
      id: '1',
      deviceId: '2', // iPad Air #001
      device: {
        id: '2',
        name: 'iPad Air #001',
        category: 'tablet',
        manufacturer: 'Apple',
        model: 'iPad Air (5th generation)',
        serialNumber: 'DMPH2J7890',
        os: 'ios',
        version: '17.5.1',
        purchaseDate: '2024-02-10',
        status: 'rented',
        notes: '64GB、Wi-Fi、ブルー',
        createdAt: now,
        updatedAt: now,
      },
      userId: '1',
      user: {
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
      startDate: oneWeekAgo,
      expectedReturnDate: threeDaysLater,
      rentedAt: oneWeekAgo,
      dueDate: threeDaysLater,
      purpose: 'project',
      status: 'active',
      notes: 'プロトタイプ開発用',
      labels: [
        { key: 'プロジェクト', value: 'モバイルアプリ開発' },
        { key: '優先度', value: '高' }
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '2',
      deviceId: '6', // ThinkPad X1 Carbon #001
      device: {
        id: '6',
        name: 'ThinkPad X1 Carbon #001',
        category: 'laptop',
        manufacturer: 'Lenovo',
        model: 'ThinkPad X1 Carbon Gen 11',
        serialNumber: 'PC1234567',
        os: 'windows',
        version: '11 23H2',
        purchaseDate: '2024-04-10',
        status: 'rented',
        notes: '16GB RAM、512GB SSD',
        createdAt: now,
        updatedAt: now,
      },
      userId: '3',
      user: {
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
      startDate: oneWeekAgo,
      expectedReturnDate: yesterday, // 延滞中
      rentedAt: oneWeekAgo,
      dueDate: yesterday,
      purpose: 'business_trip',
      status: 'overdue',
      notes: '出張用ノートPC',
      labels: [
        { key: '場所', value: '大阪支社' }
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '3',
      deviceId: '1', // iPhone 15 Pro #001（履歴データ）
      device: {
        id: '1',
        name: 'iPhone 15 Pro #001',
        category: 'smartphone',
        manufacturer: 'Apple',
        model: 'iPhone 15 Pro',
        serialNumber: 'FMDN2J3456',
        os: 'ios',
        version: '17.5.1',
        purchaseDate: '2024-01-15',
        status: 'available',
        notes: '256GB、スペースブラック',
        createdAt: now,
        updatedAt: now,
      },
      userId: '2',
      user: {
        id: '2',
        firstName: '花子',
        lastName: '佐藤',
        email: 'sato.hanako@company.com',
        employeeId: 'EMP002',
        department: 'sales',
        position: 'manager',
        role: 'system_admin',
        status: 'active',
        joinDate: '2021-03-15',
        notes: '営業第1部マネージャー',
        createdAt: now,
        updatedAt: now,
      },
      startDate: twoWeeksAgo,
      expectedReturnDate: tenDaysAgo,
      actualReturnDate: tenDaysAgo,
      rentedAt: twoWeeksAgo,
      returnedAt: tenDaysAgo,
      dueDate: tenDaysAgo,
      purpose: 'presentation',
      status: 'returned',
      notes: '顧客プレゼン用',
      labels: [
        { key: '顧客', value: 'ABC商事' }
      ],
      createdAt: now,
      updatedAt: now,
    }
  ];
  return rentals;
};

export const useRentals = () => {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // デバイスとユーザーのフックを使用
  const { updateDeviceStatus, getDeviceById } = useDevices();
  const { getUserById } = useUsers();

  // localStorageからデータを読み込む
  const loadRentals = useCallback(() => {
    try {
      setLoading(true);
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setRentals(JSON.parse(stored));
      } else {
        // 初回起動時はモックデータを設定
        const mockRentals = generateMockRentals();
        setRentals(mockRentals);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mockRentals));
      }
    } catch (err) {
      setError('貸出データの読み込みに失敗しました');
      console.error('Failed to load rentals:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // localStorageにデータを保存する
  const saveRentals = useCallback((newRentals: Rental[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRentals));
      setRentals(newRentals);
    } catch (err) {
      setError('貸出データの保存に失敗しました');
      console.error('Failed to save rentals:', err);
    }
  }, []);

  // 貸出ステータスの自動更新（延滞チェック）
  const updateRentalStatuses = useCallback(() => {
    const today = new Date();
    today.setHours(23, 59, 59, 999); // 今日の終わり
    
    const updatedRentals = rentals.map(rental => {
      if (rental.status === 'active') {
        const expectedReturn = new Date(rental.expectedReturnDate);
        expectedReturn.setHours(23, 59, 59, 999);
        
        if (today > expectedReturn) {
          return { ...rental, status: 'overdue' as RentalStatus };
        }
      }
      return rental;
    });
    
    // 変更があった場合のみ保存
    const hasChanges = updatedRentals.some((rental, index) => 
      rental.status !== rentals[index].status
    );
    
    if (hasChanges) {
      saveRentals(updatedRentals);
    }
  }, [rentals, saveRentals]);

  // 新規貸出作成
  const createRental = useCallback(async (data: RentalFormData): Promise<Rental | null> => {
    try {
      // デバイスの重複チェック
      const existingRental = rentals.find(r => 
        r.deviceId === data.deviceId && 
        (r.status === 'active' || r.status === 'overdue')
      );
      
      if (existingRental) {
        setError('選択されたデバイスは既に貸出中です');
        return null;
      }

      // デバイス情報とユーザー情報を取得
      const device = getDeviceById(data.deviceId);
      const user = getUserById(data.userId);
      
      if (!device) {
        setError('選択されたデバイスが見つかりません');
        return null;
      }
      
      if (!user) {
        setError('選択されたユーザーが見つかりません');
        return null;
      }

      if (device.status !== 'available') {
        setError('選択されたデバイスは利用できません');
        return null;
      }

      const now = new Date().toISOString();
      const newRental: Rental = {
        id: `rental_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        deviceId: data.deviceId,
        device,
        userId: data.userId,
        user,
        startDate: data.startDate,
        expectedReturnDate: data.expectedReturnDate,
        rentedAt: now,
        dueDate: data.expectedReturnDate,
        purpose: data.purpose,
        status: 'active',
        notes: data.notes,
        labels: data.labels,
        createdAt: now,
        updatedAt: now,
      };

      // デバイスのステータスを貸出中に更新
      await updateDeviceStatus(data.deviceId, 'rented');
      
      const updatedRentals = [...rentals, newRental];
      saveRentals(updatedRentals);
      return newRental;
    } catch (err) {
      setError('貸出登録に失敗しました');
      console.error('Failed to create rental:', err);
      return null;
    }
  }, [rentals, saveRentals, updateDeviceStatus, getDeviceById, getUserById]);

  // 返却処理
  const returnRental = useCallback(async (rentalId: string): Promise<boolean> => {
    try {
      const rentalIndex = rentals.findIndex(r => r.id === rentalId);
      if (rentalIndex === -1) {
        setError('返却対象の貸出が見つかりません');
        return false;
      }

      const rental = rentals[rentalIndex];
      if (rental.status === 'returned') {
        setError('この貸出は既に返却済みです');
        return false;
      }

      // 返却処理
      const now = new Date().toISOString();
      const updatedRental: Rental = {
        ...rental,
        status: 'returned',
        actualReturnDate: now.split('T')[0], // 日付のみ
        updatedAt: now,
      };

      // デバイスのステータスを利用可能に更新
      await updateDeviceStatus(rental.deviceId, 'available');

      const updatedRentals = [...rentals];
      updatedRentals[rentalIndex] = updatedRental;
      saveRentals(updatedRentals);
      return true;
    } catch (err) {
      setError('返却処理に失敗しました');
      console.error('Failed to return rental:', err);
      return false;
    }
  }, [rentals, saveRentals, updateDeviceStatus]);

  // 貸出期間延長
  const extendRental = useCallback(async (rentalId: string, newExpectedReturnDate: string): Promise<boolean> => {
    try {
      const rentalIndex = rentals.findIndex(r => r.id === rentalId);
      if (rentalIndex === -1) {
        setError('延長対象の貸出が見つかりません');
        return false;
      }

      const rental = rentals[rentalIndex];
      if (rental.status === 'returned') {
        setError('返却済みの貸出は延長できません');
        return false;
      }

      const updatedRental: Rental = {
        ...rental,
        expectedReturnDate: newExpectedReturnDate,
        status: 'active', // 延長により延滞状態を解除
        updatedAt: new Date().toISOString(),
      };

      const updatedRentals = [...rentals];
      updatedRentals[rentalIndex] = updatedRental;
      saveRentals(updatedRentals);
      return true;
    } catch (err) {
      setError('期間延長に失敗しました');
      console.error('Failed to extend rental:', err);
      return false;
    }
  }, [rentals, saveRentals]);

  // 貸出検索とフィルタリング
  const getFilteredRentals = useCallback((
    filters: RentalFilters,
    sort: RentalSort,
    page: number = 1,
    itemsPerPage: number = ITEMS_PER_PAGE
  ): PaginatedResponse<Rental> => {
    let filtered = [...rentals];

    // 検索フィルター
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(rental => 
        rental.device.name.toLowerCase().includes(searchLower) ||
        `${rental.user.lastName} ${rental.user.firstName}`.toLowerCase().includes(searchLower) ||
        rental.user.employeeId?.toLowerCase().includes(searchLower) ||
        rental.id.toLowerCase().includes(searchLower)
      );
    }

    // ステータスフィルター
    if (filters.status) {
      filtered = filtered.filter(rental => rental.status === filters.status);
    }

    // 部署フィルター
    if (filters.department) {
      filtered = filtered.filter(rental => rental.user.department === filters.department);
    }

    // デバイス名フィルター
    if (filters.deviceName) {
      filtered = filtered.filter(rental => 
        rental.device.name.toLowerCase().includes(filters.deviceName.toLowerCase())
      );
    }

    // 社員名フィルター
    if (filters.employeeName) {
      const nameLower = filters.employeeName.toLowerCase();
      filtered = filtered.filter(rental => 
        `${rental.user.lastName} ${rental.user.firstName}`.toLowerCase().includes(nameLower)
      );
    }

    // 日付範囲フィルター
    if (filters.dateRange) {
      filtered = filtered.filter(rental => {
        const startDate = new Date(rental.startDate);
        const filterStart = new Date(filters.dateRange!.start);
        const filterEnd = new Date(filters.dateRange!.end);
        return startDate >= filterStart && startDate <= filterEnd;
      });
    }

    // ソート
    filtered.sort((a, b) => {
      let aValue: any = a[sort.field];
      let bValue: any = b[sort.field];
      
      // ネストされたオブジェクトのフィールドにアクセス
      if (sort.field === 'device') {
        aValue = a.device.name;
        bValue = b.device.name;
      } else if (sort.field === 'user') {
        aValue = `${a.user.lastName} ${a.user.firstName}`;
        bValue = `${b.user.lastName} ${b.user.firstName}`;
      }
      
      if (aValue === bValue) return 0;
      
      const comparison = aValue < bValue ? -1 : 1;
      return sort.order === 'asc' ? comparison : -comparison;
    });

    // ページネーション
    const total = filtered.length;
    const totalPages = Math.ceil(total / itemsPerPage);
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const data = filtered.slice(start, end);

    return {
      data,
      total,
      page,
      limit: itemsPerPage,
      totalPages,
    };
  }, [rentals]);

  // アクティブな貸出一覧を取得
  const getActiveRentals = useCallback((): Rental[] => {
    return rentals.filter(rental => rental.status === 'active' || rental.status === 'overdue');
  }, [rentals]);

  // 貸出履歴を取得
  const getRentalHistory = useCallback((
    filters: RentalFilters,
    sort: RentalSort,
    page: number = 1
  ): PaginatedResponse<Rental> => {
    const historyFilters = { ...filters, status: 'returned' as RentalStatus };
    return getFilteredRentals(historyFilters, sort, page, HISTORY_ITEMS_PER_PAGE);
  }, [getFilteredRentals]);

  // 延滞中の貸出を取得
  const getOverdueRentals = useCallback((): Rental[] => {
    return rentals.filter(rental => rental.status === 'overdue');
  }, [rentals]);

  // IDで貸出を取得
  const getRentalById = useCallback((id: string): Rental | null => {
    return rentals.find(rental => rental.id === id) || null;
  }, [rentals]);

  // 貸出統計情報
  const getRentalStats = useCallback(() => {
    const active = rentals.filter(r => r.status === 'active').length;
    const overdue = rentals.filter(r => r.status === 'overdue').length;
    const returned = rentals.filter(r => r.status === 'returned').length;
    const total = rentals.length;

    return {
      active,
      overdue,
      returned,
      total,
    };
  }, [rentals]);

  // CSV エクスポート用データ生成（プロトタイプ用モック）
  const exportRentalHistory = useCallback((): string => {
    const historyRentals = rentals.filter(r => r.status === 'returned');
    const headers = [
      '貸出ID',
      'デバイス名',
      '社員名',
      '部署',
      '貸出開始日',
      '返却予定日',
      '実際の返却日',
      '貸出期間（日）',
      '目的',
      '備考'
    ].join(',');

    const rows = historyRentals.map(rental => [
      rental.id,
      rental.device.name,
      `${rental.user.lastName} ${rental.user.firstName}`,
      rental.user.department,
      formatDate(rental.startDate),
      formatDate(rental.expectedReturnDate),
      rental.actualReturnDate ? formatDate(rental.actualReturnDate) : '',
      rental.actualReturnDate 
        ? calculateRentalDays(rental.startDate, rental.actualReturnDate)
        : '',
      rental.purpose,
      rental.notes || ''
    ].join(','));

    return [headers, ...rows].join('\n');
  }, [rentals]);

  // 初期化
  useEffect(() => {
    loadRentals();
  }, [loadRentals]);

  // 貸出ステータスの自動更新（5分ごと）
  useEffect(() => {
    if (rentals.length > 0) {
      updateRentalStatuses();
      const interval = setInterval(updateRentalStatuses, 5 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [rentals, updateRentalStatuses]);

  return {
    rentals,
    loading,
    error,
    createRental,
    returnRental,
    extendRental,
    getFilteredRentals,
    getActiveRentals,
    getRentalHistory,
    getOverdueRentals,
    getRentalById,
    getRentalStats,
    exportRentalHistory,
    refreshRentals: loadRentals,
    // ユーティリティ関数も公開
    calculateDaysRemaining,
    formatDate,
  };
};