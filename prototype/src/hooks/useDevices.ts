import { useState, useEffect, useCallback } from 'react';
import type { Device, DeviceFormData, DeviceFilters, DeviceSort, PaginatedResponse, DeviceStatus, LogChange } from '../types';
import { useActivityLog } from './useActivityLog';

const STORAGE_KEY = 'device-rental-devices';
const ITEMS_PER_PAGE = 10;

// モックデータの生成
const generateMockDevices = (): Device[] => {
  const now = new Date().toISOString();
  const devices: Device[] = [
    {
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
    {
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
    {
      id: '3',
      name: 'MacBook Pro 16" #001',
      category: 'laptop',
      manufacturer: 'Apple',
      model: 'MacBook Pro 16-inch (M3 Pro)',
      serialNumber: 'C02XK1234567',
      os: 'macos',
      version: '14.5',
      purchaseDate: '2024-03-05',
      status: 'available',
      notes: '32GB RAM、1TB SSD、スペースブラック',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '4',
      name: 'Galaxy S24 #001',
      category: 'smartphone',
      manufacturer: 'Samsung',
      model: 'Galaxy S24',
      serialNumber: 'RZ8N1234567',
      os: 'android',
      version: '14',
      purchaseDate: '2024-02-20',
      status: 'maintenance',
      notes: '画面に軽微な傷あり、動作に問題なし',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '5',
      name: 'Surface Pro 9 #001',
      category: 'tablet',
      manufacturer: 'Microsoft',
      model: 'Surface Pro 9',
      serialNumber: 'SUR91234567',
      os: 'windows',
      version: '11 23H2',
      purchaseDate: '2024-01-25',
      status: 'available',
      notes: 'Type Cover、Surface Pen付属',
      createdAt: now,
      updatedAt: now,
    },
    {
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
    {
      id: '7',
      name: 'Pixel 8 #001',
      category: 'smartphone',
      manufacturer: 'Google',
      model: 'Pixel 8',
      serialNumber: 'GP8N1234567',
      os: 'android',
      version: '14',
      purchaseDate: '2024-03-15',
      status: 'unavailable',
      notes: 'バッテリー膨張のため使用停止中',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '8',
      name: 'Mac mini M2 #001',
      category: 'desktop',
      manufacturer: 'Apple',
      model: 'Mac mini (M2)',
      serialNumber: 'FMMN2J9876',
      os: 'macos',
      version: '14.5',
      purchaseDate: '2024-01-30',
      status: 'available',
      notes: '16GB RAM、512GB SSD、会議室A設置',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '9',
      name: 'Dell XPS 15 #001',
      category: 'laptop',
      manufacturer: 'Dell',
      model: 'XPS 15 9530',
      serialNumber: 'DL1234567',
      os: 'linux',
      version: 'Ubuntu 22.04 LTS',
      purchaseDate: '2024-02-28',
      status: 'available',
      notes: '開発者向け、Docker環境構築済み',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '10',
      name: 'Nintendo Switch #001',
      category: 'other',
      manufacturer: 'Nintendo',
      model: 'Nintendo Switch (OLED)',
      serialNumber: 'NSW1234567',
      os: 'other',
      version: '18.1.0',
      purchaseDate: '2024-03-20',
      status: 'available',
      notes: 'イベント・展示会用',
      createdAt: now,
      updatedAt: now,
    },
  ];
  return devices;
};

export const useDevices = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { recordLog } = useActivityLog();

  // 現在のセッション情報を取得
  const getCurrentSession = () => {
    try {
      const session = localStorage.getItem('current_session');
      return session ? JSON.parse(session) : null;
    } catch {
      return null;
    }
  };

  // localStorageからデータを読み込む
  const loadDevices = useCallback(() => {
    try {
      setLoading(true);
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setDevices(JSON.parse(stored));
      } else {
        // 初回起動時はモックデータを設定
        const mockDevices = generateMockDevices();
        setDevices(mockDevices);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mockDevices));
      }
    } catch (err) {
      setError('デバイスデータの読み込みに失敗しました');
      console.error('Failed to load devices:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // localStorageにデータを保存する
  const saveDevices = useCallback((newDevices: Device[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newDevices));
      setDevices(newDevices);
    } catch (err) {
      setError('デバイスデータの保存に失敗しました');
      console.error('Failed to save devices:', err);
    }
  }, []);

  // 新規デバイス作成
  const createDevice = useCallback(async (data: DeviceFormData): Promise<Device> => {
    try {
      const now = new Date().toISOString();
      const newDevice: Device = {
        id: `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...data,
        status: 'available', // 新規作成時は利用可能
        createdAt: now,
        updatedAt: now,
      };
      
      const updatedDevices = [...devices, newDevice];
      saveDevices(updatedDevices);

      // ログ記録
      const session = getCurrentSession();
      if (session) {
        await recordLog({
          userId: session.userId,
          action: 'create',
          targetType: 'device',
          targetId: newDevice.id,
          description: `新しいデバイス「${newDevice.name}」を登録しました`,
          result: 'success',
          metadata: {
            deviceCategory: newDevice.category,
            deviceOS: newDevice.os,
            manufacturer: newDevice.manufacturer,
          }
        });
      }

      return newDevice;
    } catch (error) {
      // エラーログも記録
      const session = getCurrentSession();
      if (session) {
        await recordLog({
          userId: session.userId,
          action: 'create',
          targetType: 'device',
          targetId: 'unknown',
          description: `デバイス「${data.name}」の登録に失敗しました`,
          result: 'failure',
          metadata: { error: error instanceof Error ? error.message : 'Unknown error' }
        });
      }
      throw error;
    }
  }, [devices, saveDevices, recordLog]);

  // デバイス更新
  const updateDevice = useCallback(async (id: string, data: Partial<DeviceFormData>): Promise<Device | null> => {
    try {
      const deviceIndex = devices.findIndex(d => d.id === id);
      if (deviceIndex === -1) {
        setError('更新対象のデバイスが見つかりません');
        
        // エラーログ記録
        const session = getCurrentSession();
        if (session) {
          await recordLog({
            userId: session.userId,
            action: 'update',
            targetType: 'device',
            targetId: id,
            description: `デバイス（ID: ${id}）の更新に失敗しました - デバイスが見つかりません`,
            result: 'failure',
          });
        }
        return null;
      }

      const originalDevice = devices[deviceIndex];
      const updatedDevice: Device = {
        ...originalDevice,
        ...data,
        updatedAt: new Date().toISOString(),
      };

      // 変更点を記録
      const changes: LogChange[] = [];
      Object.keys(data).forEach(key => {
        const oldValue = (originalDevice as any)[key];
        const newValue = (data as any)[key];
        if (oldValue !== newValue) {
          changes.push({
            field: key,
            oldValue,
            newValue,
            sensitive: key === 'serialNumber' // シリアル番号は機密情報としてマーク
          });
        }
      });

      const updatedDevices = [...devices];
      updatedDevices[deviceIndex] = updatedDevice;
      saveDevices(updatedDevices);

      // ログ記録
      const session = getCurrentSession();
      if (session) {
        await recordLog({
          userId: session.userId,
          action: 'update',
          targetType: 'device',
          targetId: updatedDevice.id,
          description: `デバイス「${updatedDevice.name}」の情報を更新しました`,
          result: 'success',
          changes,
          metadata: {
            fieldsChanged: Object.keys(data),
            changeCount: changes.length,
          }
        });
      }

      return updatedDevice;
    } catch (error) {
      // エラーログ記録
      const session = getCurrentSession();
      if (session) {
        await recordLog({
          userId: session.userId,
          action: 'update',
          targetType: 'device',
          targetId: id,
          description: `デバイス（ID: ${id}）の更新に失敗しました`,
          result: 'failure',
          metadata: { error: error instanceof Error ? error.message : 'Unknown error' }
        });
      }
      throw error;
    }
  }, [devices, saveDevices, recordLog]);

  // デバイス削除（論理削除）
  const deleteDevice = useCallback(async (id: string): Promise<boolean> => {
    try {
      const device = devices.find(d => d.id === id);
      const session = getCurrentSession();

      if (!device) {
        setError('削除対象のデバイスが見つかりません');
        
        // エラーログ記録
        if (session) {
          await recordLog({
            userId: session.userId,
            action: 'delete',
            targetType: 'device',
            targetId: id,
            description: `デバイス（ID: ${id}）の削除に失敗しました - デバイスが見つかりません`,
            result: 'failure',
          });
        }
        return false;
      }

      // 貸出中のデバイスは削除不可
      if (device.status === 'rented') {
        setError('貸出中のデバイスは削除できません');
        
        // 警告ログ記録
        if (session) {
          await recordLog({
            userId: session.userId,
            action: 'delete',
            targetType: 'device',
            targetId: id,
            description: `デバイス「${device.name}」の削除を試行しましたが、貸出中のため削除できませんでした`,
            result: 'warning',
            metadata: { currentStatus: device.status }
          });
        }
        return false;
      }

      const updatedDevices = devices.filter(d => d.id !== id);
      saveDevices(updatedDevices);

      // 成功ログ記録
      if (session) {
        await recordLog({
          userId: session.userId,
          action: 'delete',
          targetType: 'device',
          targetId: id,
          description: `デバイス「${device.name}」を削除しました`,
          result: 'success',
          metadata: {
            deviceCategory: device.category,
            deviceOS: device.os,
            serialNumber: device.serialNumber,
            lastStatus: device.status,
          }
        });
      }

      return true;
    } catch (error) {
      // エラーログ記録
      const session = getCurrentSession();
      if (session) {
        await recordLog({
          userId: session.userId,
          action: 'delete',
          targetType: 'device',
          targetId: id,
          description: `デバイス（ID: ${id}）の削除に失敗しました`,
          result: 'failure',
          metadata: { error: error instanceof Error ? error.message : 'Unknown error' }
        });
      }
      throw error;
    }
  }, [devices, saveDevices, recordLog]);

  // ステータス更新
  const updateDeviceStatus = useCallback(async (id: string, status: DeviceStatus): Promise<boolean> => {
    try {
      const device = devices.find(d => d.id === id);
      const session = getCurrentSession();

      if (!device) {
        setError('対象のデバイスが見つかりません');
        
        // エラーログ記録
        if (session) {
          await recordLog({
            userId: session.userId,
            action: 'update',
            targetType: 'device',
            targetId: id,
            description: `デバイス（ID: ${id}）のステータス更新に失敗しました - デバイスが見つかりません`,
            result: 'failure',
          });
        }
        return false;
      }

      // 貸出中から他のステータスへの変更は制限
      if (device.status === 'rented' && status !== 'rented') {
        setError('貸出中のデバイスのステータスは変更できません。先に返却処理を行ってください。');
        
        // 警告ログ記録
        if (session) {
          await recordLog({
            userId: session.userId,
            action: 'update',
            targetType: 'device',
            targetId: id,
            description: `デバイス「${device.name}」のステータス変更を試行しましたが、貸出中のため変更できませんでした`,
            result: 'warning',
            changes: [{
              field: 'status',
              oldValue: device.status,
              newValue: status,
            }],
            metadata: { 
              currentStatus: device.status,
              attemptedStatus: status,
            }
          });
        }
        return false;
      }

      const oldStatus = device.status;
      // ステータス変更はupdateDeviceではなく直接処理
      const updatedDevice = { ...device, status, updatedAt: new Date().toISOString() };
      const allDevices = [...devices];
      const deviceIndex = allDevices.findIndex(d => d.id === id);
      if (deviceIndex !== -1) {
        allDevices[deviceIndex] = updatedDevice;
        setDevices(allDevices);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(allDevices));
      }
      
      if (deviceIndex !== -1 && session) {
        // ステータス変更の詳細ログ（updateDeviceで基本ログは記録されるが、より詳細な情報を追加）
        await recordLog({
          userId: session.userId,
          action: 'update',
          targetType: 'device',
          targetId: id,
          description: `デバイス「${device.name}」のステータスを「${oldStatus}」から「${status}」に変更しました`,
          result: 'success',
          changes: [{
            field: 'status',
            oldValue: oldStatus,
            newValue: status,
          }],
          metadata: {
            statusChange: true,
            previousStatus: oldStatus,
            newStatus: status,
          }
        });
      }

      return deviceIndex !== -1;
    } catch (error) {
      // エラーログ記録
      const session = getCurrentSession();
      if (session) {
        await recordLog({
          userId: session.userId,
          action: 'update',
          targetType: 'device',
          targetId: id,
          description: `デバイス（ID: ${id}）のステータス更新に失敗しました`,
          result: 'failure',
          metadata: { 
            error: error instanceof Error ? error.message : 'Unknown error',
            attemptedStatus: status,
          }
        });
      }
      throw error;
    }
  }, [devices, updateDevice, recordLog]);

  // デバイス検索とフィルタリング
  const getFilteredDevices = useCallback((
    filters: DeviceFilters,
    sort: DeviceSort,
    page: number = 1
  ): PaginatedResponse<Device> => {
    let filtered = [...devices];

    // 検索フィルター
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(device => 
        device.name.toLowerCase().includes(searchLower) ||
        device.serialNumber.toLowerCase().includes(searchLower) ||
        device.manufacturer?.toLowerCase().includes(searchLower) ||
        device.model?.toLowerCase().includes(searchLower)
      );
    }

    // カテゴリフィルター
    if (filters.category) {
      filtered = filtered.filter(device => device.category === filters.category);
    }

    // ステータスフィルター
    if (filters.status) {
      filtered = filtered.filter(device => device.status === filters.status);
    }

    // OSフィルター
    if (filters.os) {
      filtered = filtered.filter(device => device.os === filters.os);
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
  }, [devices]);

  // IDでデバイスを取得
  const getDeviceById = useCallback((id: string): Device | null => {
    return devices.find(device => device.id === id) || null;
  }, [devices]);

  // 初期化
  useEffect(() => {
    loadDevices();
  }, [loadDevices]);

  return {
    devices,
    loading,
    error,
    createDevice,
    updateDevice,
    deleteDevice,
    updateDeviceStatus,
    getFilteredDevices,
    getDeviceById,
    refreshDevices: loadDevices,
  };
};