import { FormEvent, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';

type SettingsTab = 'team' | 'branch';
type RoleType = 'Owner' | 'Manager' | 'Staff';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: RoleType;
  branch: string;
  active: boolean;
}

const INITIAL_MEMBERS: TeamMember[] = [
  {
    id: 'mem-1',
    name: 'Nguyễn Minh Quân',
    email: 'quan.nguyen@qrwait.vn',
    role: 'Owner',
    branch: 'Tất cả chi nhánh',
    active: true,
  },
  {
    id: 'mem-2',
    name: 'Trần Thị Mai',
    email: 'mai.tran@qrwait.vn',
    role: 'Manager',
    branch: 'Chi nhánh Quận 1 - Nguyễn Huệ',
    active: true,
  },
  {
    id: 'mem-3',
    name: 'Lê Hoàng Nam',
    email: 'nam.le@qrwait.vn',
    role: 'Staff',
    branch: 'Chi nhánh Quận 1 - Nguyễn Huệ',
    active: true,
  },
  {
    id: 'mem-4',
    name: 'Phạm Quốc Huy',
    email: 'huy.pham@qrwait.vn',
    role: 'Staff',
    branch: 'Chi nhánh Quận 3 - Võ Văn Tần',
    active: true,
  },
  {
    id: 'mem-5',
    name: 'Đặng Thảo Vy',
    email: 'vy.dang@qrwait.vn',
    role: 'Staff',
    branch: 'Chi nhánh Quận 1 - Nguyễn Huệ',
    active: false,
  },
];

const ROLE_CARDS: { role: RoleType; desc: string }[] = [
  { role: 'Staff', desc: 'Chỉ vào màn hình POS Gọi số & nhận Walk-in.' },
  { role: 'Manager', desc: 'Quản lý Hàng chờ, QR Studio, Thống kê chi nhánh.' },
  { role: 'Owner', desc: 'Toàn quyền chuỗi chi nhánh, phân quyền & TV Display.' },
];

export default function SettingsPage() {
  const [branchName, setBranchName] = useState('Chi nhánh Quận 1 - Nguyễn Huệ');
  const [activeTab, setActiveTab] = useState<SettingsTab>('team');

  // Team state
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_MEMBERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Add Member Modal Form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<RoleType>('Staff');
  const [newBranch, setNewBranch] = useState('Chi nhánh Quận 1 - Nguyễn Huệ');

  // Branch & TV Display state
  const [screenToken, setScreenToken] = useState('demo-tv');
  const [confirmResetTokenOpen, setConfirmResetTokenOpen] = useState(false);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [chimePreset, setChimePreset] = useState<'dingdong' | 'soft' | 'tts-only'>('dingdong');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const tvUrl = `${window.location.origin}/display/${screenToken}`;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const filteredMembers = members.filter((m) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
    const matchesRole = roleFilter === 'all' || m.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleToggleMemberActive = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextActive = !m.active;
        showToast(
          nextActive
            ? `Đã mở khóa tài khoản ${m.name}.`
            : `Đã tạm khóa tài khoản ${m.name}.`
        );
        return { ...m, active: nextActive };
      })
    );
  };

  const handleAddMember = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const created: TeamMember = {
      id: `mem-${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      branch: newRole === 'Owner' ? 'Tất cả chi nhánh' : newBranch,
      active: true,
    };
    setMembers((prev) => [created, ...prev]);
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setNewRole('Staff');
    setAddModalOpen(false);
    showToast(`Đã thêm thành viên ${created.name} (${created.role}).`);
  };

  const handleCopyTvUrl = async () => {
    try {
      await navigator.clipboard.writeText(tvUrl);
      showToast('Đã sao chép đường dẫn Màn hình TV.');
    } catch {
      showToast(`Link TV: ${tvUrl}`);
    }
  };

  const handleResetScreenToken = () => {
    const nextToken = `tv_${Math.random().toString(36).slice(2, 10)}`;
    setScreenToken(nextToken);
    setConfirmResetTokenOpen(false);
    showToast('Đã tạo lại Screen Token mới. Vui lòng cập nhật lại trên Smart TV.');
  };

  const handleLogoFileChange = (file: File | undefined) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setLogoPreviewUrl(objectUrl);
    showToast(`Đã tải lên logo: ${file.name}`);
  };

  return (
    <DashboardShell branchName={branchName} onBranchChange={setBranchName}>
      <div className="space-y-6">
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl dark:bg-indigo-600">
            <span className="material-symbols-outlined text-lg text-emerald-400 dark:text-white">
              check_circle
            </span>
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Cài đặt Hệ thống &amp; Phân quyền
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Quản lý tài khoản nhân viên, cấu hình đường dẫn TV Display và âm thanh gọi số.
            </p>
          </div>
          {activeTab === 'team' && (
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <span className="material-symbols-outlined text-lg">person_add</span>
              Thêm thành viên mới
            </button>
          )}
        </div>

        {/* Strictly 2 Tabs per Scope Guard (No Open API / Webhooks tab) */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('team')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'team'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-lg">group</span>
            Thành viên &amp; Phân quyền
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('branch')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'branch'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-lg">tv</span>
            Chi nhánh &amp; TV Display
          </button>
        </div>

        {/* TAB 1: Team & RBAC */}
        {activeTab === 'team' && (
          <div className="space-y-4">
            {/* Search & Filters */}
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
              <div className="relative flex-1">
                <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm theo tên hoặc email nhân viên..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="all">Tất cả vai trò</option>
                <option value="Owner">Owner (Chủ chuỗi)</option>
                <option value="Manager">Manager (Quản lý)</option>
                <option value="Staff">Staff (Nhân viên quầy)</option>
              </select>
            </div>

            {/* Members Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-3">Thành viên</th>
                      <th className="px-5 py-3">Vai trò</th>
                      <th className="px-5 py-3">Chi nhánh áp dụng</th>
                      <th className="px-5 py-3">Trạng thái</th>
                      <th className="px-5 py-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredMembers.map((member) => (
                      <tr
                        key={member.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
                              {member.name
                                .split(' ')
                                .slice(-2)
                                .map((p) => p[0])
                                .join('')}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {member.name}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {member.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              member.role === 'Owner'
                                ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                                : member.role === 'Manager'
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {member.role}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                          {member.branch}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              member.active ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                member.active ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                            />
                            {member.active ? 'Đang hoạt động' : 'Tạm khóa'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {member.role !== 'Owner' && (
                            <button
                              type="button"
                              onClick={() => handleToggleMemberActive(member.id)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                member.active
                                  ? 'border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40'
                                  : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-900 dark:hover:bg-emerald-950/40'
                              }`}
                            >
                              {member.active ? 'Khóa tài khoản' : 'Mở khóa'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Branch & TV Display */}
        {activeTab === 'branch' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* TV Link & Security Card */}
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-base font-bold text-slate-900 dark:text-white">
                    Đường dẫn Màn hình TV Công cộng (Public Kiosk URL)
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Mở link này ở chế độ toàn màn hình (F11) trên Smart TV tại sảnh chờ. Không cần đăng nhập.
                  </p>
                </div>
                <a
                  href={`/display/${screenToken}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                >
                  <span className="material-symbols-outlined text-base">open_in_new</span>
                  Mở thử TV
                </a>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  readOnly
                  value={tvUrl}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleCopyTvUrl}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                >
                  <span className="material-symbols-outlined text-base">content_copy</span>
                  Copy Link
                </button>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center dark:border-amber-900/60 dark:bg-amber-950/30">
                <div className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                  <strong>Đổi Screen Token:</strong> Nếu link TV bị lộ ra ngoài, hãy tạo lại token mới để ngắt kết nối ngay các màn hình cũ.
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmResetTokenOpen(true)}
                  className="shrink-0 rounded-xl border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:hover:bg-rose-950/40"
                >
                  Tạo lại Token
                </button>
              </div>

              {/* Audio / TTS Settings */}
              <div className="space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Cài đặt Âm thanh &amp; Giọng đọc TV Mặc định
                </h3>

                <label className="flex cursor-pointer items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      Tự động đọc số thứ tự bằng giọng Tiếng Việt (TTS)
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Ví dụ: &quot;Xin mời số A không hai năm đến Quầy một&quot;.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={ttsEnabled}
                    onChange={(e) => {
                      setTtsEnabled(e.target.checked);
                      showToast('Đã lưu tùy chọn giọng đọc TTS mặc định.');
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </label>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Nhạc chuông báo hiệu trước khi gọi
                  </label>
                  <select
                    value={chimePreset}
                    onChange={(e) => {
                      setChimePreset(e.target.value as typeof chimePreset);
                      showToast('Đã cập nhật kiểu chuông thông báo TV.');
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="dingdong">Chuông Đinh-Đoong chuẩn (2 âm)</option>
                    <option value="soft">Âm báo nhẹ nhàng (Nhà hàng yên tĩnh)</option>
                    <option value="tts-only">Không chuông — Chỉ phát giọng đọc</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Brand Logo Upload Card */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-headline text-base font-bold text-slate-900 dark:text-white">
                Logo Thương hiệu Chi nhánh
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Logo hiển thị trên góc trên màn hình TV Display, trang Check-in và Poster QR Studio.
              </p>

              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-800/50">
                {logoPreviewUrl ? (
                  <img
                    src={logoPreviewUrl}
                    alt="Brand logo preview"
                    className="h-24 w-24 rounded-2xl object-contain shadow-sm"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
                    <span className="material-symbols-outlined text-4xl">qr_code_scanner</span>
                  </div>
                )}
                <div className="mt-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {branchName}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  PNG, SVG hoặc JPG nền trong suốt (tối đa 2MB)
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  <label className="cursor-pointer rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700">
                    Thay đổi ảnh
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLogoFileChange(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                  {logoPreviewUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setLogoPreviewUrl(null);
                        showToast('Đã khôi phục logo mặc định.');
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Xóa ảnh
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Member Modal */}
        {addModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <form
              onSubmit={handleAddMember}
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-lg font-bold text-slate-900 dark:text-white">
                  Thêm thành viên mới
                </h3>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Họ và tên
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="VD: Hoàng Văn An"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Email đăng nhập
                    </label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="an.hoang@qrwait.vn"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mật khẩu khởi tạo
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Chọn vai trò (RBAC)
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2.5">
                    {ROLE_CARDS.map((card) => (
                      <button
                        key={card.role}
                        type="button"
                        onClick={() => setNewRole(card.role)}
                        className={`rounded-xl border p-2.5 text-left transition ${
                          newRole === card.role
                            ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/40'
                            : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {card.role}
                        </div>
                        <div className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                          {card.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {newRole !== 'Owner' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Chi nhánh phân công
                    </label>
                    <select
                      value={newBranch}
                      onChange={(e) => setNewBranch(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    >
                      <option>Chi nhánh Quận 1 - Nguyễn Huệ</option>
                      <option>Chi nhánh Quận 3 - Võ Văn Tần</option>
                      <option>Chi nhánh Thảo Điền - TP. Thủ Đức</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Tạo tài khoản
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Confirm Reset Screen Token Modal */}
        {confirmResetTokenOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3 text-rose-600">
                <span className="material-symbols-outlined text-2xl">warning</span>
                <h3 className="font-headline text-lg font-bold text-slate-900 dark:text-white">
                  Tạo lại Screen Token cho TV?
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Đường dẫn TV cũ sẽ ngắt kết nối ngay lập tức. Bạn cần mở đường dẫn mới trên TV ở sảnh chờ để tiếp tục hiển thị.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmResetTokenOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleResetScreenToken}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  Xác nhận tạo lại
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
