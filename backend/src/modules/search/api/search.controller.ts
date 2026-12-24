import { Router, Response } from 'express';
import { DatabaseService } from '../../../shared/database/database.service';
import { authMiddleware, AuthenticatedRequest } from '../../../shared/middleware/auth.middleware';

const router = Router();
const db = DatabaseService.getInstance().db;

router.get('/', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const query = String(req.query.q || '').trim();
  if (query.length < 2) {
    res.status(400).json({ error: 'Từ khóa tìm kiếm phải có ít nhất 2 ký tự' });
    return;
  }
  const like = `%${query}%`;
  const courses = db.prepare(`SELECT id, code, title, semester, 'COURSE' AS type FROM courses WHERE code LIKE ? OR title LIKE ? LIMIT 10`).all(like, like);
  const assignments = db.prepare(`SELECT a.id, a.title, a.deadline, c.code AS course_code, 'ASSIGNMENT' AS type FROM assignments a JOIN courses c ON c.id = a.course_id WHERE a.title LIKE ? OR a.description LIKE ? LIMIT 10`).all(like, like);
  const students = req.user!.role === 'STUDENT' ? [] : db.prepare(`SELECT id, code, name, email, role, 'USER' AS type FROM users WHERE code LIKE ? OR name LIKE ? OR email LIKE ? LIMIT 10`).all(like, like, like);
  res.json({ query, results: [...courses, ...assignments, ...students] });
});

export const searchRouter = router;
