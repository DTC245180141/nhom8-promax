import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../../../shared/database/database.service';
import { authMiddleware, AuthenticatedRequest } from '../../../shared/middleware/auth.middleware';
import { recordAudit } from '../../../shared/audit/audit.service';

const router = Router();
const db = DatabaseService.getInstance().db;

// Lấy danh sách bài thảo luận theo khóa học
router.get('/course/:courseId', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const courseId = String(req.params.courseId);
  if (req.user!.role === 'STUDENT') {
    const enrolled = db.prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?').get(courseId, req.user!.id);
    if (!enrolled) {
      res.status(403).json({ error: 'Forbidden: Bạn chưa ghi danh lớp học phần này' });
      return;
    }
  }
  const stmt = db.prepare('SELECT * FROM forum_posts WHERE course_id = ? ORDER BY created_at DESC');
  const posts = stmt.all(courseId) as any[];

  const commentCountStmt = db.prepare('SELECT COUNT(*) as cnt FROM forum_comments WHERE post_id = ?');
  const result = posts.map((p) => {
    const comments = (commentCountStmt.get(p.id) as any).cnt;
    return { ...p, commentsCount: comments };
  });

  res.json(result);
});

// Xem chi tiết bài thảo luận kèm các bình luận
router.get('/posts/:id', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const postId = req.params.id;
  const postStmt = db.prepare('SELECT * FROM forum_posts WHERE id = ?');
  const post = postStmt.get(postId) as any;
  if (!post) {
    res.status(404).json({ error: 'Không tìm thấy bài thảo luận' });
    return;
  }
  if (req.user!.role === 'STUDENT') {
    const enrolled = db.prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?').get(post.course_id, req.user!.id);
    if (!enrolled) {
      res.status(403).json({ error: 'Forbidden: Bạn chưa ghi danh lớp học phần này' });
      return;
    }
  }

  const commentStmt = db.prepare('SELECT * FROM forum_comments WHERE post_id = ? ORDER BY created_at ASC');
  const comments = commentStmt.all(postId);

  res.json({ ...post, comments });
});

// Đăng bài thảo luận mới
router.post('/posts', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const { courseId, title, content } = req.body;
  if (!courseId || !title || !content) {
    res.status(400).json({ error: 'Thiếu tiêu đề hoặc nội dung thảo luận' });
    return;
  }
  const id = uuidv4();
  const user = req.user!;
  if (user.role === 'STUDENT') {
    const enrolled = db.prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?').get(courseId, user.id);
    if (!enrolled) {
      res.status(403).json({ error: 'Forbidden: Bạn chưa ghi danh lớp học phần này' });
      return;
    }
  }
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO forum_posts (id, course_id, author_id, author_name, author_role, title, content, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(id, courseId, user.id, user.name, user.role, title, content, createdAt);

  res.status(201).json({ id, courseId, title, content, authorName: user.name, createdAt });
});

// Bình luận vào bài thảo luận
router.post('/posts/:id/comments', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const postId = req.params.id;
  const { content } = req.body;
  if (!content) {
    res.status(400).json({ error: 'Nội dung bình luận không được để trống' });
    return;
  }
  const existingPost = db.prepare('SELECT id, course_id FROM forum_posts WHERE id = ?').get(postId) as any;
  if (!existingPost) {
    res.status(404).json({ error: 'Không tìm thấy chủ đề thảo luận' });
    return;
  }
  if (req.user!.role === 'STUDENT') {
    const enrolled = db.prepare('SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?').get(existingPost.course_id, req.user!.id);
    if (!enrolled) {
      res.status(403).json({ error: 'Forbidden: Bạn chưa ghi danh lớp học phần này' });
      return;
    }
  }
  const id = uuidv4();
  const user = req.user!;
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO forum_comments (id, post_id, author_id, author_name, author_role, content, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(id, postId, user.id, user.name, user.role, content, createdAt);

  res.status(201).json({ id, postId, content, authorName: user.name, createdAt });
});

// Xóa bài thảo luận (Tác giả hoặc Giảng viên/Admin)
router.delete('/posts/:id', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const postId = req.params.id;
  const user = req.user!;
  const post = db.prepare('SELECT id, author_id FROM forum_posts WHERE id = ?').get(postId) as any;
  if (!post) {
    res.status(404).json({ error: 'Không tìm thấy chủ đề thảo luận' });
    return;
  }
  if (post.author_id !== user.id && user.role !== 'LECTURER' && user.role !== 'ADMIN') {
    res.status(403).json({ error: 'Forbidden: Bạn không có quyền xóa chủ đề này' });
    return;
  }
  db.prepare('DELETE FROM forum_comments WHERE post_id = ?').run(postId);
  db.prepare('DELETE FROM forum_posts WHERE id = ?').run(postId);
  recordAudit(user.id, 'DELETE_FORUM_POST', 'FORUM_POST', { postId });
  res.json({ message: 'Đã xóa chủ đề thảo luận' });
});

export const forumRouter = router;
