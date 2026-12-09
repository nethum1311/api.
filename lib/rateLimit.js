const cache = new Map();

export function checkRateLimit(identifier, limit = 60, windowMs = 60000) {
  const now = Date.now();
  let record = cache.get(identifier) || { count: 0, resetTime: now + windowMs };

  if (now > record.resetTime) {
    record = { count: 1, resetTime: now + windowMs };
  } else {
    record.count++;
  }
  cache.set(identifier, record);

  if (cache.size > 5000) cache.clear(); 

  return {
    isAllowed: record.count <= limit,
    remaining: Math.max(0, limit - record.count),
  };
}
