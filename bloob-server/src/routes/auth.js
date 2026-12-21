import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { signToken, requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

// REGISTRATION //
authRouter.post('/register', (req, res) => {
    const { username, password } = req.body ?? {};
    const errors = {}

    // Validation de champs
    if (typeof username !== 'string' || !/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
        errors.username = '3 to 20 letters, digits or underscores';     }
    if (password.length < 6) {      
        errors.password = 'At least 6 characters';
    } 

    if (Object.keys(errors).length > 0) {
        res.status(400).json({ error: {message: 'Validation failed', errors}});
        return;
    }

    // Check si username exist dans la bd
    if (db.prepare('SELECT 1 FROM users WHERE username = ?').get(username)) {
        res.status(409).json({ error: {message: 'Username already taken', errors: { username: 'Already taken' }} });
        return;
    }

    // Hacher le password et insertion du user
    const hashPassword = bcrypt.hashSync(password, 10);
    const passwordInsertion = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(username, hashPassword);

    // id du user inserer pour son Token (signToken)
    const id = Number(passwordInsertion.lastInsertRowid);
    db.prepare('INSERT INTO stats (user_id) VALUES (?)').run(id);
    return res.status(201).json({ token: signToken(id), user: { id, username, role: 'player'} });

});

// LOGIN //
authRouter.post('/login', (req, res) => {
    const { username, password } = req.body ?? {};
    const errors = {};

    // Validation de champs
    if (typeof username !== 'string' || !/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
        errors.username = '3 to 20 letters, digits or underscores';     
    }
    if (typeof password !== 'string' || password.length < 6) {      
        errors.password = 'At least 6 characters';
    }     
    if (Object.keys(errors).length > 0) {
        res.status(400).json({ error: {message: 'Validation failed', errors}});
        return;
    }

    // Check si username exist et password
    const userValid = db.prepare('SELECT id, username, password_hash, role FROM users WHERE username = ?').get(username);
    if (!userValid) {
        res.status(401).json({ error: {message: 'Invalid username'}});
        return;
    }
    const passwordValid = bcrypt.compareSync(password, userValid.password_hash);
    if (!passwordValid) {
        res.status(401).json({ error: {message: 'Invalid password'}});
        return;
    }

    return res.status(200).json({ token: signToken(userValid.id), user: { id: userValid.id, username: userValid.username, role: userValid.role}});

});


// Route /me pour que l'app Vue sait qui est connecter, surtout pour voir si user est admin
authRouter.get('/me', requireAuth, (req, res) => {
    const user = db.prepare('SELECT id, username, role FROM users WHERE id =?').get(req.user.id);
    return res.status(200).json({ user })
});

// DELETE YOUR ACCOUNT
authRouter.delete('/me', requireAuth, (req, res) => {

    const { password } = req.body ?? {};

    if(typeof password !== 'string' || password === ''){
        res.status(400).json({error : {message : 'Password required', errors: { password : 'Password required' }}});
        return;
    }

    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
    if(!user || !bcrypt.compareSync(password, user.password_hash)){
        res.status(403).json({error: {message : 'Wrong password', errors: {password : 'Wrong password'}}});
        return;
    }

    const removeAccount = db.transaction((id) => {
        db.prepare('DELETE FROM stats WHERE user_id = ?').run(id);
        db.prepare('DELETE FROM users WHERE id = ?').run(id);
    });
    
    removeAccount(req.user.id);
    return res.status(200).json({ok : true});
});


