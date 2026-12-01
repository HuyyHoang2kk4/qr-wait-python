/**
 * SCR-02: Trang Đăng ký Tổ chức / Quán mới
 * CẦN LÀM: Gắn form đăng ký (email, mật khẩu >= 8 ký tự có chữ + số, tên hiển thị, tên cửa hàng).
 */
export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border bg-white p-6">
        <h1 className="text-2xl font-bold">Đăng ký Tổ chức Mới</h1>
        <p className="mt-2 text-sm text-slate-500">CẦN LÀM: Gắn form đăng ký tài khoản SCR-02.</p>
      </div>
    </main>
  );
}
