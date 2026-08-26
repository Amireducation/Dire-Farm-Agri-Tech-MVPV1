import { User, Role, Permission, JwtTokenPayload, UserSession } from '../types';

/**
 * Standard RBAC Permissions by Role
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  farmer: [
    'MANAGE_HERD',
    'VIEW_HERD',
    'MANAGE_BREEDING',
    'MANAGE_HEALTH',
    'CREATE_LISTING',
    'VIEW_FINANCE',
  ],
  seller: [
    'CREATE_LISTING',
    'VIEW_HERD',
    'VIEW_FINANCE',
    'MANAGE_HEALTH',
  ],
  buyer: [
    'BUY_LIVESTOCK',
    'RELEASE_ESCROW',
    'VIEW_FINANCE',
  ],
  admin: [
    'MANAGE_HERD',
    'VIEW_HERD',
    'MANAGE_BREEDING',
    'MANAGE_HEALTH',
    'CREATE_LISTING',
    'BUY_LIVESTOCK',
    'RELEASE_ESCROW',
    'VIEW_FINANCE',
    'MANAGE_USERS',
    'VIEW_MOA_REPORTS',
    'CONFIGURE_PLATFORM',
    'AUDIT_LOGS',
  ],
};

/**
 * Base64 URL encode helper
 */
function base64UrlEncode(str: string): string {
  try {
    return btoa(unescape(encodeURIComponent(str)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch {
    return btoa(str);
  }
}

/**
 * Base64 URL decode helper
 */
function base64UrlDecode(str: string): string {
  try {
    let output = str.replace(/-/g, '+').replace(/_/g, '/');
    switch (output.length % 4) {
      case 0:
        break;
      case 2:
        output += '==';
        break;
      case 3:
        output += '=';
        break;
      default:
        throw new Error('Illegal base64url string!');
    }
    return decodeURIComponent(escape(atob(output)));
  } catch {
    return atob(str);
  }
}

/**
 * Generates a realistic JWT token with standard Header, Payload, and Signature
 * Token expires after expiresInHours (defaults to 24 hours per AUTH-006).
 */
export function generateJwtToken(user: User, expiresInHours = 24): string {
  const header = {
    alg: 'HS256',
    typ: 'JWT',
  };

  const nowSeconds = Math.floor(Date.now() / 1000);
  const expSeconds = nowSeconds + expiresInHours * 3600;

  const payload: JwtTokenPayload = {
    sub: user.id,
    email: user.email,
    phone: user.phone,
    role: user.role,
    name: user.fullName,
    iat: nowSeconds,
    exp: expSeconds,
    iss: 'https://auth.direfarms.et',
    permissions: ROLE_PERMISSIONS[user.role] || [],
  };

  const headerEncoded = base64UrlEncode(JSON.stringify(header));
  const payloadEncoded = base64UrlEncode(JSON.stringify(payload));

  // Simulated HMAC-SHA256 signature representation
  const signatureRaw = `sig_${user.id}_${expSeconds}_direfarms_secret_key_2026`;
  const signatureEncoded = base64UrlEncode(signatureRaw).slice(0, 43);

  return `${headerEncoded}.${payloadEncoded}.${signatureEncoded}`;
}

/**
 * Decodes a JWT token into its payload
 */
export function decodeJwtToken(token: string): JwtTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const payloadJson = base64UrlDecode(parts[1]);
    return JSON.parse(payloadJson) as JwtTokenPayload;
  } catch (err) {
    console.error('Failed to decode JWT token', err);
    return null;
  }
}

/**
 * Checks if a JWT token is expired
 */
export function isJwtTokenExpired(token: string): boolean {
  const payload = decodeJwtToken(token);
  if (!payload || !payload.exp) return true;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSeconds;
}

/**
 * Formats time remaining for a token
 */
export function getTokenTimeRemaining(token: string): { hours: number; minutes: number; seconds: number; isExpired: boolean } {
  const payload = decodeJwtToken(token);
  if (!payload || !payload.exp) return { hours: 0, minutes: 0, seconds: 0, isExpired: true };

  const nowSeconds = Math.floor(Date.now() / 1000);
  const diffSeconds = payload.exp - nowSeconds;

  if (diffSeconds <= 0) {
    return { hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const hours = Math.floor(diffSeconds / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;

  return { hours, minutes, seconds, isExpired: false };
}

/**
 * Creates default active user sessions for simulation
 */
export function createInitialUserSessions(userId: string): UserSession[] {
  const now = new Date().toISOString();
  return [
    {
      id: `sess-${userId}-web-curr`,
      userId,
      device: 'Desktop Workstation (Chrome 128 / macOS)',
      browser: 'Google Chrome',
      os: 'macOS Sonoma',
      ipAddress: '197.156.77.102 (Ethio Telecom, Addis Ababa)',
      location: 'Addis Ababa, Ethiopia',
      createdAt: now,
      lastActiveAt: now,
      isCurrentSession: true,
    },
    {
      id: `sess-${userId}-mobile-1`,
      userId,
      device: 'Samsung Galaxy A54 (TeleBirr Mini-App)',
      browser: 'TeleBirr SuperApp Webview',
      os: 'Android 14',
      ipAddress: '196.188.241.15 (Ethio 4G LTE, Bishoftu)',
      location: 'Bishoftu / Debre Zeit, Ethiopia',
      createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      lastActiveAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      isCurrentSession: false,
    },
  ];
}
