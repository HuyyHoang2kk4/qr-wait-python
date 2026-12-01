from cachetools import TTLCache

# 4 vùng nhớ tạm trong RAM (thay cho Redis để chạy nhẹ trên server 512MB RAM):
# 1. jwt_blacklist: lưu user_id -> thời điểm bị khóa tài khoản (FR-004) để chặn token ngay lập tức
jwt_blacklist: TTLCache[str, float] = TTLCache(maxsize=10_000, ttl=3600)

# 2. login_attempts: đếm số lần nhập sai mật khẩu theo email (tự xóa sau 300 giây = 5 phút)
login_attempts: TTLCache[str, int] = TTLCache(maxsize=10_000, ttl=300)

# 3. recall_cooldown: lưu thời điểm gọi lại gần nhất của vé (chặn bấm liên tiếp trong 15 giây - BRL-006)
recall_cooldown: TTLCache[str, float] = TTLCache(maxsize=20_000, ttl=15)

# 4. queue_snapshot: lưu tạm thống kê hàng chờ trong 5 giây để giảm tải truy vấn Database
queue_snapshot: TTLCache[str, dict] = TTLCache(maxsize=5_000, ttl=5)
