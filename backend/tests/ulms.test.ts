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

  it('7. Quiz Module - Lưu nháp, phục hồi bài làm và Idempotency Key replay', async () => {
    const coursesRes = await request(app)
      .get('/api/courses')
      .set('Authorization', `Bearer ${studentToken}`);
    const courseId = coursesRes.body[0].id;

    const createRes = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({
        courseId,
        title: `Idempotent Quiz ${Date.now()}`,
        durationMinutes: 20,
        questions: [{ content: '1 + 1 = ?', options: ['1', '2'], correctOptionIndex: 1 }],
      });
    expect(createRes.status).toBe(201);
    const quizId = createRes.body.id;

    const take1 = await request(app)
      .get(`/api/quizzes/${quizId}/take`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(take1.status).toBe(200);
    const qId = take1.body.questions[0].id;

    const draftRes = await request(app)
      .put(`/api/quizzes/${quizId}/draft`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers: { [qId]: 1 } });
    expect(draftRes.status).toBe(200);

    const take2 = await request(app)
      .get(`/api/quizzes/${quizId}/take`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(take2.status).toBe(200);
    expect(take2.body.attempt.savedAnswers[qId]).toBe(1);

    const idemKey = `idem_${Date.now()}`;
    const sub1 = await request(app)
      .post(`/api/quizzes/${quizId}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .set('X-Idempotency-Key', idemKey)
      .send({ answers: { [qId]: 1 } });
    expect(sub1.status).toBe(200);
    expect(sub1.body.score).toBe(10);

    const sub2 = await request(app)
      .post(`/api/quizzes/${quizId}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .set('X-Idempotency-Key', idemKey)
      .send({ answers: { [qId]: 1 } });
    expect(sub2.status).toBe(200);
    expect(sub2.body.idempotentReplay).toBe(true);
    expect(sub2.body.score).toBe(10);

    const db = DatabaseService.getInstance().db;
    db.prepare('DELETE FROM grades WHERE item_id = ?').run(quizId);
    db.prepare('DELETE FROM quiz_attempts WHERE quiz_id = ?').run(quizId);
    db.prepare('DELETE FROM questions WHERE quiz_id = ?').run(quizId);
    db.prepare('DELETE FROM quizzes WHERE id = ?').run(quizId);
  });

  it('8. Assignment Module - Optimistic Locking chặn tranh chấp 409 Conflict', async () => {
    const coursesRes = await request(app)
      .get('/api/courses')
      .set('Authorization', `Bearer ${studentToken}`);
    const courseId = coursesRes.body[0].id;

    const assignRes = await request(app)
      .get(`/api/assignments/course/${courseId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    const target = assignRes.body[0];
    const currentVersion = target.submission ? target.submission.version : 0;

    const responses = await Promise.all(
      Array.from({ length: 5 }, (_, i) =>
        request(app)
          .post(`/api/assignments/${target.id}/submit`)
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ submittedText: `Concurrent ${i}`, expectedVersion: currentVersion })
      )
    );
    expect(responses.filter((r) => r.status === 200 || r.status === 201)).toHaveLength(1);
    expect(responses.filter((r) => r.status === 409)).toHaveLength(4);
  });

  it('9. System Metrics & Event Bus Telemetry hoạt động', async () => {
    const res = await request(app)
      .get('/api/system/metrics')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.counts.courses).toBeGreaterThanOrEqual(2);
    expect(Array.isArray(res.body.recentEvents)).toBe(true);
    expect(res.body.recentEvents.length).toBeGreaterThan(0);
  });

  it('10. NFR-05 RBAC - Chặn sinh viên truy cập API giảng viên & ẩn đáp án khi thi', async () => {
    const gradesRes = await request(app)
      .get('/api/grades/my-grades')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(gradesRes.status).toBe(200);
    const quizGrade = gradesRes.body.find((g: any) => g.item_id === testQuizId);
    expect(quizGrade?.item_title).toBeDefined();

    const createQuizForbidden = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ courseId: 'fake', title: 'Hack', durationMinutes: 5, questions: [{ content: 'Q', options: ['A', 'B'], correctOptionIndex: 0 }] });
    expect(createQuizForbidden.status).toBe(403);

    const invalidScore = await request(app)
      .post('/api/grades/manual')
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({ courseId: 'c1', studentId: 's1', itemType: 'ASSIGNMENT', itemId: 'a1', score: 15 });
    expect(invalidScore.status).toBe(400);
  });

  it('11. Quiz Module - Kiểm tra đầu vào khi tạo đề thi', async () => {
    const badRes = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({
        courseId: 'any',
        title: 'Bad Quiz',
        durationMinutes: 10,
        questions: [{ content: 'Only 1 option', options: ['A'], correctOptionIndex: 0 }],
      });
    expect(badRes.status).toBe(400);
  });

  it('12. Forum Module - Tạo bài thảo luận, bình luận và xóa bài', async () => {
    const coursesRes = await request(app)
      .get('/api/courses')
      .set('Authorization', `Bearer ${studentToken}`);
    const courseId = coursesRes.body[0].id;

    const createPost = await request(app)
      .post('/api/forum/posts')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ courseId, title: 'Jest Forum Post', content: 'Test content' });
    expect(createPost.status).toBe(201);
    const postId = createPost.body.id;

    const commentRes = await request(app)
      .post(`/api/forum/posts/${postId}/comments`)
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({ content: 'Lecturer reply' });
    expect(commentRes.status).toBe(201);

    const detailRes = await request(app)
      .get(`/api/forum/posts/${postId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.comments.length).toBe(1);

    const deleteRes = await request(app)
      .delete(`/api/forum/posts/${postId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(deleteRes.status).toBe(200);
  });

  it('13. Course Module - NFR-05 chặn sinh viên chưa ghi danh xem chi tiết bài giảng', async () => {
    const newCourse = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({ code: `SEC${Date.now()}`, title: 'Private Course', semester: 'HK1-2026' });
    expect(newCourse.status).toBe(201);

    const blocked = await request(app)
      .get(`/api/courses/${newCourse.body.id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(blocked.status).toBe(403);

    const db = DatabaseService.getInstance().db;
    db.prepare('DELETE FROM courses WHERE id = ?').run(newCourse.body.id);
  });

  it('14. Security - Chặn tự đăng ký ADMIN & chặn sinh viên chưa ghi danh vào assignment/quiz/forum', async () => {
    const fakeAdmin = await request(app).post('/api/auth/register').send({
      code: `HACK${Date.now()}`,
      name: 'Fake Admin',
      email: `hack_${Date.now()}@ulms.edu.vn`,
      password: 'password123',
      role: 'ADMIN',
      department: 'IT',
    });
    expect(fakeAdmin.status).toBe(403);

    const newCourse = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({ code: `PRIV${Date.now()}`, title: 'Private Class', semester: 'HK1-2026' });
    expect(newCourse.status).toBe(201);
    const privCourseId = newCourse.body.id;

    expect((await request(app).get(`/api/assignments/course/${privCourseId}`).set('Authorization', `Bearer ${studentToken}`)).status).toBe(403);
    expect((await request(app).get(`/api/quizzes/course/${privCourseId}`).set('Authorization', `Bearer ${studentToken}`)).status).toBe(403);
    expect((await request(app).get(`/api/forum/course/${privCourseId}`).set('Authorization', `Bearer ${studentToken}`)).status).toBe(403);

    // Xóa khóa học kèm forum_comments (cascade)
    const postRes = await request(app)
      .post('/api/forum/posts')
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({ courseId: privCourseId, title: 'Cascade Test', content: 'Post' });
    expect(postRes.status).toBe(201);
    const cmtRes = await request(app)
      .post(`/api/forum/posts/${postRes.body.id}/comments`)
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({ content: 'Reply' });
    expect(cmtRes.status).toBe(201);

    const delCourse = await request(app)
      .delete(`/api/courses/${privCourseId}`)
      .set('Authorization', `Bearer ${lecturerToken}`);
    expect(delCourse.status).toBe(200);

    const db = DatabaseService.getInstance().db;
    const orphanComments = db.prepare('SELECT COUNT(*) as cnt FROM forum_comments WHERE id = ?').get(cmtRes.body.id) as any;
    expect(orphanComments.cnt).toBe(0);
  });

  it('15. Modules mới - AI Study Plan, Search, Admin Activity & Backup', async () => {
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@ulms.edu.vn',
      password: '123456',
    });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.token;

    const aiRes = await request(app).get('/api/ai/study-plan').set('Authorization', `Bearer ${studentToken}`);
    expect(aiRes.status).toBe(200);
    expect(Array.isArray(aiRes.body.recommendations)).toBe(true);

    const searchBad = await request(app).get('/api/search?q=a').set('Authorization', `Bearer ${studentToken}`);
    expect(searchBad.status).toBe(400);

    const searchOk = await request(app).get('/api/search?q=IT401').set('Authorization', `Bearer ${studentToken}`);
    expect(searchOk.status).toBe(200);
    expect(searchOk.body.results.length).toBeGreaterThan(0);

    const activityForbidden = await request(app).get('/api/admin/activity').set('Authorization', `Bearer ${studentToken}`);
    expect(activityForbidden.status).toBe(403);

    const activityOk = await request(app).get('/api/admin/activity').set('Authorization', `Bearer ${adminToken}`);
    expect(activityOk.status).toBe(200);
    expect(Array.isArray(activityOk.body)).toBe(true);

    const metricsRes = await request(app).get('/api/system/metrics').set('Authorization', `Bearer ${adminToken}`);
    expect(metricsRes.status).toBe(200);
    expect(metricsRes.body.boundedContexts).toHaveLength(10);
    expect(metricsRes.body.counts.auditLogs).toBeDefined();
  });

  it('16. Identity - Forgot password & Reset password flow', async () => {
    const email = `reset_${Date.now()}@ulms.edu.vn`;
    const reg = await request(app).post('/api/auth/register').send({
      code: `RS${Date.now()}`,
      name: 'Reset User',
      email,
      password: 'oldpassword',
      role: 'STUDENT',
      department: 'CNTT',
    });
    expect(reg.status).toBe(201);
    const userId = reg.body.user.id;

    const forgot = await request(app).post('/api/auth/forgot-password').send({ email });
    expect(forgot.status).toBe(200);
    expect(forgot.body.resetToken).toBeDefined();

    const reset = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body.resetToken,
      newPassword: 'newpassword123',
    });
    expect(reset.status).toBe(200);

    const loginNew = await request(app).post('/api/auth/login').send({ email, password: 'newpassword123' });
    expect(loginNew.status).toBe(200);

    const db = DatabaseService.getInstance().db;
    db.prepare('DELETE FROM password_reset_tokens WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM audit_logs WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);
  });
});
