/**
 * SCR-02: Trang Đăng nhập (Email/Mật khẩu + Google SSO)
 * CẦN LÀM: Sau khi đăng nhập xong, chuyển OWNER/MANAGER -> /dashboard, STAFF -> /staff/panel.
 */
export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border bg-white p-6">
        <h1 className="text-2xl font-bold">Đăng nhập QR Wait</h1>
        <p className="mt-2 text-sm text-slate-500">CẦN LÀM: Gắn form đăng nhập SCR-02 & nút Google SSO.</p>
      </div>
    </main>
  );
}
