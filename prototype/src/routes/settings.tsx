export default function Settings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">設定</h2>
      </div>

      {/* 管理部門設定 */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">管理部門設定</h3>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                部署一覧
              </label>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <span className="text-sm text-gray-900">営業部</span>
                  <div className="flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-900 text-sm">編集</button>
                    <button className="text-red-600 hover:text-red-900 text-sm">削除</button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <span className="text-sm text-gray-900">開発部</span>
                  <div className="flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-900 text-sm">編集</button>
                    <button className="text-red-600 hover:text-red-900 text-sm">削除</button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <span className="text-sm text-gray-900">マーケティング部</span>
                  <div className="flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-900 text-sm">編集</button>
                    <button className="text-red-600 hover:text-red-900 text-sm">削除</button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <span className="text-sm text-gray-900">人事部</span>
                  <div className="flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-900 text-sm">編集</button>
                    <button className="text-red-600 hover:text-red-900 text-sm">削除</button>
                  </div>
                </div>
              </div>
              <button className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm">
                新規部署追加
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 権限設定 */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">権限設定</h3>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-4">権限レベル別設定</h4>
              
              {/* 一般ユーザー権限 */}
              <div className="mb-6">
                <h5 className="text-sm font-medium text-gray-700 mb-3">一般ユーザー</h5>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">デバイス貸出申請</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">自分の貸出履歴確認</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">デバイス一覧閲覧</span>
                  </label>
                </div>
              </div>

              {/* 管理者権限 */}
              <div className="mb-6">
                <h5 className="text-sm font-medium text-gray-700 mb-3">管理者</h5>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">デバイス管理（登録・編集・削除）</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">貸出管理（承認・返却処理）</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">ユーザー管理</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">操作ログ閲覧</span>
                  </label>
                </div>
              </div>

              {/* システム管理者権限 */}
              <div className="mb-6">
                <h5 className="text-sm font-medium text-gray-700 mb-3">システム管理者</h5>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">全機能へのアクセス</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">システム設定変更</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">権限設定変更</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                    <span className="ml-2 text-sm text-gray-700">データバックアップ・復元</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* システム設定 */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">システム設定</h3>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  デフォルト貸出期間（日）
                </label>
                <input
                  type="number"
                  defaultValue="30"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  返却期限通知（日前）
                </label>
                <input
                  type="number"
                  defaultValue="3"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  同時貸出可能数（ユーザーあたり）
                </label>
                <input
                  type="number"
                  defaultValue="3"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ログ保存期間（日）
                </label>
                <input
                  type="number"
                  defaultValue="365"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-medium text-gray-900">通知設定</h4>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                  <span className="ml-2 text-sm text-gray-700">返却期限前通知を有効にする</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                  <span className="ml-2 text-sm text-gray-700">返却期限超過通知を有効にする</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-blue-600" />
                  <span className="ml-2 text-sm text-gray-700">デバイス新規登録通知を有効にする</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end">
              <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                設定を保存
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}