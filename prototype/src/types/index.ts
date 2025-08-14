// デバイス関連の型定義
export interface Device {
  id: string;
  name: string;
  category: DeviceCategory;
  manufacturer?: string;
  model?: string;
  serialNumber: string;
  os: DeviceOS;
  version?: string;
  purchaseDate: string;
  status: DeviceStatus;
  notes?: string;
  images?: string[]; // 画像URL配列（プロトタイプではローカルファイルパス）
  labels?: Label[]; // デバイスに付与されるラベル
  createdAt: string;
  updatedAt: string;
}

export type DeviceCategory = 
  | 'smartphone'
  | 'tablet'
  | 'laptop'
  | 'desktop'
  | 'other';

export type DeviceOS = 
  | 'ios'
  | 'android'
  | 'windows'
  | 'macos'
  | 'linux'
  | 'other';

export type DeviceStatus = 
  | 'available'    // 利用可能
  | 'rented'       // 貸出中
  | 'maintenance'  // 故障中
  | 'unavailable'; // 利用不可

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
  labels?: RentalLabel[];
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
  phone?: string;
  profileImage?: string; // プロフィール画像URL（プロトタイプではローカルファイルパス）
  joinDate?: string;
  notes?: string;
  labels?: Label[]; // ユーザーに付与されるラベル
  createdAt: string;
  updatedAt: string;
}

// 部門管理強化のための新しい部門型定義
export interface DepartmentInfo {
  id: string;
  name: string;
  code: string;
  description?: string;
  parentId?: string; // 親部署ID（階層構造）
  managerId?: string; // 部門管理者ID
  memberCount?: number; // 所属メンバー数
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// 部門階層構造の表現
export interface DepartmentHierarchy extends DepartmentInfo {
  children: DepartmentHierarchy[];
  level: number;
  path: string[]; // ルートからのパス
}

// 後方互換性のため従来の型も維持
export type Department = 
  | 'sales'           // 営業
  | 'development'     // 開発
  | 'marketing'       // マーケティング
  | 'hr'              // 人事
  | 'general_affairs' // 総務
  | 'finance'         // 経理
  | 'other';          // その他

export type Position = 
  | 'member'
  | 'senior'
  | 'manager'
  | 'section_chief'
  | 'department_head'
  | 'executive';

export type UserRole = 
  | 'general_user'      // 一般ユーザー
  | 'department_manager' // 管理部門担当者
  | 'system_admin';     // システム管理者

export type UserStatus = 
  | 'active'    // アクティブ
  | 'inactive'  // 非アクティブ
  | 'retired';  // 退職済み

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
  id: string;
  defaultRentalPeriod: number; // 日数
  returnNotificationDays: number; // 返却期限何日前に通知するか
  maxRentalsPerUser: number; // ユーザーあたりの同時貸出可能数
  logRetentionDays: number; // ログ保存期間
  notifications: NotificationSettings;
  application: ApplicationSettings;
  security: SecuritySettings;
  rental: RentalSettings;
  label: LabelSettings;
  department: DepartmentSettings;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSettings {
  returnReminder: boolean;
  overdueAlert: boolean;
  deviceRegistration: boolean;
  emailNotifications: boolean;
  slackNotifications: boolean;
  overdueEscalationDays: number;
}

export interface ApplicationSettings {
  title: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  theme: 'light' | 'dark' | 'auto';
  language: 'ja' | 'en';
  timezone: string;
  dateFormat: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY';
}

export interface SecuritySettings {
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireLowercase: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireSymbols: boolean;
  sessionTimeoutMinutes: number;
  maxLoginAttempts: number;
  accountLockoutMinutes: number;
  requireTwoFactor: boolean;
}

export interface RentalSettings {
  autoApprovalEnabled: boolean;
  extendedRentalRequiresApproval: boolean;
  maxExtensionDays: number;
  allowWeekendReturns: boolean;
  requireReturnConfirmation: boolean;
  enableLateReturnPenalty: boolean;
  lateReturnPenaltyDays: number;
}

export interface LabelSettings {
  enableUserLabels: boolean;
  enableDeviceLabels: boolean;
  enableRentalLabels: boolean;
  maxLabelsPerItem: number;
  allowCustomLabels: boolean;
  requireLabelApproval: boolean;
}

export interface DepartmentSettings {
  enableDepartmentIsolation: boolean; // 部門別データ分離
  allowCrossDepartmentAccess: boolean; // 部門横断アクセス許可
  enableDepartmentApproval: boolean; // 部門承認機能
  hierarchyLevels: number; // 最大階層レベル
  enableDepartmentQuota: boolean; // 部門別デバイス割当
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
  serialNumber: string;
  os: DeviceOS;
  version?: string;
  purchaseDate: string;
  notes?: string;
  images?: string[];
}

// デバイス検索・フィルター用の型
export interface DeviceFilters {
  search: string;
  category?: DeviceCategory;
  status?: DeviceStatus;
  os?: DeviceOS;
}

// ソート用の型
export interface DeviceSort {
  field: keyof Device;
  order: 'asc' | 'desc';
}

// 貸出フィルター・検索用の型
export interface RentalFilters {
  search: string;
  status?: RentalStatus;
  department?: Department;
  deviceName: string;
  employeeName: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

// 貸出ソート用の型
export interface RentalSort {
  field: keyof Rental;
  order: 'asc' | 'desc';
}

// ラベル（キー・バリュー形式）の型定義
export interface Label {
  key: string;
  value: string;
}

// 後方互換性のため
export type RentalLabel = Label;

// ラベル定義の型（管理者が定義するラベルのスキーマ）
export interface LabelDefinition {
  id: string;
  key: string;
  name: string;
  description?: string;
  dataType: LabelDataType;
  required: boolean;
  validation?: LabelValidation;
  options?: string[]; // 選択肢型の場合の選択肢
  applicableTargets: LabelTarget[]; // このラベルが適用可能な対象
  createdAt: string;
  updatedAt: string;
}

export type LabelDataType = 
  | 'string'    // 文字列
  | 'number'    // 数値
  | 'date'      // 日付
  | 'boolean'   // 真偽値
  | 'select';   // 選択肢

export type LabelTarget = 
  | 'user'      // ユーザー
  | 'device'    // デバイス
  | 'rental';   // 貸出

export interface LabelValidation {
  pattern?: string;     // 正規表現パターン
  minLength?: number;   // 最小文字数
  maxLength?: number;   // 最大文字数
  min?: number;         // 最小値（数値型）
  max?: number;         // 最大値（数値型）
  minDate?: string;     // 最小日付
  maxDate?: string;     // 最大日付
}

// ラベル値の型（実際にユーザー・デバイス・貸出に設定される値）
export interface LabelValue {
  definitionId: string; // ラベル定義ID
  key: string;          // ラベルキー
  value: string;        // ラベル値（文字列として格納）
  targetType: LabelTarget;
  targetId: string;
  createdAt: string;
  updatedAt: string;
}

// ラベル管理フォーム用の型
export interface LabelDefinitionFormData {
  key: string;
  name: string;
  description?: string;
  dataType: LabelDataType;
  required: boolean;
  validation?: LabelValidation;
  options?: string[];
  applicableTargets: LabelTarget[];
}

// 権限管理用の型
export interface Permission {
  resource: string;     // リソース名（users, devices, rentals など）
  actions: string[];    // 可能なアクション（read, write, delete など）
}

export interface RolePermissions {
  role: UserRole;
  permissions: Permission[];
}

// 権限設定の詳細管理
export interface PermissionConfig {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: string;
  isEnabled: boolean;
  applicableRoles: UserRole[];
  requiresApproval?: boolean;
  expirationEnabled?: boolean;
  defaultExpirationDays?: number;
  createdAt: string;
  updatedAt: string;
}

// 一時的な権限付与
export interface TemporaryPermission {
  id: string;
  userId: string;
  user: User;
  grantedBy: string;
  grantedByUser: User;
  resource: string;
  actions: string[];
  reason: string;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
  revokedAt?: string;
  revokedBy?: string;
}

// 部門別アクセス権限
export interface DepartmentPermission {
  id: string;
  departmentId: string;
  department: DepartmentInfo;
  userId: string;
  user: User;
  accessLevel: DepartmentAccessLevel;
  canCrossDepartment: boolean; // 部門横断アクセス可能か
  managedDepartments: string[]; // 管理可能な部門ID一覧
  createdAt: string;
  updatedAt: string;
}

export type DepartmentAccessLevel = 
  | 'member'           // 所属メンバー
  | 'manager'          // 部門管理者
  | 'cross_manager'    // 部門横断管理者
  | 'admin';           // 全社管理者

export interface RentalFormData {
  deviceId: string;
  userId: string;
  startDate: string;
  expectedReturnDate: string;
  purpose: RentalPurpose;
  notes: string;
  labels: RentalLabel[];
}

export interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  employeeId?: string;
  department: Department;
  position?: Position;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  profileImage?: string;
  joinDate?: string;
  notes?: string;
  labels?: Label[];
}

// ユーザー検索・フィルター用の型
export interface UserFilters {
  search: string;
  department?: Department;
  role?: UserRole;
  status?: UserStatus;
}

// ユーザーソート用の型
export interface UserSort {
  field: keyof User;
  order: 'asc' | 'desc';
}

// ユーザー統計情報の型
export interface UserStats {
  total: number;
  byStatus: Record<UserStatus, number>;
  byDepartment: Record<Department, number>;
  byRole: Record<UserRole, number>;
  withActiveRentals: number;
}

// 部門管理フォーム用の型
export interface DepartmentFormData {
  name: string;
  code: string;
  description?: string;
  parentId?: string;
  managerId?: string;
  isActive: boolean;
}

// 権限設定フォーム用の型
export interface PermissionConfigFormData {
  name: string;
  description: string;
  resource: string;
  action: string;
  isEnabled: boolean;
  applicableRoles: UserRole[];
  requiresApproval?: boolean;
  expirationEnabled?: boolean;
  defaultExpirationDays?: number;
}

// 一時権限付与フォーム用の型
export interface TemporaryPermissionFormData {
  userId: string;
  resource: string;
  actions: string[];
  reason: string;
  expirationDays: number;
}

// システム設定フォーム用の型
export interface SystemSettingsFormData {
  defaultRentalPeriod: number;
  returnNotificationDays: number;
  maxRentalsPerUser: number;
  logRetentionDays: number;
  notifications: NotificationSettings;
  application: ApplicationSettings;
  security: SecuritySettings;
  rental: RentalSettings;
  label: LabelSettings;
  department: DepartmentSettings;
}

// 部門検索・フィルター用の型
export interface DepartmentFilters {
  search: string;
  parentId?: string;
  isActive?: boolean;
  managerId?: string;
}

// 権限ログの型
export interface PermissionLog {
  id: string;
  userId: string;
  user: User;
  actionType: 'grant' | 'revoke' | 'modify';
  targetUserId: string;
  targetUser: User;
  resource: string;
  actions: string[];
  reason: string;
  expiresAt?: string;
  performedBy: string;
  performedByUser: User;
  createdAt: string;
}