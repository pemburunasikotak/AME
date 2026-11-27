import { Router } from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import {
  buildQrisPayload,
  generateQrCodeDataUrl,
  formatInvoiceData
} from '../services/qrisService.js';

const router = Router();

// GET /api/v1/payments - List all payment transactions for current user
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT id, invoice_number AS invoiceNumber,
              plan_name AS planName, amount_idr AS amountIdr,
              qris_reference AS qrisReference, qr_string AS qrString,
              status, created_at AS createdAt, paid_at AS paidAt,
              expires_at AS expiresAt
       FROM payments
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 30`,
      [req.user.id]
    );

    // If any row lacks invoiceNumber, backfill
    for (const r of rows) {
      if (!r.invoiceNumber) {
        r.invoiceNumber = `INV/ARUS/2026/${String(r.id).padStart(5, '0')}`;
      }
      if (!r.expiresAt) {
        r.expiresAt = new Date(new Date(r.createdAt).getTime() + 30 * 60 * 1000).toISOString();
      }
    }

    const activePaid = rows.find((r) => r.status === 'paid') || null;

    return res.json({
      activePlan: activePaid ? activePaid.planName : 'Free / Studio Access',
      items: rows
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/payments/:id/invoice - Full structured invoice with QRIS code and instructions
router.get('/:id/invoice', requireAuth, async (req, res, next) => {
  try {
    const users = await query(
      'SELECT id, name, email, role, company, phone FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    const user = users[0] || null;

    const rows = await query(
      `SELECT id, user_id, invoice_number, plan_name, amount_idr,
              qris_reference, qr_string, status, created_at, paid_at, expires_at
       FROM payments
       WHERE id = ? AND user_id = ? LIMIT 1`,
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const invoice = await formatInvoiceData(rows[0], user);
    return res.json({ invoice });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/payments/qris - Generate new QRIS payment invoice
router.post('/qris', requireAuth, async (req, res, next) => {
  try {
    const { planName = 'ARUS Pro Engineer (Monthly)', amountIdr = 150000 } = req.body || {};
    const amount = Math.max(1000, Math.round(Number(amountIdr) || 150000));
    const qrisRef = `ARUS-QRIS-${req.user.id}-${Date.now()}`;
    const invNumber = `INV/ARUS/2026/${Date.now().toString().slice(-6)}`;
    const qrisPayload = buildQrisPayload({ amount, qrisRef });

    const result = await query(
      `INSERT INTO payments (user_id, invoice_number, plan_name, amount_idr, qris_reference, qr_string, status, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 30 MINUTE))`,
      [req.user.id, invNumber, String(planName).slice(0, 120), amount, qrisRef, qrisPayload]
    );

    const users = await query(
      'SELECT id, name, email, role, company, phone FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    const user = users[0] || null;

    const invoice = await formatInvoiceData(
      {
        id: result.insertId,
        invoice_number: invNumber,
        plan_name: String(planName).slice(0, 120),
        amount_idr: amount,
        qris_reference: qrisRef,
        qr_string: qrisPayload,
        status: 'pending',
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        paid_at: null
      },
      user
    );

    return res.status(201).json({
      message: 'Invoice QRIS berhasil diterbitkan',
      payment: {
        id: result.insertId,
        invoiceNumber: invNumber,
        planName: String(planName).slice(0, 120),
        amountIdr: amount,
        qrisReference: qrisRef,
        status: 'pending',
        createdAt: invoice.createdAt,
        expiresAt: invoice.expiresAt
      },
      invoice
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/payments/:id/confirm - Confirm QRIS payment
router.post('/:id/confirm', requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `UPDATE payments
       SET status = 'paid', paid_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Payment invoice not found' });
    }

    const users = await query(
      'SELECT id, name, email, role, company, phone FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    const user = users[0] || null;

    const rows = await query(
      `SELECT id, user_id, invoice_number, plan_name, amount_idr,
              qris_reference, qr_string, status, created_at, paid_at, expires_at
       FROM payments WHERE id = ? LIMIT 1`,
      [req.params.id]
    );

    const invoice = await formatInvoiceData(rows[0], user);

    return res.json({
      message: 'Pembayaran QRIS berhasil dikonfirmasi',
      payment: rows[0],
      invoice
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
