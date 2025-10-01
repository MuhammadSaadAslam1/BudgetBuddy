import crypto from 'crypto';

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function verifyPassword(password: string, hashedPassword: string): boolean {
  const hash = hashPassword(password);
  return hash === hashedPassword;
}

const SECRET = process.env.SESSION_SECRET || 'default-secret-key-for-dev';
const TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000;

export function generateToken(userId: string): string {
  const timestamp = Date.now().toString();
  const payload = `${userId}:${timestamp}`;
  const signature = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  const token = `${payload}:${signature}`;
  return Buffer.from(token).toString('base64');
}

export function verifyToken(token: string): string | null {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 3) return null;
    
    const [userId, timestamp, providedSignature] = parts;
    const payload = `${userId}:${timestamp}`;
    const expectedSignature = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
    
    if (providedSignature !== expectedSignature) {
      return null;
    }
    
    const tokenAge = Date.now() - parseInt(timestamp);
    if (tokenAge > TOKEN_EXPIRY) {
      return null;
    }
    
    return userId;
  } catch {
    return null;
  }
}
