import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  ActivityLog, 
  LogAction, 
  LogTargetType, 
  LogResult, 
  LogFilters, 
  LogSort, 
  LogStatistics, 
  LogAnomaly, 
  AnomalyType,
  LogChange,
  LogExportRequest,
  LogDashboardData,
  User,
  Department
} from '../types';

interface LogEntry {
  userId: string;
  action: LogAction;
  targetType: LogTargetType;
  targetId: string;
  description: string;
  result?: LogResult;
  changes?: LogChange[];
  metadata?: Record<string, any>;
}

const STORAGE_KEYS = {
  LOGS: 'activity_logs',
  SESSION: 'current_session',
} as const;

// 現在のセッション情報を取得
const getCurrentSession = () => {
  try {
    const session = localStorage.getItem(STORAGE_KEYS.SESSION);
    return session ? JSON.parse(session) : null;
  } catch (error) {
    console.error('セッション情報の取得に失敗しました:', error);
    return null;
  }
};

// ユーザー情報を取得（既存のデータから）
const getUserById = (userId: string): User | null => {
  try {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    return users.find((user: User) => user.id === userId) || null;
  } catch (error) {
    console.error('ユーザー情報の取得に失敗しました:', error);
    return null;
  }
};

// チェックサムを生成（簡易実装）
const generateChecksum = (log: Omit<ActivityLog, 'checksum'>): string => {
  const data = JSON.stringify(log);
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // 32bit整数に変換
  }
  return Math.abs(hash).toString(16);
};

// 機密情報をマスキング
const maskSensitiveData = (data: any): any => {
  if (typeof data === 'string') {
    // パスワード、メールアドレス、電話番号などをマスキング
    if (data.includes('@')) {
      const [local, domain] = data.split('@');
      return `${local.substring(0, 2)}***@${domain}`;
    }
    if (/^\d{3}-\d{4}-\d{4}$/.test(data)) {
      return `***-****-${data.slice(-4)}`;
    }
    if (data.length > 4) {
      return `${data.substring(0, 2)}***${data.slice(-2)}`;
    }
  }
  return data;
};

// IPアドレスを取得（プロトタイプ用のモック）
const getCurrentIP = (): string => {
  const mockIPs = [
    '192.168.1.100', '192.168.1.101', '192.168.1.102', 
    '192.168.1.103', '192.168.1.104', '192.168.1.105'
  ];
  return mockIPs[Math.floor(Math.random() * mockIPs.length)];
};

// User-Agentを取得
const getUserAgent = (): string => {
  return navigator.userAgent;
};

export const useActivityLog = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ログを読み込み
  const loadLogs = useCallback(() => {
    try {
      setLoading(true);
      const storedLogs = localStorage.getItem(STORAGE_KEYS.LOGS);
      if (storedLogs) {
        const parsedLogs = JSON.parse(storedLogs);
        setLogs(parsedLogs);
      }
    } catch (err) {
      const errorMessage = '操作ログの読み込みに失敗しました';
      console.error(errorMessage, err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // ログを保存
  const saveLogs = useCallback((newLogs: ActivityLog[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(newLogs));
      setLogs(newLogs);
    } catch (err) {
      const errorMessage = '操作ログの保存に失敗しました';
      console.error(errorMessage, err);
      setError(errorMessage);
    }
  }, []);

  // ログを記録
  const recordLog = useCallback(async (entry: LogEntry): Promise<void> => {
    try {
      const session = getCurrentSession();
      const currentUser = session ? getUserById(session.userId) : null;
      
      if (!currentUser) {
        console.warn('ログ記録：ユーザー情報が見つかりません');
        return;
      }

      const logId = `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // 機密情報のマスキング
      const maskedChanges = entry.changes?.map(change => ({
        ...change,
        oldValue: change.sensitive ? maskSensitiveData(change.oldValue) : change.oldValue,
        newValue: change.sensitive ? maskSensitiveData(change.newValue) : change.newValue,
      }));

      const newLog: Omit<ActivityLog, 'checksum'> = {
        id: logId,
        userId: entry.userId,
        user: currentUser,
        action: entry.action,
        targetType: entry.targetType,
        targetId: entry.targetId,
        description: entry.description,
        result: entry.result || 'success',
        changes: maskedChanges,
        metadata: entry.metadata,
        ipAddress: getCurrentIP(),
        userAgent: getUserAgent(),
        sessionId: session?.sessionId || 'unknown',
        createdAt: new Date().toISOString(),
      };

      // チェックサムを生成
      const checksum = generateChecksum(newLog);
      const finalLog: ActivityLog = { ...newLog, checksum };

      const currentLogs = [...logs];
      currentLogs.unshift(finalLog); // 最新ログを先頭に追加

      // ログローテーション（5000件を超えた場合、古いログを削除）
      if (currentLogs.length > 5000) {
        currentLogs.splice(5000);
      }

      saveLogs(currentLogs);
    } catch (err) {
      console.error('ログ記録に失敗しました:', err);
    }
  }, [logs, saveLogs]);

  // ログの検索とフィルタリング
  const filterLogs = useCallback((filters: LogFilters, sortConfig?: LogSort) => {
    let filteredLogs = [...logs];

    // フリーテキスト検索
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredLogs = filteredLogs.filter(log => 
        log.description.toLowerCase().includes(searchTerm) ||
        log.user.firstName.toLowerCase().includes(searchTerm) ||
        log.user.lastName.toLowerCase().includes(searchTerm) ||
        log.action.toLowerCase().includes(searchTerm)
      );
    }

    // ユーザーでのフィルタリング
    if (filters.userId) {
      filteredLogs = filteredLogs.filter(log => log.userId === filters.userId);
    }

    // 部署でのフィルタリング
    if (filters.department) {
      filteredLogs = filteredLogs.filter(log => log.user.department === filters.department);
    }

    // 操作種別でのフィルタリング
    if (filters.action) {
      filteredLogs = filteredLogs.filter(log => log.action === filters.action);
    }

    // 対象リソースでのフィルタリング
    if (filters.targetType) {
      filteredLogs = filteredLogs.filter(log => log.targetType === filters.targetType);
    }

    // 結果でのフィルタリング
    if (filters.result) {
      filteredLogs = filteredLogs.filter(log => log.result === filters.result);
    }

    // 期間でのフィルタリング
    if (filters.dateRange) {
      const startDate = new Date(filters.dateRange.start);
      const endDate = new Date(filters.dateRange.end);
      filteredLogs = filteredLogs.filter(log => {
        const logDate = new Date(log.createdAt);
        return logDate >= startDate && logDate <= endDate;
      });
    }

    // IPアドレスでのフィルタリング
    if (filters.ipAddress) {
      filteredLogs = filteredLogs.filter(log => log.ipAddress === filters.ipAddress);
    }

    // ソート処理
    if (sortConfig) {
      filteredLogs.sort((a, b) => {
        const aValue = a[sortConfig.field];
        const bValue = b[sortConfig.field];
        
        if (aValue === undefined || aValue === null) return 1;
        if (bValue === undefined || bValue === null) return -1;
        
        let comparison = 0;
        
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          comparison = aValue.localeCompare(bValue);
        } else if (aValue instanceof Date && bValue instanceof Date) {
          comparison = aValue.getTime() - bValue.getTime();
        } else {
          comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        }
        
        return sortConfig.order === 'desc' ? -comparison : comparison;
      });
    }

    return filteredLogs;
  }, [logs]);

  // ログ統計の生成
  const generateStatistics = useCallback((): LogStatistics => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const recentLogs = logs.filter(log => new Date(log.createdAt) >= oneWeekAgo);

    // 操作種別別の集計
    const byAction = recentLogs.reduce((acc, log) => {
      acc[log.action] = (acc[log.action] || 0) + 1;
      return acc;
    }, {} as Record<LogAction, number>);

    // 結果別の集計
    const byResult = recentLogs.reduce((acc, log) => {
      acc[log.result] = (acc[log.result] || 0) + 1;
      return acc;
    }, {} as Record<LogResult, number>);

    // 対象タイプ別の集計
    const byTargetType = recentLogs.reduce((acc, log) => {
      acc[log.targetType] = (acc[log.targetType] || 0) + 1;
      return acc;
    }, {} as Record<LogTargetType, number>);

    // 部署別の集計
    const byDepartment = recentLogs.reduce((acc, log) => {
      acc[log.user.department] = (acc[log.user.department] || 0) + 1;
      return acc;
    }, {} as Record<Department, number>);

    // 時間別の集計
    const byHour = recentLogs.reduce((acc, log) => {
      const hour = new Date(log.createdAt).getHours().toString().padStart(2, '0');
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 日別の集計
    const byDate = recentLogs.reduce((acc, log) => {
      const date = new Date(log.createdAt).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 最も活動的なユーザー
    const userCounts = recentLogs.reduce((acc, log) => {
      const key = log.userId;
      if (!acc[key]) {
        acc[key] = { userId: log.userId, user: log.user, count: 0 };
      }
      acc[key].count++;
      return acc;
    }, {} as Record<string, { userId: string; user: User; count: number }>);

    const topUsers = Object.values(userCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // 異常検出（簡易実装）
    const anomalies = detectAnomalies(recentLogs);

    return {
      total: recentLogs.length,
      byAction,
      byResult,
      byTargetType,
      byDepartment,
      byHour,
      byDate,
      topUsers,
      anomalies,
    };
  }, [logs]);

  // 異常検出の実装
  const detectAnomalies = useCallback((logs: ActivityLog[]): LogAnomaly[] => {
    const anomalies: LogAnomaly[] = [];
    const now = new Date();

    // 連続失敗の検出
    const userFailures = logs
      .filter(log => log.result === 'failure')
      .reduce((acc, log) => {
        const key = log.userId;
        if (!acc[key]) acc[key] = [];
        acc[key].push(log);
        return acc;
      }, {} as Record<string, ActivityLog[]>);

    Object.entries(userFailures).forEach(([userId, failures]) => {
      if (failures.length >= 3) {
        const user = failures[0].user;
        anomalies.push({
          id: `anomaly_consecutive_${userId}_${Date.now()}`,
          type: 'consecutive_failures',
          description: `${user.firstName} ${user.lastName}が連続して${failures.length}回の操作に失敗しています`,
          severity: failures.length >= 5 ? 'high' : 'medium',
          userId,
          user,
          relatedLogIds: failures.map(f => f.id),
          detectedAt: now.toISOString(),
        });
      }
    });

    // 大量操作の検出
    const userOperations = logs.reduce((acc, log) => {
      const key = log.userId;
      if (!acc[key]) acc[key] = [];
      acc[key].push(log);
      return acc;
    }, {} as Record<string, ActivityLog[]>);

    Object.entries(userOperations).forEach(([userId, operations]) => {
      if (operations.length >= 20) {
        const user = operations[0].user;
        anomalies.push({
          id: `anomaly_bulk_${userId}_${Date.now()}`,
          type: 'bulk_operations',
          description: `${user.firstName} ${user.lastName}が短時間で${operations.length}回の操作を実行しています`,
          severity: operations.length >= 50 ? 'high' : 'medium',
          userId,
          user,
          relatedLogIds: operations.map(o => o.id),
          detectedAt: now.toISOString(),
        });
      }
    });

    return anomalies;
  }, []);

  // ログエクスポート
  const exportLogs = useCallback((request: LogExportRequest) => {
    const filteredLogs = request.filters ? filterLogs(request.filters) : logs;
    
    if (request.format === 'csv') {
      const headers = [
        'ログID', 'タイムスタンプ', '操作者', '操作種別', '対象リソース', 
        '操作詳細', 'IPアドレス', '結果'
      ];
      
      if (request.includeChanges) {
        headers.push('変更内容');
      }
      
      if (request.includeMetadata) {
        headers.push('メタデータ');
      }

      const csvContent = [
        headers.join(','),
        ...filteredLogs.map(log => {
          const row = [
            log.id,
            new Date(log.createdAt).toLocaleString('ja-JP'),
            `${log.user.firstName} ${log.user.lastName}`,
            log.action,
            log.targetType,
            `"${log.description}"`,
            log.ipAddress || '',
            log.result
          ];
          
          if (request.includeChanges) {
            const changes = log.changes?.map(c => 
              `${c.field}: ${c.oldValue} → ${c.newValue}`
            ).join('; ') || '';
            row.push(`"${changes}"`);
          }
          
          if (request.includeMetadata) {
            const metadata = log.metadata ? JSON.stringify(log.metadata) : '';
            row.push(`"${metadata}"`);
          }
          
          return row.join(',');
        })
      ].join('\n');

      // CSVファイルのダウンロード
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `activity_logs_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      
      // エクスポート操作をログに記録
      recordLog({
        userId: getCurrentSession()?.userId || 'system',
        action: 'export',
        targetType: 'system',
        targetId: 'activity_logs',
        description: `操作ログをCSV形式でエクスポートしました（${filteredLogs.length}件）`,
        result: 'success',
        metadata: { format: request.format, count: filteredLogs.length }
      });
    }
  }, [logs, filterLogs, recordLog]);

  // ダッシュボードデータの生成
  const getDashboardData = useCallback((): LogDashboardData => {
    const statistics = generateStatistics();
    const recentLogs = logs
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    // アクティビティトレンドの生成（過去7日間）
    const today = new Date();
    const activityTrend = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const dayLogs = logs.filter(log => log.createdAt.startsWith(dateStr));
      
      return {
        date: dateStr,
        count: dayLogs.length,
        successCount: dayLogs.filter(log => log.result === 'success').length,
        failureCount: dayLogs.filter(log => log.result === 'failure').length,
      };
    }).reverse();

    return {
      recentLogs,
      statistics,
      anomalies: statistics.anomalies,
      activityTrend,
    };
  }, [logs, generateStatistics]);

  // 初期化時にログを読み込み
  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return {
    logs,
    loading,
    error,
    recordLog,
    filterLogs,
    generateStatistics,
    exportLogs,
    getDashboardData,
    loadLogs,
  };
};