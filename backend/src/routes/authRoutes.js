import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const { email, password, name, role, company, phone } = req.body || {};
    if (!email || !password || String(password).length < 4) {
      return res.status(400).json({ error: 'Email dan password (minimal 4 karakter) wajib diisi.' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Email sudah terdaftar. Silakan masuk menggunakan akun Anda.' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const displayName = String(name || cleanEmail.split('@')[0] || 'Engineer').trim().slice(0, 120);
    const userRole = String(role || 'Naval Architect / Marine Engineer').trim().slice(0, 80);
    const cleanCompany = company ? String(company).trim().slice(0, 160) : null;
    const cleanPhone = phone ? String(phone).trim().slice(0, 40) : null;

    const result = await query(
      'INSERT INTO users (email, name, password_hash, role, company, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [cleanEmail, displayName, passwordHash, userRole, cleanCompany, cleanPhone]
    );
    const user = {
      id: result.insertId,
      email: cleanEmail,
      username: cleanEmail,
      name: displayName,
      role: userRole,
      company: cleanCompany,
      phone: cleanPhone
    };
    const token = signToken(user);
    return res.status(201).json({ user: { ...user, token }, token });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, username, password } = req.body || {};
    const loginId = String(email || username || '').trim().toLowerCase();
    if (!loginId || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi.' });
    }
    const rows = await query(
      'SELECT id, email, name, password_hash, role, company, phone, created_at FROM users WHERE email = ? LIMIT 1',
      [loginId]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Email atau password salah.' });
    }
    const userRow = rows[0];
    const valid = await bcrypt.compare(String(password), userRow.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Email atau password salah.' });
    }
    const user = {
      id: userRow.id,
      email: userRow.email,
      username: userRow.email,
      name: userRow.name,
      role: userRow.role,
      company: userRow.company,
      phone: userRow.phone,
      createdAt: userRow.created_at
    };
    const token = signToken(user);
    return res.json({ user: { ...user, token }, token });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      'SELECT id, email, name, role, company, phone, created_at AS createdAt, updated_at AS updatedAt FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user: { ...rows[0], username: rows[0].email } });
  } catch (err) {
    return next(err);
  }
});

router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const { name, role, company, phone } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Nama lengkap wajib diisi.' });
    }
    await query(
      `UPDATE users
       SET name = ?, role = ?, company = ?, phone = ?
       WHERE id = ?`,
      [
        String(name).trim().slice(0, 120),
        String(role || 'Naval Architect / Marine Engineer').trim().slice(0, 80),
        company ? String(company).trim().slice(0, 160) : null,
        phone ? String(phone).trim().slice(0, 40) : null,
        req.user.id
      ]
    );
    const rows = await query(
      'SELECT id, email, name, role, company, phone, created_at AS createdAt, updated_at AS updatedAt FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    return res.json({ user: { ...rows[0], username: rows[0].email } });
  } catch (err) {
    return next(err);
  }
});

export default router;
