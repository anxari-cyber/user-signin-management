const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;
type Bucket = { count: number; expiresAt: number };
const failures = new Map<string, Bucket>();

function activeBucket(key: string, now: number) {
  const bucket = failures.get(key);
  if (!bucket || bucket.expiresAt <= now) {
    failures.delete(key);
    return null;
  }
  return bucket;
}

export function isLoginBlocked(keys: string[]) {
  const now = Date.now();
  return keys.some((key) => (activeBucket(key, now)?.count ?? 0) >= MAX_FAILURES);
}

export function recordLoginFailure(keys: string[]) {
  const now = Date.now();
  for (const key of keys) {
    const bucket = activeBucket(key, now);
    failures.set(key, { count: (bucket?.count ?? 0) + 1, expiresAt: now + WINDOW_MS });
  }
  if (failures.size > 10_000) {
    for (const [key, bucket] of failures) {
      if (bucket.expiresAt <= now) failures.delete(key);
    }
  }
}

export function clearLoginFailures(keys: string[]) {
  for (const key of keys) failures.delete(key);
}
