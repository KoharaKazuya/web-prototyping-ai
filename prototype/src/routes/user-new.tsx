import { Link } from 'react-router';

export default function UserNew() {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link to="/users" className="text-gray-600 hover:text-gray-900">
          ← ユーザー管理に戻る
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">新規ユーザー登録</h2>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">ユーザー情報</h3>
        </div>
        <div className="p-6">
          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  姓 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="例：田中"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="例：太郎"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  メールアドレス <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="例：tanaka@company.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  社員番号
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="例：EMP001"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  部署 <span className="text-red-500">*</span>
                </label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">選択してください</option>
                  <option value="sales">営業部</option>
                  <option value="development">開発部</option>
                  <option value="marketing">マーケティング部</option>
                  <option value="hr">人事部</option>
                  <option value="general_affairs">総務部</option>
                  <option value="finance">経理部</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  役職
                </label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">選択してください</option>
                  <option value="member">一般</option>
                  <option value="senior">主任</option>
                  <option value="manager">係長</option>
                  <option value="section_chief">課長</option>
                  <option value="department_head">部長</option>
                  <option value="executive">役員</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  権限レベル <span className="text-red-500">*</span>
                </label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">選択してください</option>
                  <option value="user">一般ユーザー</option>
                  <option value="manager">管理者</option>
                  <option value="admin">システム管理者</option>
                </select>
                <p className="mt-1 text-sm text-gray-500">
                  一般ユーザー：貸出申請のみ / 管理者：貸出管理 / システム管理者：全機能
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  入社日
                </label>
                <input
                  type="date"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                備考
              </label>
              <textarea
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="ユーザーに関する追加情報があれば記入してください..."
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">権限レベルについて</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• <strong>一般ユーザー：</strong>デバイスの貸出申請、自分の貸出履歴の確認</li>
                <li>• <strong>管理者：</strong>デバイス管理、貸出承認・返却処理、ユーザー管理</li>
                <li>• <strong>システム管理者：</strong>全機能へのアクセス、システム設定</li>
              </ul>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="active"
                defaultChecked
                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="active" className="ml-2 text-sm text-gray-700">
                アクティブユーザーとして登録
              </label>
            </div>

            <div className="flex justify-end space-x-4">
              <Link
                to="/users"
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                キャンセル
              </Link>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                登録
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}