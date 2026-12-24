import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { DatabaseService } from './shared/database/database.service';
import { identityRouter } from './modules/identity/api/identity.controller';
import { courseRouter } from './modules/course/api/course.controller';
import { assignmentRouter } from './modules/assignment/api/assignment.controller';
import { quizRouter } from './modules/quiz/api/quiz.controller';
import { gradingRouter } from './modules/grading/api/grading.controller';
import { forumRouter } from './modules/forum/api/forum.controller';
import { notificationRouter } from './modules/notification/api/notification.controller';
import { seedDatabase } from './shared/database/seed';
import { InMemoryEventBus } from './shared/events/event-bus';
import { authMiddleware } from './shared/middleware/auth.middleware';
import { aiRouter } from './modules/ai/api/ai.controller';
import { searchRouter } from './modules/search/api/search.controller';
import { adminRouter } from './modules/admin/api/admin.controller';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Health check endpoint cho IT Ops / Docker
  app.get('/health', (req, res) => {
    res.json({
      status: 'UP',
      architecture: 'Modular Monolith (Ready for Evolution)',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  // System Metrics & Event Bus Telemetry cho Architecture Dashboard
  app.get('/api/system/metrics', authMiddleware, (req, res) => {
    const db = DatabaseService.getInstance().db;
    const countOf = (table: string) => (db.prepare(`SELECT COUNT(*) as cnt FROM ${table}`).get() as any).cnt;
    res.json({
      status: 'UP',
      architecture: 'Evolutionary Modular Monolith + Internal Event-Driven',
      scaleTarget: '2,000 -> 30,000 students',
      uptimeSeconds: Math.round(process.uptime()),
      boundedContexts: [
        'identity',
        'course',
        'assignment',
        'quiz',
        'grading',
        'forum',
        'notification',
        'admin',
        'ai',
        'search',
      ],
      counts: {
        users: countOf('users'),
        courses: countOf('courses'),
        lectures: countOf('lectures'),
        assignments: countOf('assignments'),
        submissions: countOf('submissions'),
        quizzes: countOf('quizzes'),
        quizAttempts: countOf('quiz_attempts'),
        grades: countOf('grades'),
        forumPosts: countOf('forum_posts'),
        notifications: countOf('notifications'),
        idempotencyKeys: countOf('idempotency_keys'),
        auditLogs: countOf('audit_logs'),
        passwordResetTokens: countOf('password_reset_tokens'),
      },
      recentEvents: InMemoryEventBus.getInstance().getRecentEvents(),
    });
  });

  // Mount API Routers theo từng Bounded Context độc lập
  app.use('/api/auth', identityRouter);
  app.use('/api/courses', courseRouter);
  app.use('/api/assignments', assignmentRouter);
  app.use('/api/quizzes', quizRouter);
  app.use('/api/grades', gradingRouter);
  app.use('/api/forum', forumRouter);
  app.use('/api/notifications', notificationRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/search', searchRouter);
  app.use('/api/admin', adminRouter);

  // Serve Web Frontend SPA tại /
  const frontendDir = path.resolve(__dirname, '../../frontend/www');
  if (fs.existsSync(frontendDir)) {
    app.use(express.static(frontendDir));
  }

  return app;
}

if (require.main === module) {
  DatabaseService.getInstance();
  seedDatabase();

  const app = createApp();
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 U-LMS Backend Server running on http://localhost:${PORT}`);
    console.log(`📦 Architecture: Clean Architecture + Modular Monolith`);
    console.log(`🎓 Ready to serve 2,000 -> 30,000 students!`);
    console.log(`=======================================================`);
  });
}
