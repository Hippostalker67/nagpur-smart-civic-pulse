import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, TokenPayload } from './jwt';

export function getUserFromRequest(req: NextRequest): TokenPayload | null {
  // Check cookie 'auth_token'
  const cookieToken = req.cookies.get('auth_token')?.value;
  if (cookieToken) {
    const payload = verifyToken(cookieToken);
    if (payload) return payload;
  }

  // Check Authorization Bearer header
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    const payload = verifyToken(token);
    if (payload) return payload;
  }

  return null;
}

export function requireAuth(req: NextRequest, allowedRoles?: ('CITIZEN' | 'ADMIN')[]) {
  const user = getUserFromRequest(req);

  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: 'Authentication required. Please login.' },
        { status: 401 }
      ),
      user: null,
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: 'Forbidden. Administrative access required.' },
        { status: 403 }
      ),
      user: null,
    };
  }

  return { errorResponse: null, user };
}
