/**
 * Rate Limiting Middleware
 * Prevents API abuse and brute-force attacks
 */

const rateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const requests = new Map();

  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Initialize or get IP data
    if (!requests.has(ip)) {
      requests.set(ip, []);
    }

    const ipRequests = requests.get(ip);
    
    // Remove old requests outside window
    const recentRequests = ipRequests.filter(timestamp => timestamp > windowStart);
    requests.set(ip, recentRequests);

    // Check if limit exceeded
    if (recentRequests.length >= maxRequests) {
      const retryAfter = Math.ceil((recentRequests[0] + windowMs - now) / 1000);
      
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
        retryAfter: retryAfter,
        timestamp: new Date().toISOString()
      });
    }

    // Add current request
    recentRequests.push(now);
    requests.set(ip, recentRequests);

    // Clean up old IPs periodically
    if (requests.size > 1000) {
      for (const [ipKey, ipReqs] of requests.entries()) {
        if (ipReqs.length === 0) {
          requests.delete(ipKey);
        }
      }
    }

    next();
  };
};

module.exports = rateLimit;
