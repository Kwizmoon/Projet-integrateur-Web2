import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { db } from '../db.js';

// Creer le jeton de connexion(jwt) qu'on renvoie au user
export function signToken(userId) {
    return jwt.sign({ sub: String(userId) }, config.jwtSecret, {expiresIn: '7d'});
}

export function requireAuth(req, res, next) {
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    let user;

    try {
        const payload = jwt.verify(token, config.jwtSecret);
        user = db.prepare('SELECT id, role FROM users WHERE id =?').get(Number(payload.sub));
    } catch (error) {
        user = undefined; // token mauvais ou expire
    }

    if(!user) {
        res.status(401).json({ error: {message: 'Authentification required'}});
        return;
    }

    req.user = user;
    next();
}

export function requireRole(role) {
    return (req, res, next) => {
        if (req.user?.role !== role) {
            res.status(403).json({ error: {message: `${role} role required`}});
            return;
        }
        next();
    };
}