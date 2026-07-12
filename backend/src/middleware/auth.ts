import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
    user?: { id: string; email: string; role: string };
}

// ─── JWT verify middleware ────────────────────────────────────────────────────

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Missing or invalid authorization header' });
        return;
    }
    const token = header.slice(7);
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
            id: string; email: string; role: string;
        };
        req.user = payload;
        next();
    } catch {
        res.status(401).json({ error: 'Token expired or invalid' });
    }
}

// ─── RBAC role guard factory ──────────────────────────────────────────────────

export function requireRole(...roles: string[]) {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                error: `Role '${req.user.role}' is not authorized. Required: ${roles.join(' | ')}`,
            });
            return;
        }
        next();
    };
}

// ─── Helper to sign tokens ────────────────────────────────────────────────────

export function signAccessToken(payload: { id: string; email: string; role: string }) {
    return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '8h' });
}

export function signRefreshToken(payload: { id: string }) {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' });
}
