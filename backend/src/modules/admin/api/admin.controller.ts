import { Router, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { DatabaseService } from '../../../shared/database/database.service';
import { authMiddleware, AuthenticatedRequest, requireRole } from '../../../shared/middleware/auth.middleware';
import { recordAudit } from '../../../shared/audit/audit.service';

const router = Router();
const db = DatabaseService.getInstance().db;

router.get('/activity', authMiddleware, requireRole('ADMIN'), (req: AuthenticatedRequest, res: Response) => {
  const rows = db.prepare(`
    SELECT a.*, u.name AS user_name, u.email AS user_email
    FROM audit_logs a LEFT JOIN users u ON u.id = a.user_id
    ORDER BY a.created_at DESC LIMIT 200
  `).all();
  res.json(rows);
});

router.post('/backup', authMiddleware, requireRole('ADMIN'), (req: AuthenticatedRequest, res: Response) => {
  const source = process.env.ULMS_DATABASE_PATH || path.resolve(__dirname, '../../../../ulms_database.sqlite');
  const backupDir = path.resolve(path.dirname(source), 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const filename = `ulms-${new Date().toISOString().replace(/[:.]/g, '-')}.sqlite`;
  const target = path.join(backupDir, filename);
  fs.copyFileSync(source, target);
  recordAudit(req.user!.id, 'BACKUP_DATABASE', 'DATABASE', { filename, sizeBytes: fs.statSync(target).size });
  res.status(201).json({ message: 'Đã sao lưu database', filename, path: target, sizeBytes: fs.statSync(target).size });
});

export const adminRouter = router;
