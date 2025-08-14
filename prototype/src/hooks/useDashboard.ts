import { useMemo } from 'react';
import { useDevices } from './useDevices';
import { useUsers } from './useUsers';
import { useRentals } from './useRentals';
import { useDepartments } from './useDepartments';
import { useActivityLog } from './useActivityLog';
import type { Device, Rental } from '../types';

export interface DashboardStats {
  devices: {
    total: number;
    available: number;
    rented: number;
    maintenance: number;
    unavailable: number;
    utilizationRate: number;
  };
  users: {
    total: number;
    active: number;
    inactive: number;
    departmentCount: number;
  };
  rentals: {
    total: number;
    active: number;
    returned: number;
    overdue: number;
    thisMonth: number;
    returnedThisMonth: number;
  };
  alerts: {
    overdue: Rental[];
    brokenDevices: Device[];
    lowStock: Array<{ type: string; count: number; threshold: number }>;
  };
}

export interface ChartData {
  deviceStatusChart: Array<{ name: string; value: number; color: string }>;
  monthlyTrendsChart: Array<{ month: string; rentals: number; returns: number }>;
  deviceTypeChart: Array<{ type: string; count: number; color: string }>;
  departmentChart: Array<{ department: string; count: number }>;
  timeHeatmapChart: Array<{ day: string; hour: number; count: number }>;
}

export function useDashboard() {
  const { devices } = useDevices();
  const { users } = useUsers();
  const { rentals } = useRentals();
  const { departments } = useDepartments();
  const { getDashboardData } = useActivityLog();

  // 基本統計の計算
  const stats: DashboardStats = useMemo(() => {
    // デバイス統計
    const deviceStats = {
      total: devices.length,
      available: devices.filter(d => d.status === 'available').length,
      rented: devices.filter(d => d.status === 'rented').length,
      maintenance: devices.filter(d => d.status === 'maintenance').length,
      unavailable: devices.filter(d => d.status === 'unavailable').length,
      utilizationRate: devices.length > 0 
        ? Math.round((devices.filter(d => d.status === 'rented').length / devices.length) * 100)
        : 0,
    };

    // ユーザー統計
    const userStats = {
      total: users.length,
      active: users.filter(u => u.status === 'active').length,
      inactive: users.filter(u => u.status === 'inactive').length,
      departmentCount: departments.length,
    };

    // 今月の日付範囲を計算
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0);

    // 貸出統計
    const rentalStats = {
      total: rentals.length,
      active: rentals.filter(r => r.status === 'active').length,
      returned: rentals.filter(r => r.status === 'returned').length,
      overdue: rentals.filter(r => r.status === 'overdue').length,
      thisMonth: rentals.filter(r => {
        const rentDate = new Date(r.createdAt);
        return rentDate >= startOfMonth && rentDate <= endOfMonth;
      }).length,
      returnedThisMonth: rentals.filter(r => {
        if (!r.actualReturnDate) return false;
        const returnDate = new Date(r.actualReturnDate);
        return returnDate >= startOfMonth && returnDate <= endOfMonth;
      }).length,
    };

    // アラート情報
    const overdueRentals = rentals.filter(r => r.status === 'overdue');
    const brokenDevices = devices.filter(d => d.status === 'maintenance');
    
    // 在庫不足アラート（デバイスタイプ別）
    const deviceTypeStock = devices.reduce((acc, device) => {
      const type = device.type || device.category;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const lowStockThreshold = 3; // 閾値：3台以下で在庫不足
    const lowStock = Object.entries(deviceTypeStock)
      .filter(([_, count]) => count <= lowStockThreshold)
      .map(([type, count]) => ({ type, count, threshold: lowStockThreshold }));

    return {
      devices: deviceStats,
      users: userStats,
      rentals: rentalStats,
      alerts: {
        overdue: overdueRentals,
        brokenDevices,
        lowStock,
      },
    };
  }, [devices, users, rentals, departments]);

  // チャート用データの生成
  const chartData: ChartData = useMemo(() => {
    // デバイス状況円グラフ
    const deviceStatusChart = [
      { name: '利用可能', value: stats.devices.available, color: '#10B981' },
      { name: '貸出中', value: stats.devices.rented, color: '#F59E0B' },
      { name: 'メンテナンス', value: stats.devices.maintenance, color: '#EF4444' },
      { name: '利用不可', value: stats.devices.unavailable, color: '#6B7280' },
    ].filter(item => item.value > 0);

    // 月別推移データ（過去6ヶ月）
    const monthlyTrendsChart = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const month = date.toLocaleDateString('ja-JP', { month: 'short' });
      
      // その月の貸出件数と返却件数を計算（モックデータ）
      const monthRentals = Math.floor(Math.random() * 50) + 20;
      const monthReturns = Math.floor(Math.random() * 45) + 15;
      
      monthlyTrendsChart.push({
        month,
        rentals: monthRentals,
        returns: monthReturns,
      });
    }

    // デバイス種別別の貸出数
    const deviceTypeCounts = devices.reduce((acc, device) => {
      if (device.status === 'rented') {
        const type = device.type || device.category;
        acc[type] = (acc[type] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
    const deviceTypeChart = Object.entries(deviceTypeCounts).map(([type, count], index) => ({
      type,
      count,
      color: colors[index % colors.length],
    }));

    // 部署別貸出数
    const departmentCounts = rentals
      .filter(r => r.status === 'active')
      .reduce((acc, rental) => {
        const user = users.find(u => u.id === rental.userId);
        if (user) {
          acc[user.department] = (acc[user.department] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

    const departmentChart = Object.entries(departmentCounts).map(([department, count]) => ({
      department,
      count,
    }));

    // 時間別貸出パターン（ヒートマップ用データ）
    const timeHeatmapChart = [];
    const daysOfWeek = ['月', '火', '水', '木', '金', '土', '日'];
    
    for (const day of daysOfWeek) {
      for (let hour = 0; hour < 24; hour++) {
        // 業務時間（9-18時）により高い値を設定
        let count = 0;
        if (hour >= 9 && hour <= 18 && !['土', '日'].includes(day)) {
          count = Math.floor(Math.random() * 15) + 5;
        } else if (hour >= 9 && hour <= 18) {
          count = Math.floor(Math.random() * 5) + 1;
        } else {
          count = Math.floor(Math.random() * 3);
        }
        
        timeHeatmapChart.push({ day, hour, count });
      }
    }

    return {
      deviceStatusChart,
      monthlyTrendsChart,
      deviceTypeChart,
      departmentChart,
      timeHeatmapChart,
    };
  }, [stats, devices, users, rentals]);

  // アクティビティログデータ
  const activityData = useMemo(() => {
    try {
      return getDashboardData();
    } catch (error) {
      console.error('アクティビティデータの取得に失敗しました:', error);
      return null;
    }
  }, [getDashboardData]);

  return {
    stats,
    chartData,
    activityData,
    isLoading: false, // 実際のAPIでは必要
    error: null, // 実際のAPIでは必要
  };
}