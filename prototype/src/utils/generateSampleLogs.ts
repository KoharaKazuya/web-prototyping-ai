import type { ActivityLog, LogAction, LogTargetType, LogResult, User, Device, LogChange } from '../types';

// サンプルログ生成用のユーティリティ関数

// チェックサム生成（簡易実装）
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

// ランダムIPアドレスの生成
const getRandomIP = (): string => {
  const ips = [
    '192.168.1.100', '192.168.1.101', '192.168.1.102', 
    '192.168.1.103', '192.168.1.104', '192.168.1.105',
    '192.168.1.106', '192.168.1.107', '192.168.1.108',
    '10.0.1.50', '10.0.1.51', '172.16.1.200'
  ];
  return ips[Math.floor(Math.random() * ips.length)];
};

// ランダムUser-Agentの生成
const getRandomUserAgent = (): string => {
  const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  ];
  return userAgents[Math.floor(Math.random() * userAgents.length)];
};

// 操作の説明文を生成
const generateDescription = (action: LogAction, targetType: LogTargetType, targetName: string, userName: string): string => {
  switch (action) {
    case 'create':
      switch (targetType) {
        case 'device':
          return `新しいデバイス「${targetName}」を登録しました`;
        case 'user':
          return `新しいユーザー「${targetName}」を登録しました`;
        case 'rental':
          return `「${targetName}」の貸出を登録しました`;
        default:
          return `新しい${targetType}「${targetName}」を作成しました`;
      }
    case 'update':
      switch (targetType) {
        case 'device':
          return `デバイス「${targetName}」の情報を更新しました`;
        case 'user':
          return `ユーザー「${targetName}」の情報を更新しました`;
        case 'rental':
          return `貸出「${targetName}」の情報を更新しました`;
        default:
          return `${targetType}「${targetName}」を更新しました`;
      }
    case 'delete':
      switch (targetType) {
        case 'device':
          return `デバイス「${targetName}」を削除しました`;
        case 'user':
          return `ユーザー「${targetName}」を削除しました`;
        case 'rental':
          return `貸出「${targetName}」を削除しました`;
        default:
          return `${targetType}「${targetName}」を削除しました`;
      }
    case 'rent':
      return `${userName}に「${targetName}」を貸出しました`;
    case 'return':
      return `${userName}から「${targetName}」が返却されました`;
    case 'extend':
      return `${userName}の「${targetName}」の貸出期間を延長しました`;
    case 'login':
      return `${userName}がシステムにログインしました`;
    case 'logout':
      return `${userName}がシステムからログアウトしました`;
    case 'permission':
      return `${userName}の権限を変更しました`;
    case 'setting':
      return `システム設定「${targetName}」を変更しました`;
    case 'export':
      return `${targetType}データをエクスポートしました（${targetName}）`;
    default:
      return `${action}操作を実行しました`;
  }
};

// サンプル変更データの生成
const generateSampleChanges = (action: LogAction, targetType: LogTargetType): LogChange[] => {
  const changes: LogChange[] = [];

  if (action === 'update') {
    switch (targetType) {
      case 'device':
        changes.push(
          { field: 'status', oldValue: 'available', newValue: 'maintenance' },
          { field: 'notes', oldValue: '', newValue: 'バッテリー交換のため一時メンテナンス中' }
        );
        break;
      case 'user':
        changes.push(
          { field: 'department', oldValue: 'development', newValue: 'marketing' },
          { field: 'role', oldValue: 'general_user', newValue: 'department_manager' }
        );
        break;
      case 'rental':
        changes.push(
          { field: 'expectedReturnDate', oldValue: '2024-01-20', newValue: '2024-01-25' },
          { field: 'notes', oldValue: '', newValue: 'プロジェクト期間延長のため' }
        );
        break;
    }
  } else if (action === 'permission') {
    changes.push(
      { field: 'role', oldValue: 'general_user', newValue: 'department_manager' },
      { field: 'permissions', oldValue: '["users:read"]', newValue: '["users:read", "users:write", "devices:read"]' }
    );
  } else if (action === 'setting') {
    changes.push(
      { field: 'defaultRentalPeriod', oldValue: '7', newValue: '14' },
      { field: 'maxRentalsPerUser', oldValue: '3', newValue: '5' }
    );
  }

  return changes;
};

// サンプルログデータの生成
export const generateSampleLogs = (users: User[], devices: Device[], count: number = 50): ActivityLog[] => {
  const logs: ActivityLog[] = [];
  const now = new Date();
  
  // 操作種別の重み付け（よくある操作ほど高頻度）
  const actionWeights: { action: LogAction; weight: number; targetTypes: LogTargetType[] }[] = [
    { action: 'login', weight: 20, targetTypes: ['system'] },
    { action: 'logout', weight: 15, targetTypes: ['system'] },
    { action: 'rent', weight: 15, targetTypes: ['rental'] },
    { action: 'return', weight: 12, targetTypes: ['rental'] },
    { action: 'update', weight: 10, targetTypes: ['device', 'user', 'rental'] },
    { action: 'create', weight: 8, targetTypes: ['device', 'user', 'rental'] },
    { action: 'extend', weight: 5, targetTypes: ['rental'] },
    { action: 'delete', weight: 3, targetTypes: ['device', 'user', 'rental'] },
    { action: 'permission', weight: 2, targetTypes: ['user'] },
    { action: 'setting', weight: 2, targetTypes: ['system'] },
    { action: 'export', weight: 1, targetTypes: ['system'] },
  ];

  // 結果の重み付け（成功が多い）
  const resultWeights: { result: LogResult; weight: number }[] = [
    { result: 'success', weight: 85 },
    { result: 'warning', weight: 10 },
    { result: 'failure', weight: 5 },
  ];

  // 重み付け配列を作成
  const actionPool: { action: LogAction; targetType: LogTargetType }[] = [];
  actionWeights.forEach(({ action, weight, targetTypes }) => {
    for (let i = 0; i < weight; i++) {
      targetTypes.forEach(targetType => {
        actionPool.push({ action, targetType });
      });
    }
  });

  const resultPool: LogResult[] = [];
  resultWeights.forEach(({ result, weight }) => {
    for (let i = 0; i < weight; i++) {
      resultPool.push(result);
    }
  });

  for (let i = 0; i < count; i++) {
    // ランダムな時間（過去1週間）
    const randomHoursAgo = Math.random() * 7 * 24;
    const createdAt = new Date(now.getTime() - randomHoursAgo * 60 * 60 * 1000);

    // ランダムなユーザー
    const randomUser = users[Math.floor(Math.random() * users.length)];

    // ランダムな操作と対象タイプ
    const { action, targetType } = actionPool[Math.floor(Math.random() * actionPool.length)];

    // ランダムな結果
    const result = resultPool[Math.floor(Math.random() * resultPool.length)];

    // 対象名とIDの決定
    let targetId: string;
    let targetName: string;

    switch (targetType) {
      case 'device':
        const randomDevice = devices[Math.floor(Math.random() * devices.length)];
        targetId = randomDevice.id;
        targetName = randomDevice.name;
        break;
      case 'user':
        const randomTargetUser = users[Math.floor(Math.random() * users.length)];
        targetId = randomTargetUser.id;
        targetName = `${randomTargetUser.firstName} ${randomTargetUser.lastName}`;
        break;
      case 'rental':
        targetId = `rental_${Math.random().toString(36).substr(2, 9)}`;
        const rentalDevice = devices[Math.floor(Math.random() * devices.length)];
        const rentalUser = users[Math.floor(Math.random() * users.length)];
        targetName = `${rentalDevice.name} (${rentalUser.firstName} ${rentalUser.lastName})`;
        break;
      case 'system':
        targetId = 'system';
        targetName = action === 'export' ? `${targetType}_data_${i}` : 'システム';
        break;
      default:
        targetId = `${targetType}_${Math.random().toString(36).substr(2, 9)}`;
        targetName = `${targetType}_${i}`;
    }

    // 説明文の生成
    const description = generateDescription(action, targetType, targetName, `${randomUser.firstName} ${randomUser.lastName}`);

    // 変更データの生成
    const changes = generateSampleChanges(action, targetType);

    // メタデータの生成
    const metadata: Record<string, any> = {
      browserInfo: getRandomUserAgent(),
      timestamp: createdAt.getTime(),
    };

    if (action === 'login' || action === 'logout') {
      metadata.sessionDuration = Math.floor(Math.random() * 8 * 60 * 60); // 0-8時間
    }

    if (action === 'export') {
      metadata.exportFormat = 'csv';
      metadata.recordCount = Math.floor(Math.random() * 1000) + 100;
    }

    // ログIDの生成
    const logId = `log_${createdAt.getTime()}_${Math.random().toString(36).substr(2, 9)}`;

    // ログエントリの作成
    const logEntry: Omit<ActivityLog, 'checksum'> = {
      id: logId,
      userId: randomUser.id,
      user: randomUser,
      action,
      targetType,
      targetId,
      description,
      result,
      changes: changes.length > 0 ? changes : undefined,
      metadata,
      ipAddress: getRandomIP(),
      userAgent: getRandomUserAgent(),
      sessionId: `session_${randomUser.id}_${Math.random().toString(36).substr(2, 6)}`,
      createdAt: createdAt.toISOString(),
    };

    // チェックサムの生成
    const checksum = generateChecksum(logEntry);
    
    logs.push({ ...logEntry, checksum });
  }

  // 作成日時でソート（新しい順）
  return logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

// 初期ログデータの設定
export const initializeSampleLogs = (): void => {
  try {
    // 既存のログをチェック
    const existingLogs = localStorage.getItem('activity_logs');
    if (existingLogs) {
      console.log('操作ログは既に初期化されています');
      return;
    }

    // ユーザーデータとデバイスデータを取得
    const usersData = localStorage.getItem('users');
    const devicesData = localStorage.getItem('devices');

    if (!usersData || !devicesData) {
      console.warn('ユーザーまたはデバイスデータが見つかりません。ログの初期化をスキップします');
      return;
    }

    const users = JSON.parse(usersData);
    const devices = JSON.parse(devicesData);

    if (users.length === 0 || devices.length === 0) {
      console.warn('ユーザーまたはデバイスデータが空です。ログの初期化をスキップします');
      return;
    }

    // サンプルログの生成（50件）
    const sampleLogs = generateSampleLogs(users, devices, 50);

    // ローカルストレージに保存
    localStorage.setItem('activity_logs', JSON.stringify(sampleLogs));

    console.log(`${sampleLogs.length}件のサンプル操作ログを生成しました`);

  } catch (error) {
    console.error('サンプルログの初期化に失敗しました:', error);
  }
};

// 現在のセッション情報を設定（デモ用）
export const initializeSession = (): void => {
  try {
    const existingSession = localStorage.getItem('current_session');
    if (existingSession) {
      return; // 既にセッションが存在する場合はスキップ
    }

    // デフォルトのシステム管理者セッションを作成
    const usersData = localStorage.getItem('users');
    if (usersData) {
      const users = JSON.parse(usersData);
      const adminUser = users.find((user: User) => user.role === 'system_admin');
      
      if (adminUser) {
        const session = {
          userId: adminUser.id,
          sessionId: `session_${adminUser.id}_${Date.now()}`,
          loginTime: new Date().toISOString(),
        };
        
        localStorage.setItem('current_session', JSON.stringify(session));
        console.log('デモ用セッションを初期化しました:', adminUser.firstName, adminUser.lastName);
      }
    }
  } catch (error) {
    console.error('セッション初期化に失敗しました:', error);
  }
};