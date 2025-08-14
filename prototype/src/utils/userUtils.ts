import type { Department, UserRole, Position } from '../types';

// 部署名の日本語変換
export const getDepartmentDisplayName = (department: Department): string => {
  switch (department) {
    case 'sales':
      return '営業部';
    case 'development':
      return '開発部';
    case 'marketing':
      return 'マーケティング部';
    case 'hr':
      return '人事部';
    case 'general_affairs':
      return '総務部';
    case 'finance':
      return '経理部';
    case 'other':
      return 'その他';
    default:
      return department;
  }
};

// 権限レベルの日本語変換
export const getRoleDisplayName = (role: UserRole): string => {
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
};

// 役職の日本語変換
export const getPositionDisplayName = (position?: Position): string => {
  if (!position) return '-';
  
  switch (position) {
    case 'member':
      return '一般';
    case 'senior':
      return '主任';
    case 'manager':
      return '係長';
    case 'section_chief':
      return '課長';
    case 'department_head':
      return '部長';
    case 'executive':
      return '役員';
    default:
      return position;
  }
};

// ユーザーアバターの背景色を生成
export const getAvatarColor = (userId: string): string => {
  const colors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-yellow-500',
    'bg-red-500',
    'bg-teal-500',
  ];
  
  // ユーザーIDのハッシュ値を使って色を決定
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
};

// ユーザーの表示名（姓名）を取得
export const getUserDisplayName = (firstName: string, lastName: string): string => {
  return `${lastName} ${firstName}`;
};

// ユーザーアバターの文字を取得
export const getAvatarText = (_firstName: string, lastName: string): string => {
  return lastName.charAt(0);
};

// 電話番号のフォーマット
export const formatPhoneNumber = (phone?: string): string => {
  if (!phone) return '-';
  
  // 基本的なフォーマット（例：090-1234-5678）
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
  }
  
  return phone;
};

// メールアドレスのドメイン部分を取得
export const getEmailDomain = (email: string): string => {
  const parts = email.split('@');
  return parts.length > 1 ? parts[1] : '';
};

// ユーザーの最後の活動日時を計算（プロトタイプ用モック）
export const getLastActivityDate = (userId: string): string => {
  // プロトタイプでは固定値を返す
  const baseDays = parseInt(userId) || 1;
  const daysAgo = baseDays % 30; // 0-29日前
  
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  
  return date.toLocaleDateString('ja-JP');
};

// ユーザーの貸出履歴件数を計算（プロトタイプ用モック）
export const getUserRentalCount = (userId: string): number => {
  // プロトタイプでは固定値を返す
  const baseCount = parseInt(userId) || 1;
  return baseCount % 10; // 0-9件
};

// ソート用のフィールド名の日本語変換
export const getSortFieldDisplayName = (field: string): string => {
  switch (field) {
    case 'firstName':
      return '名前';
    case 'lastName':
      return '姓';
    case 'email':
      return 'メールアドレス';
    case 'employeeId':
      return '社員番号';
    case 'department':
      return '部署';
    case 'position':
      return '役職';
    case 'role':
      return '権限レベル';
    case 'status':
      return 'ステータス';
    case 'joinDate':
      return '入社日';
    case 'createdAt':
      return '登録日';
    case 'updatedAt':
      return '更新日';
    default:
      return field;
  }
};