import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { getOrCreateDeviceToken } from '@/lib/deviceToken';

const PARTY_CHIPS = [
  { label: '1', value: 1 },
  { label: '2', value: 2 },
  { label: '3', value: 3 },
  { label: '4', value: 4 },
  { label: '5+', value: 5 },
];

/**
 * SCR-06: Form Khách hàng Quét mã QR Lấy số (Bám sát SCR-06_Customer_Checkin.html)
 * Zero-PII: Tuyệt đối không thu thập số điện thoại / email.
 */
export default function CheckinPage() {
  const { qrToken } = useParams();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = displayName.trim();
    if (cleaned.length < 2 || cleaned.length > 30) {
      setErrorMsg('Vui lòng nhập tên từ 2 đến 30 ký tự để nhân viên gọi số.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);

    // Lưu deviceToken theo BRL-009
    getOrCreateDeviceToken();

    window.setTimeout(() => {
      setSubmitting(false);
      navigate('/ticket/demo-a025', {
        state: {
          ticketNumber: 'A-025',
          displayName: cleaned,
          partySize,
          notes: notes.trim(),
          qrToken,
        },
      });
    }, 550);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white font-body text-gray-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      <main className="relative flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-between px-5 py-5 sm:py-7">
          <div>
            {/* Top Brand Header */}
            <header className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-slate-800">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">qr_code_2</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-headline text-sm font-semibold tracking-tight text-gray-900 dark:text-white">
                    QR-Wait
                  </span>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600 dark:bg-slate-800 dark:text-slate-300">
                    Chi nhánh Quận 1
                  </span>
                </div>
              </Link>
              <ThemeToggle />
            </header>

            {/* Queue Info Section */}
            <div className="mb-6 mt-5 flex flex-col items-center text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                HÀNG CHỜ BÀN 1–4 NGƯỜI
              </p>
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-amber-200/60 bg-amber-50 px-3 py-1.5 text-[13px] font-medium text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
                <span className="material-symbols-outlined text-sm text-amber-600">
                  hourglass_top
                </span>
                <span>3 nhóm đang chờ • ~10 phút</span>
              </div>
              {qrToken && (
                <span className="mt-2 text-[11px] text-gray-400">Mã QR phiên: {qrToken}</span>
              )}
            </div>

            {/* Check-in Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  className="mb-1.5 block text-xs font-medium text-gray-700 dark:text-slate-300"
                  htmlFor="customerName"
                >
                  Tên của bạn <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <span className="material-symbols-outlined text-[18px]">person</span>
                  </div>
                  <input
                    id="customerName"
                    type="text"
                    autoComplete="off"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ví dụ: Anh Nam, Chị Linh..."
                    className={`h-11 w-full rounded-lg border bg-white pl-9 pr-3.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 dark:bg-slate-900 dark:text-white ${
                      errorMsg
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                        : 'border-gray-200 focus:border-indigo-600 focus:ring-indigo-600 dark:border-slate-700'
                    }`}
                  />
                </div>
                {errorMsg && <p className="mt-1 text-xs font-medium text-red-600">{errorMsg}</p>}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-medium text-gray-700 dark:text-slate-300">
                    Số lượng người <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    {partySize >= 5 ? '5+ người' : `${partySize} người`}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {PARTY_CHIPS.map((chip) => {
                    const active = partySize === chip.value;
                    return (
                      <button
                        key={chip.value}
                        type="button"
                        onClick={() => setPartySize(chip.value)}
                        className={`flex h-10 items-center justify-center rounded-lg border text-sm transition-all duration-150 active:scale-95 ${
                          active
                            ? 'border-indigo-600 bg-indigo-600 font-semibold text-white shadow-sm'
                            : 'border-gray-200 bg-gray-50 font-medium text-gray-700 hover:bg-gray-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  className="mb-1.5 block text-xs font-medium text-gray-700 dark:text-slate-300"
                  htmlFor="customerNote"
                >
                  Ghi chú{' '}
                  <span className="text-xs font-normal text-gray-400">(Không bắt buộc)</span>
                </label>
                <textarea
                  id="customerNote"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ví dụ: Cần ghế trẻ em, ngồi cạnh cửa sổ..."
                  className="w-full resize-none rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 font-headline text-sm font-semibold tracking-wide text-white shadow-sm transition-all hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-75"
                >
                  <span>{submitting ? 'Đang tạo vé...' : 'LẤY SỐ NGAY'}</span>
                  <span className="material-symbols-outlined text-lg">
                    {submitting ? 'sync' : 'arrow_forward'}
                  </span>
                </button>
              </div>
            </form>
          </div>

          <footer className="mt-8 flex items-center justify-center gap-1.5 border-t border-gray-50 pb-2 pt-4 text-center text-xs text-gray-400 dark:border-slate-800">
            <span className="material-symbols-outlined text-[16px]">verified_user</span>
            <span>Không cần cài app • Tuyệt đối không lưu số điện thoại hay thông tin cá nhân</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
