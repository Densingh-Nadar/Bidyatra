import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';

// Role-protected endpoints. Real customer, driver and admin features will live under these paths.
const router = Router();
const ping = (area) => (req, res) => res.json({ ok: true, area, user: { id: req.user.id, name: req.user.name } });

router.get('/customer/ping', authenticate, requireRole('customer'), ping('customer'));
router.get('/driver/ping', authenticate, requireRole('driver'), ping('driver'));
router.get('/admin/ping', authenticate, requireRole('admin'), ping('admin'));

export default router;
