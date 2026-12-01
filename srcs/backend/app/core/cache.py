from cachetools import TTLCache

# 4 in-memory cache regions replacing Redis for single-node 512MB RAM deployment:
# 1. jwt_blacklist: user_id (str) -> revoked_at (float epoch) for FR-004 instant logout
jwt_blacklist: TTLCache[str, float] = TTLCache(maxsize=10_000, ttl=3600)

# 2. login_attempts: email (str) -> failed_count (int) for 5-attempt / 5-min brute-force lock
login_attempts: TTLCache[str, int] = TTLCache(maxsize=10_000, ttl=300)

# 3. recall_cooldown: ticket_id (str) -> last_recall_epoch (float) for BRL-006 (15s cooldown)
recall_cooldown: TTLCache[str, float] = TTLCache(maxsize=20_000, ttl=15)

# 4. queue_snapshot: queue_id (str) -> cached summary dict for hot reads
queue_snapshot: TTLCache[str, dict] = TTLCache(maxsize=5_000, ttl=5)
