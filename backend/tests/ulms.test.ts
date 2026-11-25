import request from 'supertest';
import { createApp } from '../src/main';
import { DatabaseService } from '../src/shared/database/database.service';
import { seedDatabase } from '../src/shared/database/seed';

describe('U-LMS Modular Architecture & Core Flow Tests', () => {
  let app: any;
  let studentToken: string;
  let lecturerToken: string;
  let testQuizId: string | undefined;

  beforeAll(() => {
    DatabaseService.getInstance();
    seedDatabase();
    app = createApp();
  });

  afterAll(() => {
    if (!testQuizId) return;

    const db = DatabaseService.getInstance().db;
    db.prepare('DELETE FROM grades WHERE item_id = ?').run(testQuizId);
    db.prepare('DELETE FROM quiz_attempts WHERE quiz_id = ?').run(testQuizId);
    db.prepare('DELETE FROM questions WHERE quiz_id = ?').run(testQuizId);
    db.prepare('DELETE FROM quizzes WHERE id = ?').run(testQuizId);
  });

  it('1. Health check endpoint - Sẵn sàng tiến hóa', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('UP');
    expect(res.body.architecture).toContain('Modular Monolith');
  });

  it('2. Identity Module - Giảng viên đăng nhập thành công', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'giangvien@ulms.edu.vn',
      password: '123456',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('LECTURER');
    lecturerToken = res.body.token;
  });

  it('3. Identity Module - Sinh viên đăng nhập thành công', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'sinhvien1@ulms.edu.vn',
      password: '123456',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('STUDENT');
    studentToken = res.body.token;
  });

  it('4. Course Module - Lấy danh sách khóa học của sinh viên', async () => {
    const res = await request(app)
      .get('/api/courses')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].code).toBe('IT401');
  });

  it('5. Quiz Module - Sinh viên làm bài và nộp bài thi trắc nghiệm', async () => {
    const coursesRes = await request(app)
      .get('/api/courses')
      .set('Authorization', `Bearer ${studentToken}`);
    const courseId = coursesRes.body[0].id;

    const createQuizRes = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({
        courseId,
        title: `Jest quiz ${Date.now()}`,
        durationMinutes: 10,
        questions: [{
          content: 'Which option is correct?',
          options: ['Correct', 'Incorrect'],
          correctOptionIndex: 0,
        }],
      });
    expect(createQuizRes.status).toBe(201);
    testQuizId = createQuizRes.body.id;

    const takeRes = await request(app)
      .get(`/api/quizzes/${testQuizId}/take`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(takeRes.status).toBe(200);
    expect(takeRes.body.questions.length).toBeGreaterThan(0);

    const answers: any = {};
    for (const q of takeRes.body.questions) {
      answers[q.id] = 0;
    }

    const submitResponses = await Promise.all([
      request(app)
        .post(`/api/quizzes/${testQuizId}/submit`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ answers }),
      request(app)
        .post(`/api/quizzes/${testQuizId}/submit`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ answers }),
    ]);

    expect(submitResponses.filter((res) => res.status === 200)).toHaveLength(1);
    expect(submitResponses.filter((res) => res.status === 400)).toHaveLength(1);
    expect(typeof submitResponses.find((res) => res.status === 200)?.body.score).toBe('number');
  });

  it('6. Grading Module - Bảng điểm tự động đồng bộ qua Event Bus', async () => {
    const res = await request(app)
      .get('/api/grades/my-grades')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((grade: any) => grade.item_id === testQuizId && grade.item_type === 'QUIZ')).toBe(true);
  });
});
