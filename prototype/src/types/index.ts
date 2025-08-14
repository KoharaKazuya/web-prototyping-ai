// デバイス関連の型定義
export interface Device {
  id: string;
  name: string;
  category: DeviceCategory;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  purchaseDate?: string;
  status: DeviceStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type DeviceCategory = 
  | 'laptop'
  | 'desktop'
  | 'tablet'
  | 'smartphone'
  | 'monitor'
  | 'accessory';

export type DeviceStatus = 
  | 'available'
  | 'rented'
  | 'maintenance'
  | 'retired';

// 貸出関連の型定義
export interface Rental {
  id: string;
  deviceId: string;
  device: Device;
  userId: string;
  user: User;
  startDate: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  purpose: RentalPurpose;
  status: RentalStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type RentalPurpose = 
  | 'business_trip'
  | 'home_work'
  | 'project'
  | 'presentation'
  | 'training'
  | 'other';

export type RentalStatus = 
  | 'active'
  | 'overdue'
  | 'returned'
  | 'extended';

// ユーザー関連の型定義
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  employeeId?: string;
  department: Department;
  position?: Position;
  role: UserRole;
  status: UserStatus;
  joinDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type Department = 
  | 'sales'
  | 'development'
  | 'marketing'
  | 'hr'
  | 'general_affairs'
  | 'finance';

export type Position = 
  | 'member'
  | 'senior'
  | 'manager'
  | 'section_chief'
  | 'department_head'
  | 'executive';

export type UserRole = 
  | 'user'
  | 'manager'
  | 'admin';

export type UserStatus = 
  | 'active'
  | 'inactive';

// 操作ログ関連の型定義
export interface ActivityLog {
  id: string;
  userId: string;
  user: User;
  action: LogAction;
  targetType: LogTargetType;
  targetId: string;
  description: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export type LogAction = 
  | 'create'
  | 'update'
  | 'delete'
  | 'rent'
  | 'return'
  | 'extend'
  | 'login'
  | 'logout';

export type LogTargetType = 
  | 'device'
  | 'rental'
  | 'user'
  | 'system';

// 設定関連の型定義
export interface SystemSettings {
  defaultRentalPeriod: number; // 日数
  returnNotificationDays: number; // 返却期限何日前に通知するか
  maxRentalsPerUser: number; // ユーザーあたりの同時貸出可能数
  logRetentionDays: number; // ログ保存期間
  notifications: NotificationSettings;
}

export interface NotificationSettings {
  returnReminder: boolean;
  overdueAlert: boolean;
  deviceRegistration: boolean;
}

// API レスポンス関連の型定義
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// フォーム関連の型定義
export interface DeviceFormData {
  name: string;
  category: DeviceCategory;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  purchaseDate?: string;
  notes?: string;
}

export interface RentalFormData {
  deviceId: string;
  userId: string;
  startDate: string;
  expectedReturnDate: string;
  purpose: RentalPurpose;
  notes?: string;
}

export interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  employeeId?: string;
  department: Department;
  position?: Position;
  role: UserRole;
  joinDate?: string;
  notes?: string;
}