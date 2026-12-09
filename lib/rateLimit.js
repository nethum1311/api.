const cache = new Map();

export function checkRateLimit(identifier, limit = 30, windowMs = 60000) {
  const now = Date.now();
  const record = cache.get(identifier) || { count: 0, resetTime: now + windowMs };

  if (now > record.resetTime) {
    record.count = 1;
    record.resetTime = now + windowMs;
  } else {
    record.count++;
  }

  cache.set(identifier, record);

  return {
    isAllowed: record.count <= limit,
    remaining: Math.max(0, limit - record.count),
    resetTime: record.resetTime
  };
}
