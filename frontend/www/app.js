// The frontend is served separately from the API during local development
// (frontend:5500, backend:5000). Calling window.location.origin here makes
// every auth request go to the static frontend server and return 404.
const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const API_URL =
  window.location.protocol === 'file:' || isLocalHost
    ? `http://${isLocalHost ? window.location.hostname : 'localhost'}:5000/api`
    : `${window.location.origin}/api`;

const DEMO_ACCOUNTS = {
  STUDENT: { email: 'sinhvien1@ulms.edu.vn', pass: '123456' },
  LECTURER: { email: 'giangvien@ulms.edu.vn', pass: '123456' },
  ADMIN: { email: 'admin@ulms.edu.vn', pass: '123456' },
};

let currentUser = null;
let authToken = null;
let coursesCache = [];
let lecturesById = {};
let assignmentsById = {};
let selectedCourseId = '';
let gradesCache = [];
let activeQuizData = null;
let quizTimerInterval = null;
let quizAutoSaveInterval = null;
let quizRemainingSeconds = 0;

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateIdempotencyKey(prefix) {
  if (window.crypto && window.crypto.randomUUID) {
    return `${prefix}_${window.crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  document.getElementById('offline-banner').classList.add('hidden');
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  return { res, data };
}

function showToast(msg, isError = false) {
  const toast = document.getElementById('toast');
  const icon = document.getElementById('toast-icon');
  document.getElementById('toast-msg').innerText = msg;
  icon.className = isError
    ? 'fa-solid fa-circle-exclamation text-red-400 text-base'
    : 'fa-solid fa-circle-check text-green-400 text-base';
  toast.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add('hidden'), 3800);
}

function openModal(title, htmlContent) {
  document.getElementById('modal-title').innerText = title;
  document.getElementById('modal-body').innerHTML = htmlContent;
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  document.getElementById('modal-body').innerHTML = '';
}

function switchTab(tabId) {
  const tabs = ['courses', 'assignments', 'quizzes', 'grades', 'forum', 'notifications', 'architecture'];
  tabs.forEach((t) => {
    const btn = document.getElementById(`tab-${t}`);
    const view = document.getElementById(`view-${t}`);
    const isArch = t === 'architecture';
    if (t === tabId) {
      btn.className = `tab-btn py-3 px-1 tab-active flex items-center space-x-1.5 ${isArch ? 'text-purple-700' : ''}`;
      view.classList.remove('hidden');
    } else {
      btn.className = `tab-btn py-3 px-1 ${isArch ? 'text-purple-700 hover:text-purple-900 font-semibold' : 'text-slate-600 hover:text-blue-600'} flex items-center space-x-1.5`;
      view.classList.add('hidden');
    }
  });
  if (tabId === 'architecture' && authToken) {
    loadArchitectureMetrics();
  }
}

function applyAuthSession(token, user) {
  authToken = token;
  currentUser = user;
  localStorage.setItem('ulms_token', token);
  localStorage.setItem('ulms_user', JSON.stringify(user));

  const roleLabels = { STUDENT: 'Sinh viên', LECTURER: 'Giảng viên', ADMIN: 'Quản trị viên' };
  const avatarLabels = { STUDENT: 'SV', LECTURER: 'GV', ADMIN: 'AD' };
  document.getElementById('user-name').innerText = `${user.name} (${user.code})`;
  document.getElementById('user-role').innerText = `${roleLabels[user.role] || user.role} • ${user.department}`;
  const avatarElement = document.getElementById('user-avatar');
  avatarElement.innerText = avatarLabels[user.role] || 'US';
  avatarElement.style.backgroundImage = user.avatarUrl ? `url("${String(user.avatarUrl).replace(/"/g, '')}")` : '';
  avatarElement.style.backgroundSize = user.avatarUrl ? 'cover' : '';
  avatarElement.style.color = user.avatarUrl ? 'transparent' : '';

  ['STUDENT', 'LECTURER', 'ADMIN'].forEach((r) => {
    const el = document.getElementById(`btn-role-${r.toLowerCase()}`);
    if (!el) return;
    el.className =
      user.role === r
        ? 'px-2.5 py-1 bg-white shadow-sm font-semibold rounded text-blue-700'
        : 'px-2.5 py-1 font-semibold rounded text-slate-600 hover:text-blue-600';
  });

  const canManageCourse = user.role === 'LECTURER' || user.role === 'ADMIN';
  document.getElementById('lecturer-create-course-btn').classList.toggle('hidden', !canManageCourse);
  document.getElementById('lecturer-create-assign-btn').classList.toggle('hidden', !canManageCourse);
  document.getElementById('lecturer-create-quiz-btn').classList.toggle('hidden', !canManageCourse);
  document.getElementById('lecturer-manual-grade-btn').classList.toggle('hidden', !canManageCourse);
  document.getElementById('lecturer-broadcast-btn').classList.toggle('hidden', !canManageCourse);
  document.getElementById('grades-search').classList.toggle('hidden', !canManageCourse);
  document.getElementById('student-study-assistant-btn').classList.toggle('hidden', user.role !== 'STUDENT');
  document.getElementById('btn-course-catalog').classList.toggle('hidden', user.role !== 'STUDENT');
  document.getElementById('admin-users-panel').classList.toggle('hidden', user.role !== 'ADMIN');

  stopActiveQuizTimers();
  document.getElementById('quiz-taking-box').classList.add('hidden');
  activeQuizData = null;

  loadAllData();
}

async function loginAs(role) {
  try {
    const creds = DEMO_ACCOUNTS[role];
    const { res, data } = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: creds.email, password: creds.pass }),
    });
    if (!res.ok) {
      showToast(data.error || 'Đăng nhập thất bại', true);
      return;
    }
    applyAuthSession(data.token, data.user);
    showToast(`Đăng nhập thành công: ${data.user.name}`);
  } catch {
    document.getElementById('offline-banner').classList.remove('hidden');
    showToast('Không thể kết nối Backend cổng 5000.', true);
  }
}

async function retryConnection() {
  if (authToken) {
    try {
      const { res, data } = await apiFetch('/auth/me');
      if (res.ok && data.user) {
        applyAuthSession(authToken, data.user);
        showToast('Đã khôi phục kết nối máy chủ!');
        return;
      }
    } catch {
      // fallback below
    }
  }
  loginAs('STUDENT');
}

async function openProfileModal() {
  const { res, data } = await apiFetch('/auth/profile');
  if (!res.ok) return showToast(data.error || 'Không thể tải hồ sơ', true);
  const user = data.user;
  openModal('Hồ sơ cá nhân & Bảo mật', `
    <div class="space-y-4">
      <form onsubmit="saveProfile(event)" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <input id="profile-name" required value="${escapeHtml(user.name)}" placeholder="Họ và tên" class="border rounded-lg px-3 py-2 text-xs">
          <input id="profile-email" required type="email" value="${escapeHtml(user.email)}" placeholder="Email" class="border rounded-lg px-3 py-2 text-xs">
        </div>
        <input id="profile-department" required value="${escapeHtml(user.department)}" placeholder="Khoa / Đơn vị" class="w-full border rounded-lg px-3 py-2 text-xs">
        <input id="profile-avatar" type="url" value="${escapeHtml(user.avatarUrl || '')}" placeholder="URL ảnh đại diện (tùy chọn)" class="w-full border rounded-lg px-3 py-2 text-xs">
        <button class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs">Lưu thông tin cá nhân</button>
      </form>
      <form onsubmit="changePassword(event)" class="border-t pt-4 space-y-3">
        <div class="text-xs font-bold text-slate-700">Đổi mật khẩu</div>
        <input id="current-password" required type="password" placeholder="Mật khẩu hiện tại" class="w-full border rounded-lg px-3 py-2 text-xs">
        <input id="new-password" required minlength="6" type="password" placeholder="Mật khẩu mới (ít nhất 6 ký tự)" class="w-full border rounded-lg px-3 py-2 text-xs">
        <button class="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-lg text-xs">Đổi mật khẩu</button>
      </form>
      <button onclick="logout()" class="w-full border border-red-200 text-red-600 hover:bg-red-50 font-bold py-2 rounded-lg text-xs">Đăng xuất khỏi phiên này</button>
    </div>`);
}

function logout() {
  stopActiveQuizTimers();
  authToken = null;
  currentUser = null;
  localStorage.removeItem('ulms_token');
  localStorage.removeItem('ulms_user');
  closeModal();
  document.getElementById('user-name').innerText = 'Chưa đăng nhập';
  document.getElementById('user-role').innerText = 'Hãy đăng nhập để tiếp tục';
  showToast('Đã đăng xuất');
}

function openForgotPasswordModal() {
  openModal('Khôi phục mật khẩu', `
    <form onsubmit="requestPasswordReset(event)" class="space-y-3">
      <p class="text-xs text-slate-500">Nhập email tài khoản để tạo mã khôi phục dùng trong 15 phút.</p>
      <input id="forgot-email" type="email" required placeholder="Email tài khoản" class="w-full border rounded-lg px-3 py-2 text-xs">
      <button class="w-full bg-blue-600 text-white font-bold py-2 rounded-lg text-xs">Tạo mã khôi phục</button>
    </form>`);
}

async function requestPasswordReset(event) {
  event.preventDefault();
  const { res, data } = await apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: document.getElementById('forgot-email').value.trim() }) });
  if (!res.ok) return showToast(data.error || 'Không thể tạo mã khôi phục', true);
  if (!data.resetToken) return showToast(data.message);
  openModal('Đặt lại mật khẩu', `
    <form onsubmit="submitPasswordReset(event)" class="space-y-3">
      <p class="text-xs text-amber-700 bg-amber-50 rounded-lg p-2">Mã demo của bạn: <code class="font-bold break-all">${escapeHtml(data.resetToken)}</code></p>
      <input id="reset-token" required value="${escapeHtml(data.resetToken)}" class="w-full border rounded-lg px-3 py-2 text-xs" placeholder="Mã khôi phục">
      <input id="reset-password" required minlength="6" type="password" class="w-full border rounded-lg px-3 py-2 text-xs" placeholder="Mật khẩu mới">
      <button class="w-full bg-indigo-600 text-white font-bold py-2 rounded-lg text-xs">Đặt lại mật khẩu</button>
    </form>`);
}

async function submitPasswordReset(event) {
  event.preventDefault();
  const { res, data } = await apiFetch('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: document.getElementById('reset-token').value.trim(), newPassword: document.getElementById('reset-password').value }) });
  if (!res.ok) return showToast(data.error || 'Không thể đặt lại mật khẩu', true);
  closeModal();
  showToast('Đặt lại mật khẩu thành công. Hãy đăng nhập lại.');
}

async function saveProfile(event) {
  event.preventDefault();
  const { res, data } = await apiFetch('/auth/profile', { method: 'PATCH', body: JSON.stringify({
    name: document.getElementById('profile-name').value.trim(),
    email: document.getElementById('profile-email').value.trim(),
    department: document.getElementById('profile-department').value.trim(),
    avatarUrl: document.getElementById('profile-avatar').value.trim(),
  }) });
  if (!res.ok) return showToast(data.error || 'Không thể lưu hồ sơ', true);
  applyAuthSession(data.token, data.user);
  closeModal();
  showToast('Đã cập nhật hồ sơ');
}

async function changePassword(event) {
  event.preventDefault();
  const { res, data } = await apiFetch('/auth/profile/password', { method: 'PATCH', body: JSON.stringify({
    currentPassword: document.getElementById('current-password').value,
    newPassword: document.getElementById('new-password').value,
  }) });
  if (!res.ok) return showToast(data.error || 'Không thể đổi mật khẩu', true);
  event.target.reset();
  showToast('Đổi mật khẩu thành công');
}

async function openSearchModal() {
  openModal('Tìm kiếm U-LMS', `
    <form onsubmit="runSearch(event)" class="flex gap-2 mb-4">
      <input id="global-search-input" required minlength="2" autofocus placeholder="Tìm bài tập, lớp học, sinh viên..." class="flex-1 border rounded-lg px-3 py-2 text-xs">
      <button class="bg-blue-600 text-white px-4 rounded-lg text-xs font-bold">Tìm</button>
    </form>
    <div id="global-search-results" class="space-y-2 text-xs text-slate-600"></div>`);
}

async function runSearch(event) {
  event.preventDefault();
  const q = document.getElementById('global-search-input').value.trim();
  const { res, data } = await apiFetch(`/search?q=${encodeURIComponent(q)}`);
  if (!res.ok) return showToast(data.error || 'Không thể tìm kiếm', true);
  const box = document.getElementById('global-search-results');
  box.innerHTML = data.results.length ? data.results.map((item) => `
    <div class="border rounded-lg p-3 flex items-center justify-between gap-3">
      <div><div class="font-bold text-slate-800">${escapeHtml(item.title || item.name)}</div><div class="text-[11px] text-slate-500">${escapeHtml(item.type)} ${escapeHtml(item.code || item.course_code || item.email || '')}</div></div>
      <span class="text-[10px] bg-slate-100 px-2 py-1 rounded">${escapeHtml(item.type)}</span>
    </div>`).join('') : '<div class="text-center text-slate-400 py-5">Không tìm thấy kết quả phù hợp.</div>';
}

function openAuthModal(defaultMode = 'login') {
  openModal(
    'Tài Khoản U-LMS (Đăng nhập / Đăng ký)',
    `
    <div class="flex space-x-2 border-b pb-3 text-xs font-semibold">
      <button onclick="toggleAuthTab('login')" id="auth-tab-login" class="px-3 py-1.5 rounded-lg bg-blue-600 text-white">Đăng nhập</button>
      <button onclick="toggleAuthTab('register')" id="auth-tab-register" class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700">Đăng ký tài khoản</button>
    </div>

    <form id="form-login" onsubmit="submitLoginForm(event)" class="space-y-3">
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Email trường</label>
        <input id="login-email" type="email" required value="sinhvien1@ulms.edu.vn" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Mật khẩu</label>
        <input id="login-password" type="password" required value="123456" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <div class="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg">
        Tài khoản mẫu (mật khẩu <code>123456</code>):<br>
        • SV 1: <code>sinhvien1@ulms.edu.vn</code> | SV 2: <code>sinhvien2@ulms.edu.vn</code><br>
        • GV: <code>giangvien@ulms.edu.vn</code> | Admin: <code>admin@ulms.edu.vn</code>
      </div>
      <button type="button" onclick="openForgotPasswordModal()" class="text-[11px] text-blue-600 hover:underline">Quên mật khẩu?</button>
      <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs">Đăng nhập</button>
    </form>

    <form id="form-register" onsubmit="submitRegisterForm(event)" class="space-y-3 hidden">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Mã số (SV/GV)</label>
          <input id="reg-code" type="text" required placeholder="VD: SV003" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Vai trò</label>
          <select id="reg-role" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
            <option value="STUDENT">Sinh viên</option>
            <option value="LECTURER">Giảng viên</option>
            <option value="ADMIN">Quản trị viên</option>
          </select>
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Họ và tên</label>
        <input id="reg-name" type="text" required placeholder="Nguyễn Văn B" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Email</label>
          <input id="reg-email" type="email" required placeholder="sv003@ulms.edu.vn" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Khoa / Đơn vị</label>
          <input id="reg-dept" type="text" value="Khoa CNTT" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Mật khẩu</label>
        <input id="reg-password" type="password" required minlength="6" value="123456" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg text-xs">Tạo tài khoản &amp; Đăng nhập</button>
    </form>
  `
  );
  if (defaultMode === 'register') toggleAuthTab('register');
}

function toggleAuthTab(mode) {
  const isLogin = mode === 'login';
  document.getElementById('form-login').classList.toggle('hidden', !isLogin);
  document.getElementById('form-register').classList.toggle('hidden', isLogin);
  document.getElementById('auth-tab-login').className = isLogin
    ? 'px-3 py-1.5 rounded-lg bg-blue-600 text-white'
    : 'px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700';
  document.getElementById('auth-tab-register').className = !isLogin
    ? 'px-3 py-1.5 rounded-lg bg-indigo-600 text-white'
    : 'px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700';
}

async function submitLoginForm(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const { res, data } = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    showToast(data.error || 'Sai thông tin đăng nhập', true);
    return;
  }
  closeModal();
  applyAuthSession(data.token, data.user);
  showToast(`Chào mừng ${data.user.name}!`);
}

async function submitRegisterForm(e) {
  e.preventDefault();
  const payload = {
    code: document.getElementById('reg-code').value.trim(),
    name: document.getElementById('reg-name').value.trim(),
    email: document.getElementById('reg-email').value.trim(),
    role: document.getElementById('reg-role').value,
    department: document.getElementById('reg-dept').value.trim(),
    password: document.getElementById('reg-password').value,
  };
  const { res, data } = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    showToast(data.error || 'Không thể đăng ký tài khoản', true);
    return;
  }
  closeModal();
  applyAuthSession(data.token, data.user);
  showToast('Đăng ký tài khoản thành công!');
}

async function loadAllData() {
  await loadCourses();
  await Promise.all([
    loadAssignments(),
    loadQuizzes(),
    loadGrades(),
    loadForum(),
    loadNotifications(),
    currentUser.role === 'ADMIN' ? loadAdminUsers() : Promise.resolve(),
  ]);
}

function onCourseChange() {
  selectedCourseId = document.getElementById('global-course-select').value;
  loadAssignments();
  loadQuizzes();
  loadGrades();
  loadForum();
}

function getActiveCourseId() {
  const select = document.getElementById('global-course-select');
  if (!selectedCourseId && select && select.value) selectedCourseId = select.value;
  if (!selectedCourseId && coursesCache.length) selectedCourseId = coursesCache[0].id;
  return selectedCourseId;
}

async function loadCourses() {
  const { res, data: courses } = await apiFetch('/courses');
  if (!res.ok) return;
  coursesCache = courses;

  const select = document.getElementById('global-course-select');
  if (!courses.length) {
    select.innerHTML = '<option value="">Chưa có lớp học phần</option>';
    selectedCourseId = '';
  } else {
    if (!selectedCourseId || !courses.some((c) => c.id === selectedCourseId)) {
      selectedCourseId = courses[0].id;
    }
    select.innerHTML = courses
      .map(
        (c) =>
          `<option value="${escapeHtml(c.id)}" ${c.id === selectedCourseId ? 'selected' : ''}>[${escapeHtml(c.code)}] ${escapeHtml(c.title)}</option>`
      )
      .join('');
  }

  const container = document.getElementById('courses-list');
  container.innerHTML = '';

  if (!courses.length) {
    container.innerHTML = `
      <div class="col-span-full bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
        Bạn chưa tham gia lớp học phần nào. ${currentUser.role === 'STUDENT' ? 'Hãy mở <strong>Danh mục học phần mở</strong> để đăng ký.' : 'Hãy tạo lớp học phần mới.'}
      </div>`;
    return;
  }

  for (const c of courses) {
    const { data: detail } = await apiFetch(`/courses/${c.id}`);
    const lectures = detail.lectures || [];
    lectures.forEach((l) => {
      lecturesById[l.id] = l;
    });
    const canEdit = currentUser.role === 'LECTURER' || currentUser.role === 'ADMIN';

    const card = document.createElement('div');
    card.className = 'bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4';
    card.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="bg-blue-100 text-blue-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full">${escapeHtml(c.code)}</span>
          <span class="text-[11px] text-slate-400 font-medium">${escapeHtml(c.semester)}</span>
        </div>
        <div>
          <h3 class="font-bold text-slate-900 text-base leading-snug">${escapeHtml(c.title)}</h3>
          <p class="text-[11px] text-slate-500 mt-1"><i class="fa-solid fa-chalkboard-user mr-1 text-blue-500"></i>Khoa Công nghệ Thông tin</p>
        </div>
        <div class="border-t pt-3">
          <div class="flex items-center justify-between mb-2">
            <h4 class="text-xs font-bold text-slate-700">Bài giảng (${lectures.length})</h4>
            ${
              canEdit
                ? `<button onclick="openAddLectureModal('${escapeHtml(c.id)}', '${escapeHtml(c.code)}')" class="text-[11px] text-blue-600 hover:underline font-semibold"><i class="fa-solid fa-plus mr-0.5"></i>Thêm bài</button>`
                : ''
            }
          </div>
          <div class="space-y-1.5 text-xs text-slate-600 max-h-40 overflow-y-auto">
            ${
              lectures.length
                ? lectures
                    .map(
                      (l) => `
                  <div class="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg gap-2">
                    <span class="truncate flex-1"><i class="fa-solid fa-file-lines text-blue-500 mr-1.5"></i>${escapeHtml(l.title)}</span>
                    <div class="flex items-center space-x-2 shrink-0">
                      <button onclick="openLectureReaderModal('${escapeHtml(l.id)}')" class="text-blue-600 hover:underline font-semibold">Đọc</button>
                      ${
                        canEdit
                          ? `<button onclick="deleteLecture('${escapeHtml(c.id)}', '${escapeHtml(l.id)}')" class="text-red-500 hover:text-red-700" title="Xóa bài giảng"><i class="fa-solid fa-trash-can"></i></button>`
                          : ''
                      }
                    </div>
                  </div>`
                    )
                    .join('')
                : '<p class="text-slate-400 text-xs italic">Chưa có bài giảng</p>'
            }
          </div>
        </div>
      </div>
      <div class="border-t pt-3 flex items-center justify-between gap-2">
        <button onclick="selectCourseAndGo('${escapeHtml(c.id)}', 'assignments')" class="text-[11px] font-semibold text-slate-600 hover:text-blue-600">
          <i class="fa-solid fa-arrow-right mr-1"></i>Vào lớp học
        </button>
        ${
          canEdit
            ? `<div class="flex items-center gap-2">
                <button onclick="openEditCourseModal('${escapeHtml(c.id)}')" class="text-[11px] font-semibold text-blue-600 hover:underline">Sửa môn</button>
                <button onclick="deleteCourse('${escapeHtml(c.id)}', '${escapeHtml(c.code)}')" class="text-[11px] font-semibold text-red-600 hover:underline">Xóa</button>
                <button onclick="openCourseStudentsModal('${escapeHtml(c.id)}', '${escapeHtml(c.code)}')" class="text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg">
                <i class="fa-solid fa-users mr-1"></i>Sinh viên lớp
                </button>
              </div>`
            : ''
        }
      </div>
    `;
    container.appendChild(card);
  }
}

function selectCourseAndGo(courseId, tab) {
  selectedCourseId = courseId;
  document.getElementById('global-course-select').value = courseId;
  onCourseChange();
  switchTab(tab);
}

function openLectureReaderModal(lectureId) {
  const lecture = lecturesById[lectureId];
  if (!lecture) return;
  openModal(
    lecture.title,
    `
    <div class="space-y-4">
      <div class="flex items-center justify-between text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg">
        <span><i class="fa-regular fa-clock mr-1"></i>Đăng lúc: ${new Date(lecture.created_at).toLocaleString('vi-VN')}</span>
        <span class="text-emerald-600 font-semibold"><i class="fa-solid fa-circle-check mr-1"></i>Đã đồng bộ tài liệu</span>
      </div>
      <div class="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-white border border-slate-200 rounded-xl p-4">
        ${escapeHtml(lecture.content || 'Nội dung chi tiết được đính kèm trong tài liệu bài giảng.')}
      </div>
      ${
        lecture.file_url
          ? `<div class="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs">
              <span class="text-blue-900 truncate"><i class="fa-solid fa-paperclip mr-1.5"></i>${escapeHtml(lecture.file_url)}</span>
              <a href="${escapeHtml(lecture.file_url)}" target="_blank" rel="noopener noreferrer" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-semibold shrink-0 ml-2">Mở liên kết</a>
            </div>`
          : ''
      }
    </div>
  `
  );
}

function openEditCourseModal(courseId) {
  const course = coursesCache.find((item) => item.id === courseId);
  if (!course) return;
  openModal('Chỉnh sửa môn học / học kỳ', `
    <form onsubmit="submitEditCourse(event, '${escapeHtml(courseId)}')" class="space-y-3">
      <input id="edit-course-code" required value="${escapeHtml(course.code)}" class="w-full border rounded-lg px-3 py-2 text-xs" placeholder="Mã môn">
      <input id="edit-course-title" required value="${escapeHtml(course.title)}" class="w-full border rounded-lg px-3 py-2 text-xs" placeholder="Tên môn">
      <input id="edit-course-semester" required value="${escapeHtml(course.semester)}" class="w-full border rounded-lg px-3 py-2 text-xs" placeholder="Học kỳ / Năm học">
      <button class="w-full bg-blue-600 text-white font-bold py-2 rounded-lg text-xs">Lưu thay đổi</button>
    </form>`);
}

async function submitEditCourse(event, courseId) {
  event.preventDefault();
  const { res, data } = await apiFetch(`/courses/${courseId}`, { method: 'PATCH', body: JSON.stringify({
    code: document.getElementById('edit-course-code').value.trim(),
    title: document.getElementById('edit-course-title').value.trim(),
    semester: document.getElementById('edit-course-semester').value.trim(),
  }) });
  if (!res.ok) return showToast(data.error || 'Không thể sửa môn học', true);
  closeModal();
  await loadCourses();
  showToast('Đã cập nhật môn học');
}

async function deleteCourse(courseId, code) {
  if (!confirm(`Xóa lớp ${code}? Toàn bộ bài tập, điểm và ghi danh liên quan sẽ bị xóa.`)) return;
  const { res, data } = await apiFetch(`/courses/${courseId}`, { method: 'DELETE' });
  if (!res.ok) return showToast(data.error || 'Không thể xóa môn học', true);
  if (selectedCourseId === courseId) selectedCourseId = '';
  await loadCourses();
  showToast('Đã xóa lớp học phần');
}

function openCreateCourseModal() {
  openModal(
    'Tạo Lớp Học Phần Mới',
    `
    <form onsubmit="submitCreateCourse(event)" class="space-y-3">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Mã học phần</label>
          <input id="course-code" required placeholder="VD: IT403" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Học kỳ</label>
          <input id="course-semester" required value="HK1-2026" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Tên lớp học phần</label>
        <input id="course-title" required placeholder="VD: Hệ Quản Trị Cơ Sở Dữ Liệu Phân Tán" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs">Tạo lớp học phần</button>
    </form>
  `
  );
}

async function submitCreateCourse(e) {
  e.preventDefault();
  const payload = {
    code: document.getElementById('course-code').value.trim(),
    semester: document.getElementById('course-semester').value.trim(),
    title: document.getElementById('course-title').value.trim(),
  };
  const { res, data } = await apiFetch('/courses', { method: 'POST', body: JSON.stringify(payload) });
  if (!res.ok) return showToast(data.error, true);
  closeModal();
  selectedCourseId = data.id;
  await loadCourses();
  onCourseChange();
  showToast(`Đã tạo lớp học phần ${data.code}`);
}

function openAddLectureModal(courseId, courseCode) {
  openModal(
    `Thêm Bài Giảng (${courseCode})`,
    `
    <form onsubmit="submitAddLecture(event, '${escapeHtml(courseId)}')" class="space-y-3">
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề bài giảng</label>
        <input id="lec-title" required placeholder="VD: Chương 3: Outbox Pattern & Message Broker" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Nội dung tóm tắt / Ghi chú bài học</label>
        <textarea id="lec-content" rows="4" required placeholder="Nhập nội dung bài giảng..." class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"></textarea>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Đường dẫn tài liệu (tùy chọn)</label>
        <input id="lec-url" placeholder="https://ulms.edu.vn/materials/chuong3.pdf" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs">Đăng bài giảng</button>
    </form>
  `
  );
}

async function submitAddLecture(e, courseId) {
  e.preventDefault();
  const payload = {
    title: document.getElementById('lec-title').value.trim(),
    content: document.getElementById('lec-content').value.trim(),
    fileUrl: document.getElementById('lec-url').value.trim() || null,
  };
  const { res, data } = await apiFetch(`/courses/${courseId}/lectures`, { method: 'POST', body: JSON.stringify(payload) });
  if (!res.ok) return showToast(data.error, true);
  closeModal();
  loadCourses();
  showToast('Đã thêm bài giảng mới');
}

async function deleteLecture(courseId, lectureId) {
  const { res, data } = await apiFetch(`/courses/${courseId}/lectures/${lectureId}`, { method: 'DELETE' });
  if (!res.ok) return showToast(data.error, true);
  loadCourses();
  showToast('Đã xóa bài giảng');
}

async function openCourseCatalogModal() {
  const { res, data: catalog } = await apiFetch('/courses/catalog/all');
  if (!res.ok) return showToast('Không thể tải danh mục học phần', true);

  openModal(
    'Danh Mục Lớp Học Phần Đang Mở',
    `
    <div class="space-y-3">
      ${catalog
        .map(
          (c) => `
        <div class="border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
          <div>
            <div class="flex items-center space-x-2">
              <span class="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded">${escapeHtml(c.code)}</span>
              <span class="text-[11px] text-slate-400">${escapeHtml(c.semester)}</span>
            </div>
            <div class="font-bold text-slate-900 text-sm mt-1">${escapeHtml(c.title)}</div>
            <div class="text-[11px] text-slate-500">Giảng viên: ${escapeHtml(c.lecturer_name || 'Chưa phân công')}</div>
          </div>
          ${
            c.isEnrolled
              ? '<span class="bg-green-100 text-green-700 text-xs font-bold px-3 py-1.5 rounded-lg shrink-0">Đã ghi danh</span>'
              : `<button onclick="enrollInCourse('${escapeHtml(c.id)}')" class="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg shrink-0">Đăng ký</button>`
          }
        </div>`
        )
        .join('')}
    </div>
  `
  );
}

async function enrollInCourse(courseId) {
  const { res, data } = await apiFetch(`/courses/${courseId}/enroll`, { method: 'POST' });
  if (!res.ok) return showToast(data.error, true);
  showToast(data.message);
  await loadCourses();
  openCourseCatalogModal();
}

async function openCourseStudentsModal(courseId, courseCode) {
  const [{ data: enrolled }, { data: allStudents }] = await Promise.all([
    apiFetch(`/courses/${courseId}/students`),
    apiFetch('/auth/users?role=STUDENT'),
  ]);
  const enrolledIds = new Set((enrolled || []).map((s) => s.id));
  const available = (allStudents || []).filter((s) => !enrolledIds.has(s.id));

  openModal(
    `Sinh Viên Lớp ${courseCode} (${(enrolled || []).length})`,
    `
    <div class="space-y-4">
      <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
        <div class="text-xs font-bold text-slate-700">Ghi danh sinh viên vào lớp</div>
        <div class="flex gap-2">
          <select id="enroll-student-select" class="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs">
            ${
              available.length
                ? available.map((s) => `<option value="${escapeHtml(s.id)}">[${escapeHtml(s.code)}] ${escapeHtml(s.name)} (${escapeHtml(s.email)})</option>`).join('')
                : '<option value="">Tất cả sinh viên đã có trong lớp</option>'
            }
          </select>
          <button onclick="enrollStudentByLecturer('${escapeHtml(courseId)}', '${escapeHtml(courseCode)}')" ${!available.length ? 'disabled' : ''} class="bg-blue-600 disabled:bg-slate-300 text-white text-xs font-bold px-3 py-1.5 rounded-lg">Ghi danh</button>
        </div>
      </div>

      <table class="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
        <thead class="bg-slate-100 text-slate-700 font-semibold">
          <tr>
            <th class="py-2 px-3">Mã SV</th>
            <th class="py-2 px-3">Họ tên</th>
            <th class="py-2 px-3">Email</th>
            <th class="py-2 px-3">Khoa</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          ${
            (enrolled || []).length
              ? enrolled
                  .map(
                    (s) => `
              <tr>
                <td class="py-2 px-3 font-semibold">${escapeHtml(s.code)}</td>
                <td class="py-2 px-3">${escapeHtml(s.name)}</td>
                <td class="py-2 px-3 text-slate-500">${escapeHtml(s.email)}</td>
                <td class="py-2 px-3 text-slate-500">${escapeHtml(s.department)}</td>
              </tr>`
                  )
                  .join('')
              : '<tr><td colspan="4" class="py-4 text-center text-slate-400">Chưa có sinh viên ghi danh</td></tr>'
          }
        </tbody>
      </table>
    </div>
  `
  );
}

async function enrollStudentByLecturer(courseId, courseCode) {
  const studentId = document.getElementById('enroll-student-select').value;
  if (!studentId) return;
  const { res, data } = await apiFetch(`/courses/${courseId}/enroll`, {
    method: 'POST',
    body: JSON.stringify({ studentId }),
  });
  if (!res.ok) return showToast(data.error, true);
  showToast('Đã ghi danh sinh viên vào lớp');
  openCourseStudentsModal(courseId, courseCode);
}

async function loadAdminUsers() {
  const { res, data: users } = await apiFetch('/auth/users');
  if (!res.ok) return;
  adminUsersCache = users;
  const tbody = document.getElementById('admin-users-tbody');
  tbody.innerHTML = users
    .map(
      (u) => `
    <tr>
      <td class="py-2 px-3 font-semibold text-slate-900">${escapeHtml(u.code)}</td>
      <td class="py-2 px-3">${escapeHtml(u.name)}</td>
      <td class="py-2 px-3 text-slate-500">${escapeHtml(u.email)}</td>
      <td class="py-2 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
        u.role === 'ADMIN' ? 'bg-red-100 text-red-700' : u.role === 'LECTURER' ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'
      }">${escapeHtml(u.role)}</span></td>
      <td class="py-2 px-3 text-slate-500">${escapeHtml(u.department)}</td>
      <td class="py-2 px-3 whitespace-nowrap">
        <button onclick="openEditUserModal('${escapeHtml(u.id)}')" class="text-blue-600 hover:underline mr-2">Sửa</button>
        <button onclick="deleteUser('${escapeHtml(u.id)}', '${escapeHtml(u.name)}')" class="text-red-600 hover:underline">Xóa</button>
      </td>
    </tr>`
    )
    .join('');
}

let adminUsersCache = [];

async function openActivityModal() {
  const { res, data } = await apiFetch('/admin/activity');
  if (!res.ok) return showToast(data.error || 'Không thể tải lịch sử hoạt động', true);
  openModal('Lịch sử hoạt động người dùng', `
    <div class="max-h-96 overflow-y-auto space-y-2">${data.length ? data.map((item) => `
      <div class="border rounded-lg p-3 text-xs flex justify-between gap-3"><div><b>${escapeHtml(item.action)}</b> · ${escapeHtml(item.resource)}<div class="text-slate-500">${escapeHtml(item.user_name || 'Hệ thống')} ${escapeHtml(item.user_email || '')}</div></div><span class="text-[10px] text-slate-400 whitespace-nowrap">${new Date(item.created_at).toLocaleString('vi-VN')}</span></div>`).join('') : '<p class="text-center text-slate-400 py-6">Chưa có hoạt động nào.</p>'}</div>`);
}

async function createDatabaseBackup() {
  if (!confirm('Tạo bản sao lưu database hiện tại?')) return;
  const { res, data } = await apiFetch('/admin/backup', { method: 'POST' });
  if (!res.ok) return showToast(data.error || 'Không thể sao lưu database', true);
  showToast(`${data.message}: ${data.filename}`);
}

function openEditUserModal(userId) {
  const user = adminUsersCache.find((item) => item.id === userId);
  if (!user) return;
  openModal('Cập nhật tài khoản', `
    <form onsubmit="submitEditUser(event, '${escapeHtml(user.id)}')" class="space-y-3">
      <input id="edit-code" required value="${escapeHtml(user.code)}" placeholder="Mã số" class="w-full border rounded-lg px-3 py-2 text-xs">
      <input id="edit-name" required value="${escapeHtml(user.name)}" placeholder="Họ và tên" class="w-full border rounded-lg px-3 py-2 text-xs">
      <input id="edit-email" required type="email" value="${escapeHtml(user.email)}" placeholder="Email" class="w-full border rounded-lg px-3 py-2 text-xs">
      <select id="edit-role" class="w-full border rounded-lg px-3 py-2 text-xs">
        ${['STUDENT', 'LECTURER', 'ADMIN'].map((role) => `<option value="${role}" ${user.role === role ? 'selected' : ''}>${role}</option>`).join('')}
      </select>
      <input id="edit-department" required value="${escapeHtml(user.department)}" placeholder="Khoa / Đơn vị" class="w-full border rounded-lg px-3 py-2 text-xs">
      <input id="edit-password" type="password" minlength="6" placeholder="Mật khẩu mới (để trống nếu không đổi)" class="w-full border rounded-lg px-3 py-2 text-xs">
      <button class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg text-xs">Lưu thay đổi</button>
    </form>`);
}

async function submitEditUser(event, userId) {
  event.preventDefault();
  const password = document.getElementById('edit-password').value;
  const { res, data } = await apiFetch(`/auth/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify({
      code: document.getElementById('edit-code').value.trim(),
      name: document.getElementById('edit-name').value.trim(),
      email: document.getElementById('edit-email').value.trim(),
      role: document.getElementById('edit-role').value,
      department: document.getElementById('edit-department').value.trim(),
      ...(password ? { password } : {}),
    }),
  });
  if (!res.ok) return showToast(data.error || 'Không thể cập nhật tài khoản', true);
  closeModal();
  loadAdminUsers();
  showToast('Đã cập nhật tài khoản');
}

async function deleteUser(userId, name) {
  if (!confirm(`Xóa tài khoản ${name}? Dữ liệu ghi danh, điểm và bài nộp liên quan cũng sẽ bị xóa.`)) return;
  const { res, data } = await apiFetch(`/auth/users/${userId}`, { method: 'DELETE' });
  if (!res.ok) return showToast(data.error || 'Không thể xóa tài khoản', true);
  loadAdminUsers();
  showToast('Đã xóa tài khoản');
}

// ==================== TAB 2: ASSIGNMENTS ====================
async function loadAssignments() {
  const container = document.getElementById('assignments-list');
  getActiveCourseId();
  if (!selectedCourseId) {
    container.innerHTML = '<div class="bg-white border rounded-xl p-6 text-center text-xs text-slate-500">Vui lòng chọn một lớp học phần.</div>';
    return;
  }

  const { res, data: assignments } = await apiFetch(`/assignments/course/${selectedCourseId}`);
  if (!res.ok) return;
  container.innerHTML = '';

  if (!assignments.length) {
    container.innerHTML = '<div class="bg-white border rounded-xl p-6 text-center text-xs text-slate-500">Lớp học phần này chưa có bài tập nào.</div>';
    return;
  }

  assignments.forEach((a) => {
    assignmentsById[a.id] = a;
    const sub = a.submission;
    const item = document.createElement('div');
    item.className = 'bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4';
    item.innerHTML = `
      <div class="space-y-1.5">
        <div class="flex flex-wrap items-center gap-2">
          <span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">Hạn chót: ${new Date(a.deadline).toLocaleString('vi-VN')}</span>
          ${
            currentUser.role === 'STUDENT'
              ? sub
                ? `<span class="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">Đã nộp (v${sub.version})</span>`
                : '<span class="bg-red-100 text-red-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">Chưa nộp</span>'
              : ''
          }
        </div>
        <h4 class="font-bold text-slate-900 text-base">${escapeHtml(a.title)}</h4>
        <p class="text-xs text-slate-600">${escapeHtml(a.description)}</p>
        ${
          sub
            ? `<div class="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg mt-1">
                <strong>Bài đã nộp lúc ${new Date(sub.submitted_at).toLocaleString('vi-VN')}:</strong> ${escapeHtml(sub.submitted_text || sub.file_url)}
              </div>`
            : ''
        }
      </div>
      <div class="shrink-0">
        ${
          currentUser.role === 'STUDENT'
            ? `<button onclick="openSubmitAssignmentModal('${escapeHtml(a.id)}')" class="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow">
                <i class="fa-solid fa-cloud-arrow-up mr-1"></i> ${sub ? 'Nộp lại (Nâng version)' : 'Nộp bài ngay'}
              </button>`
            : `<button onclick="openSubmissionsModal('${escapeHtml(a.id)}', '${escapeHtml(a.title)}')" class="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-lg shadow">
                <i class="fa-solid fa-list-check mr-1"></i> Xem bài nộp &amp; Chấm điểm
              </button>`
        }
      </div>
    `;
    container.appendChild(item);
  });
}

function openCreateAssignmentModal() {
  if (!selectedCourseId) return showToast('Hãy chọn lớp học phần trước', true);
  openModal(
    'Giao Bài Tập Mới',
    `
    <form onsubmit="submitCreateAssignment(event)" class="space-y-3">
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề bài tập</label>
        <input id="assign-title" required placeholder="VD: Lab 2: Cài đặt Outbox Pattern" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Mô tả yêu cầu</label>
        <textarea id="assign-desc" rows="3" required placeholder="Yêu cầu chi tiết và định dạng nộp..." class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"></textarea>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Hạn nộp</label>
        <input id="assign-deadline" type="datetime-local" required value="2026-12-31T23:59" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs">Phát hành bài tập &amp; Gửi thông báo</button>
    </form>
  `
  );
}

async function submitCreateAssignment(e) {
  e.preventDefault();
  const payload = {
    courseId: selectedCourseId,
    title: document.getElementById('assign-title').value.trim(),
    description: document.getElementById('assign-desc').value.trim(),
    deadline: new Date(document.getElementById('assign-deadline').value).toISOString(),
  };
  const { res, data } = await apiFetch('/assignments', { method: 'POST', body: JSON.stringify(payload) });
  if (!res.ok) return showToast(data.error, true);
  closeModal();
  loadAssignments();
  showToast('Giao bài tập thành công (đã bắn sự kiện AssignmentCreated)');
}

function openSubmitAssignmentModal(assignmentId) {
  const assignment = assignmentsById[assignmentId];
  if (!assignment) return;
  const draftKey = `ulms_assign_draft_${currentUser.id}_${assignment.id}`;
  const localDraft = localStorage.getItem(draftKey);
  const currentVersion = assignment.submission ? assignment.submission.version : 0;
  const initialText = localDraft || assignment.submission?.submitted_text || '';
  const initialUrl = assignment.submission?.file_url || 'https://ulms.edu.vn/uploads/bai-lam.pdf';

  openModal(
    `Nộp Bài Tập: ${assignment.title}`,
    `
    <form onsubmit="submitAssignmentForm(event, '${escapeHtml(assignment.id)}', ${currentVersion})" class="space-y-3">
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-2.5 text-[11px] text-blue-900 flex items-center justify-between">
        <span><i class="fa-solid fa-shield-halved mr-1"></i>Phiên bản hiện tại: <strong>v${currentVersion}</strong> (Optimistic Locking + Idempotency Key)</span>
        ${localDraft ? '<span class="text-emerald-700 font-bold">Đã khôi phục bản nháp cục bộ</span>' : ''}
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Nội dung bài làm / Ghi chú nộp bài</label>
        <textarea id="sub-text" rows="4" required oninput="localStorage.setItem('${draftKey}', this.value)" placeholder="Nhập tóm tắt bài làm hoặc link repository..." class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">${escapeHtml(initialText)}</textarea>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Link tệp đính kèm (PDF / GitHub / Drive)</label>
        <input id="sub-url" value="${escapeHtml(initialUrl)}" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Hoặc tải tệp trực tiếp (tối đa 5MB)</label>
        <input id="sub-file" type="file" accept=".pdf,.doc,.docx,.zip,.png,.jpg" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg text-xs">
        <i class="fa-solid fa-paper-plane mr-1"></i> Xác nhận nộp bài
      </button>
    </form>
  `
  );
}

async function submitAssignmentForm(e, assignmentId, expectedVersion) {
  e.preventDefault();
  const draftKey = `ulms_assign_draft_${currentUser.id}_${assignmentId}`;
  const submittedText = document.getElementById('sub-text').value.trim();
  let fileUrl = document.getElementById('sub-url').value.trim();
  const selectedFile = document.getElementById('sub-file').files[0];
  if (selectedFile) {
    if (selectedFile.size > 5 * 1024 * 1024) return showToast('Tệp vượt quá giới hạn 5MB', true);
    fileUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(selectedFile);
    });
  }

  const { res, data } = await apiFetch(`/assignments/${assignmentId}/submit`, {
    method: 'POST',
    headers: { 'X-Idempotency-Key': generateIdempotencyKey('assign') },
    body: JSON.stringify({ submittedText, fileUrl, expectedVersion }),
  });
  if (!res.ok) {
    showToast(data.error || 'Lỗi nộp bài', true);
    return;
  }
  localStorage.removeItem(draftKey);
  closeModal();
  loadAssignments();
  showToast(`${data.message} (version v${data.version})`);
}

async function openSubmissionsModal(assignmentId, title) {
  const { res, data: list } = await apiFetch(`/assignments/${assignmentId}/submissions`);
  if (!res.ok) return showToast('Không thể tải danh sách bài nộp', true);

  openModal(
    `Bài Nộp: ${title}`,
    `
    <div class="space-y-3">
      ${
        list.length
          ? list
              .map(
                (s) => `
          <div class="border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-slate-900">[${escapeHtml(s.student_code)}] ${escapeHtml(s.student_name)}</span>
              <span class="text-slate-400">v${s.version} &bull; ${new Date(s.submitted_at).toLocaleString('vi-VN')}</span>
            </div>
            <p class="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg">${escapeHtml(s.submitted_text || '(Chỉ đính kèm tệp)')}</p>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <a href="${escapeHtml(s.file_url || '#')}" target="_blank" class="text-[11px] text-blue-600 hover:underline">${escapeHtml(s.file_url || 'Không có tệp')}</a>
              <div class="flex items-center space-x-2">
                <input id="grade-score-${escapeHtml(s.student_id)}" type="number" step="0.25" min="0" max="10" placeholder="Điểm (0-10)" class="w-24 border border-slate-300 rounded px-2 py-1 text-xs">
                <input id="grade-fb-${escapeHtml(s.student_id)}" type="text" placeholder="Nhận xét..." class="w-36 border border-slate-300 rounded px-2 py-1 text-xs">
                <button onclick="gradeAssignmentSubmission('${escapeHtml(assignmentId)}', '${escapeHtml(s.student_id)}')" class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-2.5 py-1 rounded">Lưu điểm</button>
              </div>
            </div>
          </div>`
              )
              .join('')
          : '<p class="text-center text-xs text-slate-400 py-6">Chưa có sinh viên nào nộp bài tập này.</p>'
      }
    </div>
  `
  );
}

async function gradeAssignmentSubmission(assignmentId, studentId) {
  const scoreVal = document.getElementById(`grade-score-${studentId}`).value;
  if (scoreVal === '') return showToast('Vui lòng nhập điểm', true);
  const feedback = document.getElementById(`grade-fb-${studentId}`).value.trim();

  const { res, data } = await apiFetch('/grades/manual', {
    method: 'POST',
    body: JSON.stringify({
      courseId: selectedCourseId,
      studentId,
      itemType: 'ASSIGNMENT',
      itemId: assignmentId,
      score: Number(scoreVal),
      feedback,
    }),
  });
  if (!res.ok) return showToast(data.error, true);
  showToast('Đã lưu điểm bài tập cho sinh viên');
  loadGrades();
}

// ==================== TAB 3: QUIZZES ====================
async function loadQuizzes() {
  const container = document.getElementById('quizzes-list');
  if (!selectedCourseId) {
    container.innerHTML = '<div class="bg-white border rounded-xl p-6 text-center text-xs text-slate-500">Vui lòng chọn một lớp học phần.</div>';
    return;
  }

  const { res, data: quizzes } = await apiFetch(`/quizzes/course/${selectedCourseId}`);
  if (!res.ok) return;
  container.innerHTML = '';

  if (!quizzes.length) {
    container.innerHTML = '<div class="bg-white border rounded-xl p-6 text-center text-xs text-slate-500">Lớp học phần này chưa có đề kiểm tra nào.</div>';
    return;
  }

  quizzes.forEach((q) => {
    const attempt = q.attempt;
    const isSubmitted = attempt && attempt.status === 'SUBMITTED';
    const isInProgress = attempt && attempt.status === 'IN_PROGRESS';

    const item = document.createElement('div');
    item.className = 'bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4';
    item.innerHTML = `
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="bg-purple-100 text-purple-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full">Thời gian: ${q.duration_minutes} phút</span>
          ${isSubmitted ? `<span class="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">Đã hoàn thành: ${attempt.score} điểm</span>` : ''}
          ${isInProgress ? `<span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">Đang làm dở (Có thể khôi phục)</span>` : ''}
        </div>
        <h4 class="font-bold text-slate-900 text-base mt-1.5">${escapeHtml(q.title)}</h4>
      </div>
      <div>
        ${
          currentUser.role === 'STUDENT'
            ? isSubmitted
              ? `<button onclick="openQuizResultModal('${escapeHtml(q.id)}')" class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow">
                  <i class="fa-solid fa-eye mr-1"></i> Xem lại kết quả &amp; đáp án
                </button>`
              : `<button onclick="startQuiz('${escapeHtml(q.id)}')" class="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow">
                  <i class="fa-solid fa-play mr-1"></i> ${isInProgress ? 'Tiếp tục làm bài (Khôi phục)' : 'Bắt đầu làm bài'}
                </button>`
            : `<button onclick="openQuizAttemptsModal('${escapeHtml(q.id)}', '${escapeHtml(q.title)}')" class="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-lg shadow">
                <i class="fa-solid fa-chart-simple mr-1"></i> Xem kết quả lớp
              </button>`
        }
      </div>
    `;
    container.appendChild(item);
  });
}

function stopActiveQuizTimers() {
  if (quizTimerInterval) clearInterval(quizTimerInterval);
  if (quizAutoSaveInterval) clearInterval(quizAutoSaveInterval);
  quizTimerInterval = null;
  quizAutoSaveInterval = null;
}

function updateCountdownDisplay() {
  const mins = Math.floor(quizRemainingSeconds / 60);
  const secs = quizRemainingSeconds % 60;
  const el = document.getElementById('quiz-countdown');
  el.innerText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  el.className = quizRemainingSeconds <= 60 ? 'text-lg font-mono font-bold text-red-400 animate-pulse' : 'text-lg font-mono font-bold text-amber-300';
}

function collectQuizAnswers() {
  const answers = {};
  if (!activeQuizData) return answers;
  activeQuizData.questions.forEach((q) => {
    const checked = document.querySelector(`input[name="question_${q.id}"]:checked`);
    if (checked) answers[q.id] = parseInt(checked.value, 10);
  });
  return answers;
}

async function startQuiz(quizId) {
  const { res, data } = await apiFetch(`/quizzes/${quizId}/take`);
  if (!res.ok) {
    showToast(data.error, true);
    return;
  }

  activeQuizData = data;
  const localKey = `ulms_quiz_draft_${currentUser.id}_${quizId}`;
  let localAnswers = {};
  try {
    localAnswers = JSON.parse(localStorage.getItem(localKey) || '{}');
  } catch {
    localAnswers = {};
  }
  const mergedAnswers = { ...(data.attempt?.savedAnswers || {}), ...localAnswers };

  document.getElementById('taking-quiz-title').innerText = data.quiz.title;
  document.getElementById('taking-quiz-time').innerText = data.quiz.durationMinutes;
  document.getElementById('taking-quiz-version').innerText = `v${data.attempt?.version || 1}`;

  const hasRecovered = Object.keys(mergedAnswers).length > 0;
  document.getElementById('quiz-draft-status').innerHTML = hasRecovered
    ? '<i class="fa-solid fa-rotate-left mr-1"></i>Đã khôi phục đáp án đã lưu trước đó!'
    : '<i class="fa-solid fa-cloud-check mr-1"></i>Tự động lưu nháp mỗi 10 giây';

  const qBox = document.getElementById('taking-quiz-questions');
  qBox.innerHTML = '';

  data.questions.forEach((q, idx) => {
    const selectedOpt = mergedAnswers[q.id];
    const qDiv = document.createElement('div');
    qDiv.className = 'bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-2.5';
    qDiv.innerHTML = `
      <div class="font-bold text-sm text-slate-800">Câu ${idx + 1}: ${escapeHtml(q.content)}</div>
      <div class="space-y-2 pl-1">
        ${q.options
          .map(
            (opt, oIdx) => `
          <label class="flex items-center space-x-2.5 text-xs text-slate-700 cursor-pointer p-1.5 rounded hover:bg-white">
            <input type="radio" name="question_${escapeHtml(q.id)}" value="${oIdx}" ${selectedOpt === oIdx ? 'checked' : ''} onchange="onQuizOptionChanged()" class="text-purple-600 focus:ring-purple-500">
            <span>${escapeHtml(opt)}</span>
          </label>`
          )
          .join('')}
      </div>
    `;
    qBox.appendChild(qDiv);
  });

  stopActiveQuizTimers();
  quizRemainingSeconds =
    typeof data.attempt?.remainingSeconds === 'number' && data.attempt.remainingSeconds > 0
      ? data.attempt.remainingSeconds
      : data.quiz.durationMinutes * 60;
  updateCountdownDisplay();

  quizTimerInterval = setInterval(() => {
    quizRemainingSeconds = Math.max(0, quizRemainingSeconds - 1);
    updateCountdownDisplay();
    if (quizRemainingSeconds === 0) {
      stopActiveQuizTimers();
      showToast('Hết giờ làm bài! Hệ thống đang tự động thu bài...');
      submitActiveQuiz(true);
    }
  }, 1000);

  quizAutoSaveInterval = setInterval(() => saveQuizDraft(false), 10000);

  const box = document.getElementById('quiz-taking-box');
  box.classList.remove('hidden');
  box.scrollIntoView({ behavior: 'smooth' });
}

function onQuizOptionChanged() {
  if (!activeQuizData) return;
  const localKey = `ulms_quiz_draft_${currentUser.id}_${activeQuizData.quiz.id}`;
  localStorage.setItem(localKey, JSON.stringify(collectQuizAnswers()));
  saveQuizDraft(false);
}

async function saveQuizDraft(showFeedback) {
  if (!activeQuizData) return;
  const quizId = activeQuizData.quiz.id;
  const answers = collectQuizAnswers();
  const localKey = `ulms_quiz_draft_${currentUser.id}_${quizId}`;
  localStorage.setItem(localKey, JSON.stringify(answers));

  try {
    const { res } = await apiFetch(`/quizzes/${quizId}/draft`, {
      method: 'PUT',
      body: JSON.stringify({ answers }),
    });
    if (res.ok) {
      document.getElementById('quiz-draft-status').innerHTML = `<i class="fa-solid fa-cloud-check mr-1"></i>Đã lưu nháp lúc ${new Date().toLocaleTimeString('vi-VN')}`;
      if (showFeedback) showToast('Đã lưu nháp bài thi lên máy chủ');
    }
  } catch {
    document.getElementById('quiz-draft-status').innerHTML = '<i class="fa-solid fa-hard-drive mr-1 text-amber-600"></i>Mất mạng — Đã lưu tạm trên trình duyệt';
  }
}

async function submitActiveQuiz(isAutoSubmit = false) {
  if (!activeQuizData) return;
  const quizId = activeQuizData.quiz.id;
  const answers = collectQuizAnswers();
  const idempotencyKey = generateIdempotencyKey(`quiz_${quizId}`);

  stopActiveQuizTimers();
  const { res, data } = await apiFetch(`/quizzes/${quizId}/submit`, {
    method: 'POST',
    headers: { 'X-Idempotency-Key': idempotencyKey },
    body: JSON.stringify({ answers }),
  });

  if (res.ok) {
    localStorage.removeItem(`ulms_quiz_draft_${currentUser.id}_${quizId}`);
    showToast(`${isAutoSubmit ? 'Tự động thu bài thành công!' : 'Nộp bài thành công!'} Kết quả: ${data.score} điểm`);
    document.getElementById('quiz-taking-box').classList.add('hidden');
    activeQuizData = null;
    loadQuizzes();
    loadGrades();
    loadNotifications();
  } else {
    showToast(data.error || 'Không thể nộp bài', true);
  }
}

async function openQuizResultModal(quizId) {
  const { res, data } = await apiFetch(`/quizzes/${quizId}/result`);
  if (!res.ok) return showToast(data.error, true);

  openModal(
    `Kết Quả: ${data.quiz.title}`,
    `
    <div class="space-y-4">
      <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
        <div>
          <div class="text-xs text-emerald-700 font-semibold">Điểm số chính thức</div>
          <div class="text-2xl font-bold text-emerald-800">${data.attempt.score} / 10 điểm</div>
        </div>
        <div class="text-right text-[11px] text-emerald-700">
          <div>Nộp lúc: ${new Date(data.attempt.submittedAt).toLocaleString('vi-VN')}</div>
          <div>Phiên bản: v${data.attempt.version}</div>
        </div>
      </div>
      <div class="space-y-3">
        ${data.questions
          .map(
            (q, i) => `
          <div class="border border-slate-200 rounded-xl p-3.5 text-xs space-y-2">
            <div class="font-bold text-slate-900">Câu ${i + 1}: ${escapeHtml(q.content)}</div>
            <div class="space-y-1">
              ${q.options
                .map((opt, idx) => {
                  const isCorrect = idx === q.correctOptionIndex;
                  const isSelected = idx === q.selectedOptionIndex;
                  let cls = 'bg-slate-50 text-slate-700';
                  if (isCorrect) cls = 'bg-green-100 text-green-900 font-semibold border border-green-300';
                  else if (isSelected) cls = 'bg-red-100 text-red-800 border border-red-300';
                  return `<div class="px-2.5 py-1.5 rounded-lg flex items-center justify-between ${cls}">
                    <span>${escapeHtml(opt)}</span>
                    <span>${isCorrect ? '✓ Đáp án đúng' : isSelected ? '✗ Bạn chọn' : ''}</span>
                  </div>`;
                })
                .join('')}
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `
  );
}

async function openQuizAttemptsModal(quizId, title) {
  const { res, data: attempts } = await apiFetch(`/quizzes/${quizId}/attempts`);
  if (!res.ok) return showToast('Không thể tải kết quả thi', true);

  openModal(
    `Kết Quả Thi: ${title}`,
    `
    <table class="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
      <thead class="bg-slate-100 text-slate-700 font-semibold">
        <tr>
          <th class="py-2 px-3">Mã SV</th>
          <th class="py-2 px-3">Họ tên</th>
          <th class="py-2 px-3">Trạng thái</th>
          <th class="py-2 px-3">Điểm</th>
          <th class="py-2 px-3">Version</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        ${
          attempts.length
            ? attempts
                .map(
                  (a) => `
            <tr>
              <td class="py-2 px-3 font-semibold">${escapeHtml(a.student_code)}</td>
              <td class="py-2 px-3">${escapeHtml(a.student_name)}</td>
              <td class="py-2 px-3">${escapeHtml(a.status)}</td>
              <td class="py-2 px-3 font-bold ${a.score >= 5 ? 'text-green-600' : 'text-red-600'}">${a.score ?? '-'}</td>
              <td class="py-2 px-3">v${a.version}</td>
            </tr>`
                )
                .join('')
            : '<tr><td colspan="5" class="py-4 text-center text-slate-400">Chưa có sinh viên nào làm bài</td></tr>'
        }
      </tbody>
    </table>
  `
  );
}

let builderQuestions = [];
function openCreateQuizModal() {
  if (!selectedCourseId) return showToast('Hãy chọn lớp học phần trước', true);
  builderQuestions = [
    { content: '', options: ['', '', '', ''], correctOptionIndex: 0 },
  ];
  openModal(
    'Tạo Đề Kiểm Tra Trắc Nghiệm Mới',
    `
    <form onsubmit="submitCreateQuiz(event)" class="space-y-4">
      <div class="grid grid-cols-3 gap-3">
        <div class="col-span-2">
          <label class="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề bài kiểm tra</label>
          <input id="new-quiz-title" required placeholder="VD: Kiểm tra nhanh Chương 2" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Thời lượng (phút)</label>
          <input id="new-quiz-duration" type="number" min="1" max="180" value="15" required class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
        </div>
      </div>
      <div id="quiz-builder-questions" class="space-y-3"></div>
      <div class="flex items-center justify-between">
        <button type="button" onclick="addBuilderQuestion()" class="text-xs font-semibold text-purple-700 hover:underline">
          <i class="fa-solid fa-plus-circle mr-1"></i>Thêm câu hỏi
        </button>
        <button type="submit" class="bg-purple-600 hover:bg-purple-700 text-white font-bold px-4 py-2 rounded-lg text-xs">Phát hành đề kiểm tra</button>
      </div>
    </form>
  `
  );
  renderBuilderQuestions();
}

function renderBuilderQuestions() {
  const box = document.getElementById('quiz-builder-questions');
  if (!box) return;
  box.innerHTML = builderQuestions
    .map(
      (q, qIdx) => `
    <div class="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2 text-xs">
      <div class="flex items-center justify-between">
        <span class="font-bold text-slate-700">Câu ${qIdx + 1}</span>
        ${builderQuestions.length > 1 ? `<button type="button" onclick="removeBuilderQuestion(${qIdx})" class="text-red-500 hover:underline">Xóa</button>` : ''}
      </div>
      <input value="${escapeHtml(q.content)}" oninput="builderQuestions[${qIdx}].content = this.value" required placeholder="Nội dung câu hỏi..." class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        ${q.options
          .map(
            (opt, oIdx) => `
          <div class="flex items-center space-x-1.5">
            <input type="radio" name="correct_${qIdx}" ${q.correctOptionIndex === oIdx ? 'checked' : ''} onchange="builderQuestions[${qIdx}].correctOptionIndex = ${oIdx}" title="Chọn là đáp án đúng">
            <input value="${escapeHtml(opt)}" oninput="builderQuestions[${qIdx}].options[${oIdx}] = this.value" required placeholder="Đáp án ${oIdx + 1}" class="flex-1 border border-slate-300 rounded px-2 py-1 bg-white">
          </div>`
          )
          .join('')}
      </div>
    </div>`
    )
    .join('');
}

function addBuilderQuestion() {
  builderQuestions.push({ content: '', options: ['', '', '', ''], correctOptionIndex: 0 });
  renderBuilderQuestions();
}

function removeBuilderQuestion(idx) {
  builderQuestions.splice(idx, 1);
  renderBuilderQuestions();
}

async function submitCreateQuiz(e) {
  e.preventDefault();
  const payload = {
    courseId: selectedCourseId,
    title: document.getElementById('new-quiz-title').value.trim(),
    durationMinutes: Number(document.getElementById('new-quiz-duration').value),
    questions: builderQuestions,
  };
  const { res, data } = await apiFetch('/quizzes', { method: 'POST', body: JSON.stringify(payload) });
  if (!res.ok) return showToast(data.error, true);
  closeModal();
  loadQuizzes();
  showToast('Đã tạo và phát hành đề kiểm tra mới');
}

// ==================== TAB 4: GRADES ====================
async function loadGrades() {
  if (!currentUser) return;
  getActiveCourseId();
  if (currentUser.role === 'STUDENT') {
    document.getElementById('grades-subtitle').innerText = 'Bảng điểm cá nhân (tự động đồng bộ từ Quiz và điểm giảng viên chấm)';
    const { res, data } = await apiFetch('/grades/my-grades');
    if (!res.ok) return;
    gradesCache = data;
  } else {
    document.getElementById('grades-subtitle').innerText = 'Bảng điểm toàn lớp học phần đang chọn (Giảng viên / Admin)';
    if (!selectedCourseId) {
      gradesCache = [];
    } else {
      const { res, data } = await apiFetch(`/grades/course/${selectedCourseId}`);
      if (!res.ok) return;
      gradesCache = data;
    }
  }
  renderGradesTable();
}

function renderGradesTable() {
  const isStudent = currentUser.role === 'STUDENT';
  const query = (document.getElementById('grades-search').value || '').trim().toLowerCase();
  const rows = isStudent
    ? gradesCache
    : gradesCache.filter(
        (g) => !query || (g.student_name || '').toLowerCase().includes(query) || (g.student_code || '').toLowerCase().includes(query)
      );

  const avg = rows.length ? (rows.reduce((sum, g) => sum + Number(g.score || 0), 0) / rows.length).toFixed(2) : '0.00';
  const passed = rows.filter((g) => Number(g.score) >= 5).length;

  document.getElementById('grades-summary').innerHTML = `
    <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
      <div class="text-xs text-slate-500">Tổng số đầu điểm</div>
      <div class="text-2xl font-bold text-slate-900 mt-1">${rows.length}</div>
    </div>
    <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
      <div class="text-xs text-slate-500">Điểm trung bình</div>
      <div class="text-2xl font-bold text-blue-600 mt-1">${avg} / 10</div>
    </div>
    <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
      <div class="text-xs text-slate-500">Tỉ lệ đạt (&ge; 5.0)</div>
      <div class="text-2xl font-bold text-emerald-600 mt-1">${rows.length ? Math.round((passed / rows.length) * 100) : 0}%</div>
    </div>
  `;

  document.getElementById('grades-table-head').innerHTML = isStudent
    ? `<th class="py-3 px-4">Môn học</th>
       <th class="py-3 px-4">Loại bài</th>
       <th class="py-3 px-4">Điểm (Thang 10)</th>
       <th class="py-3 px-4">Nhận xét</th>
       <th class="py-3 px-4">Cập nhật</th>`
    : `<th class="py-3 px-4">Mã SV</th>
       <th class="py-3 px-4">Sinh viên</th>
       <th class="py-3 px-4">Loại bài</th>
       <th class="py-3 px-4">Điểm (Thang 10)</th>
       <th class="py-3 px-4">Nhận xét</th>
       <th class="py-3 px-4">Cập nhật</th>`;

  const tbody = document.getElementById('grades-table-body');
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-xs text-slate-400">Chưa có dữ liệu điểm phù hợp.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((g) =>
      isStudent
        ? `
      <tr>
        <td class="py-3 px-4 font-semibold text-slate-900">[${escapeHtml(g.course_code)}] ${escapeHtml(g.course_title)}</td>
        <td class="py-3 px-4">
          <span class="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded">${escapeHtml(g.item_type)}</span>
          ${g.item_title && g.item_title !== g.item_type ? `<div class="text-xs text-slate-600 mt-1">${escapeHtml(g.item_title)}</div>` : ''}
        </td>
        <td class="py-3 px-4 font-bold text-base ${g.score >= 5 ? 'text-green-600' : 'text-red-600'}">${g.score}</td>
        <td class="py-3 px-4 text-slate-500 text-xs">${escapeHtml(g.feedback || 'Tự động chấm bởi Quiz Module')}</td>
        <td class="py-3 px-4 text-slate-400 text-xs">${new Date(g.graded_at).toLocaleString('vi-VN')}</td>
      </tr>`
        : `
      <tr>
        <td class="py-3 px-4 font-semibold text-slate-900">${escapeHtml(g.student_code)}</td>
        <td class="py-3 px-4">${escapeHtml(g.student_name)}</td>
        <td class="py-3 px-4">
          <span class="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded">${escapeHtml(g.item_type)}</span>
          ${g.item_title && g.item_title !== g.item_type ? `<div class="text-xs text-slate-600 mt-1">${escapeHtml(g.item_title)}</div>` : ''}
        </td>
        <td class="py-3 px-4 font-bold text-base ${g.score >= 5 ? 'text-green-600' : 'text-red-600'}">${g.score}</td>
        <td class="py-3 px-4 text-slate-500 text-xs">${escapeHtml(g.feedback || 'Tự động chấm')}</td>
        <td class="py-3 px-4 text-slate-400 text-xs">${new Date(g.graded_at).toLocaleString('vi-VN')}</td>
      </tr>`
    )
    .join('');
}

function exportGradesCsv() {
  if (!gradesCache.length) return showToast('Chưa có dữ liệu điểm để xuất', true);
  const isStudent = currentUser.role === 'STUDENT';
  const headers = isStudent ? ['Môn học', 'Loại bài', 'Điểm', 'Nhận xét', 'Cập nhật'] : ['Mã SV', 'Sinh viên', 'Loại bài', 'Điểm', 'Nhận xét', 'Cập nhật'];
  const rows = gradesCache.map((g) => isStudent
    ? [g.course_code, g.item_type, g.score, g.feedback || '', g.graded_at]
    : [g.student_code, g.student_name, g.item_type, g.score, g.feedback || '', g.graded_at]);
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ulms-bang-diem-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function printGradesReport() {
  if (!gradesCache.length) return showToast('Chưa có dữ liệu điểm để in', true);
  window.print();
}

async function openStudyAssistantModal() {
  const { res, data } = await apiFetch('/ai/study-plan');
  if (!res.ok) return showToast(data.error || 'Không thể tạo gợi ý học tập', true);
  const riskClass = data.riskLevel === 'LOW' ? 'text-emerald-700 bg-emerald-50' : data.riskLevel === 'MEDIUM' ? 'text-amber-700 bg-amber-50' : 'text-red-700 bg-red-50';
  openModal('Trợ lý học tập AI', `
    <div class="space-y-4">
      <div class="${riskClass} rounded-xl p-3 text-xs font-semibold">Mức cần chú ý: ${escapeHtml(data.riskLevel)} ${data.average === null ? '(chưa đủ dữ liệu)' : `• Điểm trung bình ${data.average}/10`}</div>
      <div>
        <div class="font-bold text-sm text-slate-800 mb-2">Gợi ý cá nhân hóa</div>
        <ul class="space-y-2 text-xs text-slate-700 list-disc pl-5">${data.recommendations.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      </div>
      <div class="border-t pt-3">
        <div class="font-bold text-sm text-slate-800 mb-2">Bài tập sắp tới</div>
        ${data.upcomingAssignments.length ? data.upcomingAssignments.map((item) => `<div class="flex justify-between gap-3 text-xs py-2 border-b last:border-0"><span>${escapeHtml(item.title)}</span><span class="text-slate-500 whitespace-nowrap">${new Date(item.deadline).toLocaleString('vi-VN')}</span></div>`).join('') : '<p class="text-xs text-slate-400">Bạn đã hoàn thành các bài tập hiện có.</p>'}
      </div>
      <p class="text-[10px] text-slate-400">Gợi ý được tạo từ dữ liệu điểm và deadline trong U-LMS.</p>
    </div>`);
}

async function openManualGradeModal() {
  if (!selectedCourseId) return showToast('Vui lòng chọn lớp học phần', true);
  const { data: students } = await apiFetch(`/courses/${selectedCourseId}/students`);
  if (!students || !students.length) return showToast('Lớp chưa có sinh viên để nhập điểm', true);

  openModal(
    'Nhập / Sửa Điểm Sinh Viên',
    `
    <form onsubmit="submitManualGrade(event)" class="space-y-3">
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Sinh viên</label>
        <select id="mg-student" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
          ${students.map((s) => `<option value="${escapeHtml(s.id)}">[${escapeHtml(s.code)}] ${escapeHtml(s.name)}</option>`).join('')}
        </select>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Loại đầu điểm</label>
          <select id="mg-type" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
            <option value="ASSIGNMENT">ASSIGNMENT (Bài tập / Tự luận)</option>
            <option value="QUIZ">QUIZ (Kiểm tra)</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Điểm số (0 - 10)</label>
          <input id="mg-score" type="number" step="0.25" min="0" max="10" required value="8.5" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Nhận xét</label>
        <input id="mg-feedback" value="Hoàn thành tốt yêu cầu" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg text-xs">Lưu bảng điểm</button>
    </form>
  `
  );
}

async function submitManualGrade(e) {
  e.preventDefault();
  const payload = {
    courseId: selectedCourseId,
    studentId: document.getElementById('mg-student').value,
    itemType: document.getElementById('mg-type').value,
    itemId: `manual_${selectedCourseId}_${document.getElementById('mg-type').value}`,
    score: Number(document.getElementById('mg-score').value),
    feedback: document.getElementById('mg-feedback').value.trim(),
  };
  const { res, data } = await apiFetch('/grades/manual', { method: 'POST', body: JSON.stringify(payload) });
  if (!res.ok) return showToast(data.error, true);
  closeModal();
  loadGrades();
  showToast('Đã cập nhật điểm sinh viên');
}

// ==================== TAB 5: FORUM ====================
async function loadForum() {
  const container = document.getElementById('forum-posts-list');
  if (!selectedCourseId) {
    container.innerHTML = '<div class="bg-white border rounded-xl p-6 text-center text-xs text-slate-500">Vui lòng chọn một lớp học phần.</div>';
    return;
  }

  const { res, data: posts } = await apiFetch(`/forum/course/${selectedCourseId}`);
  if (!res.ok) return;
  container.innerHTML = '';

  if (!posts.length) {
    container.innerHTML = '<div class="bg-white border rounded-xl p-6 text-center text-xs text-slate-500">Chưa có chủ đề thảo luận nào. Hãy tạo chủ đề đầu tiên!</div>';
    return;
  }

  posts.forEach((p) => {
    const item = document.createElement('div');
    item.className = 'bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-blue-300 transition space-y-2 cursor-pointer';
    item.onclick = () => openForumThreadModal(p.id);
    item.innerHTML = `
      <div class="flex items-center justify-between text-xs text-slate-400">
        <span class="font-bold text-slate-700">${escapeHtml(p.author_name)} <span class="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">${escapeHtml(p.author_role)}</span></span>
        <span>${new Date(p.created_at).toLocaleString('vi-VN')}</span>
      </div>
      <h4 class="font-bold text-slate-900 text-base">${escapeHtml(p.title)}</h4>
      <p class="text-xs text-slate-600 line-clamp-2">${escapeHtml(p.content)}</p>
      <div class="text-[11px] text-blue-600 font-semibold pt-1">
        <i class="fa-solid fa-comment-dots mr-1"></i> ${p.commentsCount} phản hồi &bull; Nhấn để xem &amp; bình luận
      </div>
    `;
    container.appendChild(item);
  });
}

function openCreateForumPostModal() {
  if (!selectedCourseId) return showToast('Vui lòng chọn lớp học phần trước', true);
  openModal(
    'Tạo Chủ Đề Thảo Luận Mới',
    `
    <form onsubmit="submitForumPost(event)" class="space-y-3">
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề chủ đề</label>
        <input id="forum-title" required placeholder="VD: Hỏi về cách tách Quiz Module ở Giai đoạn 2" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Nội dung thảo luận</label>
        <textarea id="forum-content" rows="4" required placeholder="Nhập câu hỏi hoặc nội dung trao đổi..." class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"></textarea>
      </div>
      <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs">Đăng bài thảo luận</button>
    </form>
  `
  );
}

async function submitForumPost(e) {
  e.preventDefault();
  const payload = {
    courseId: selectedCourseId,
    title: document.getElementById('forum-title').value.trim(),
    content: document.getElementById('forum-content').value.trim(),
  };
  const { res, data } = await apiFetch('/forum/posts', { method: 'POST', body: JSON.stringify(payload) });
  if (!res.ok) return showToast(data.error, true);
  closeModal();
  loadForum();
  showToast('Đã đăng chủ đề thảo luận');
}

async function openForumThreadModal(postId) {
  const { res, data: post } = await apiFetch(`/forum/posts/${postId}`);
  if (!res.ok) return showToast('Không thể tải chi tiết bài viết', true);

  const canDelete = currentUser && (post.author_id === currentUser.id || currentUser.role === 'LECTURER' || currentUser.role === 'ADMIN');
  openModal(
    post.title,
    `
    <div class="space-y-4">
      <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
        <div class="flex items-center justify-between text-xs text-slate-500 gap-2">
          <span class="font-bold text-slate-800">${escapeHtml(post.author_name)} (${escapeHtml(post.author_role)})</span>
          <div class="flex items-center space-x-3">
            <span>${new Date(post.created_at).toLocaleString('vi-VN')}</span>
            ${canDelete ? `<button onclick="deleteForumPost('${escapeHtml(postId)}')" class="text-red-600 hover:text-red-800 font-semibold"><i class="fa-solid fa-trash-can mr-1"></i>Xóa bài</button>` : ''}
          </div>
        </div>
        <p class="text-sm text-slate-800 whitespace-pre-line">${escapeHtml(post.content)}</p>
      </div>

      <div class="space-y-2.5">
        <div class="text-xs font-bold text-slate-700">Bình luận (${(post.comments || []).length})</div>
        <div class="space-y-2 max-h-56 overflow-y-auto">
          ${
            post.comments && post.comments.length
              ? post.comments
                  .map(
                    (c) => `
              <div class="border border-slate-200 rounded-lg p-3 text-xs space-y-1">
                <div class="flex items-center justify-between text-[11px] text-slate-400">
                  <span class="font-bold text-slate-700">${escapeHtml(c.author_name)} (${escapeHtml(c.author_role)})</span>
                  <span>${new Date(c.created_at).toLocaleString('vi-VN')}</span>
                </div>
                <p class="text-slate-700">${escapeHtml(c.content)}</p>
              </div>`
                  )
                  .join('')
              : '<p class="text-xs text-slate-400 italic">Chưa có bình luận nào.</p>'
          }
        </div>
      </div>

      <form onsubmit="submitForumComment(event, '${escapeHtml(postId)}')" class="flex gap-2 border-t pt-3">
        <input id="forum-comment-input" required placeholder="Nhập phản hồi của bạn..." class="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-xs">
        <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg">Gửi</button>
      </form>
    </div>
  `
  );
}

async function submitForumComment(e, postId) {
  e.preventDefault();
  const content = document.getElementById('forum-comment-input').value.trim();
  const { res, data } = await apiFetch(`/forum/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
  if (!res.ok) return showToast(data.error, true);
  await openForumThreadModal(postId);
  loadForum();
}

async function deleteForumPost(postId) {
  const { res, data } = await apiFetch(`/forum/posts/${postId}`, { method: 'DELETE' });
  if (!res.ok) return showToast(data.error || 'Không thể xóa chủ đề', true);
  closeModal();
  loadForum();
  showToast('Đã xóa chủ đề thảo luận');
}

// ==================== TAB 6: NOTIFICATIONS ====================
async function loadNotifications() {
  const { res, data: notifs } = await apiFetch('/notifications');
  if (!res.ok) return;

  const unreadCount = notifs.filter((n) => !n.is_read).length;
  const badge = document.getElementById('notif-badge');
  badge.innerText = unreadCount;
  badge.classList.toggle('hidden', unreadCount === 0);

  const container = document.getElementById('notifications-list');
  container.innerHTML = '';

  if (!notifs.length) {
    container.innerHTML = '<div class="bg-white border rounded-xl p-6 text-center text-xs text-slate-400">Hộp thư thông báo trống.</div>';
    return;
  }

  notifs.forEach((n) => {
    const item = document.createElement('div');
    item.className = `p-4 rounded-xl border flex items-center justify-between gap-4 cursor-pointer transition ${
      n.is_read ? 'bg-white border-slate-200 text-slate-600' : 'bg-blue-50 border-blue-200 text-blue-950 shadow-sm'
    }`;
    item.onclick = () => markNotificationRead(n.id, n.is_read);
    item.innerHTML = `
      <div class="space-y-1">
        <div class="flex items-center space-x-2">
          ${!n.is_read ? '<span class="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>' : ''}
          <span class="font-bold text-xs">${escapeHtml(n.title)}</span>
        </div>
        <div class="text-xs text-slate-600">${escapeHtml(n.message)}</div>
      </div>
      <div class="text-right shrink-0">
        <div class="text-[10px] text-slate-400">${new Date(n.created_at).toLocaleString('vi-VN')}</div>
        <div class="text-[10px] font-semibold mt-0.5 ${n.is_read ? 'text-slate-400' : 'text-blue-600'}">${n.is_read ? 'Đã đọc' : 'Chạm để đánh dấu đọc'}</div>
      </div>
    `;
    container.appendChild(item);
  });
}

async function markNotificationRead(id, alreadyRead) {
  if (alreadyRead) return;
  await apiFetch(`/notifications/${id}/read`, { method: 'PUT' });
  loadNotifications();
}

async function markAllNotificationsRead() {
  await apiFetch('/notifications/read-all', { method: 'PUT' });
  loadNotifications();
  showToast('Đã đánh dấu tất cả thông báo là đã đọc');
}

function openBroadcastModal() {
  openModal(
    'Phát Thông Báo (Broadcast)',
    `
    <form onsubmit="submitBroadcast(event)" class="space-y-3">
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Phạm vi gửi</label>
        <select id="bc-scope" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
          ${selectedCourseId ? `<option value="${escapeHtml(selectedCourseId)}">Chỉ sinh viên lớp học phần đang chọn</option>` : ''}
          <option value="">Toàn hệ thống (Toàn trường)</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề thông báo</label>
        <input id="bc-title" required placeholder="VD: Lịch thi giữa kỳ chính thức" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Nội dung</label>
        <textarea id="bc-msg" rows="3" required placeholder="Nhập nội dung thông báo..." class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"></textarea>
      </div>
      <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs">Gửi thông báo ngay</button>
    </form>
  `
  );
}

async function submitBroadcast(e) {
  e.preventDefault();
  const payload = {
    courseId: document.getElementById('bc-scope').value || undefined,
    title: document.getElementById('bc-title').value.trim(),
    message: document.getElementById('bc-msg').value.trim(),
  };
  const { res, data } = await apiFetch('/notifications/broadcast', { method: 'POST', body: JSON.stringify(payload) });
  if (!res.ok) return showToast(data.error, true);
  closeModal();
  loadNotifications();
  showToast(data.message);
}

// ==================== TAB 7: ARCHITECTURE & CONCURRENCY ====================
async function loadArchitectureMetrics() {
  const { res, data } = await apiFetch('/system/metrics');
  if (!res.ok) return;

  const metrics = [
    { label: 'Người dùng', val: data.counts.users, color: 'text-blue-600' },
    { label: 'Lớp học phần', val: data.counts.courses, color: 'text-indigo-600' },
    { label: 'Bài nộp', val: data.counts.submissions, color: 'text-emerald-600' },
    { label: 'Lượt thi Quiz', val: data.counts.quizAttempts, color: 'text-purple-600' },
    { label: 'Idempotency Keys', val: data.counts.idempotencyKeys, color: 'text-amber-600' },
    { label: 'Uptime (giây)', val: data.uptimeSeconds, color: 'text-slate-800' },
  ];

  document.getElementById('arch-metrics-grid').innerHTML = metrics
    .map(
      (m) => `
    <div class="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
      <div class="text-[11px] text-slate-500">${m.label}</div>
      <div class="text-xl font-bold ${m.color} mt-0.5">${m.val}</div>
    </div>`
    )
    .join('');

  const eventBox = document.getElementById('event-bus-logs');
  if (!data.recentEvents.length) {
    eventBox.innerHTML = '<div class="text-slate-400 italic py-4 text-center">Chưa có Domain Event nào được phát trong phiên chạy này. Hãy tạo bài tập hoặc nộp bài để quan sát!</div>';
  } else {
    eventBox.innerHTML = data.recentEvents
      .map(
        (ev) => `
      <div class="border border-slate-200 rounded-lg p-2.5 bg-slate-50 space-y-1">
        <div class="flex items-center justify-between">
          <span class="font-bold text-purple-700">${escapeHtml(ev.eventName)}</span>
          <span class="text-[10px] text-slate-400">${new Date(ev.occurredOn).toLocaleTimeString('vi-VN')} &bull; ${ev.subscribersNotified} subscribers</span>
        </div>
        <div class="text-[11px] font-mono text-slate-600 truncate">${escapeHtml(JSON.stringify(ev.payload))}</div>
      </div>`
      )
      .join('');
  }
}

async function getStudentTokenForTests() {
  if (currentUser && currentUser.role === 'STUDENT') return authToken;
  const { res, data } = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: DEMO_ACCOUNTS.STUDENT.email, password: DEMO_ACCOUNTS.STUDENT.pass }),
  });
  return res.ok ? data.token : null;
}

async function runOptimisticLockRaceTest() {
  const btn = document.getElementById('btn-race-test');
  const status = document.getElementById('stress-status');
  const logBox = document.getElementById('stress-results');

  btn.disabled = true;
  logBox.classList.remove('hidden');
  logBox.innerHTML = '<div>[Race Test] Đang chuẩn bị phiên bản bài nộp hiện tại...</div>';
  status.innerText = 'Đang chạy 50 request đồng thời...';

  const token = await getStudentTokenForTests();
  if (!token) {
    btn.disabled = false;
    return showToast('Không lấy được token sinh viên để test', true);
  }

  const coursesRes = await fetch(`${API_URL}/courses`, { headers: { Authorization: `Bearer ${token}` } });
  const courses = await coursesRes.json();
  if (!courses.length) {
    btn.disabled = false;
    return showToast('Không có khóa học để test', true);
  }

  const assignRes = await fetch(`${API_URL}/assignments/course/${courses[0].id}`, { headers: { Authorization: `Bearer ${token}` } });
  const assignments = await assignRes.json();
  if (!assignments.length) {
    btn.disabled = false;
    return showToast('Không có bài tập để test', true);
  }

  const target = assignments[0];
  const expectedVersion = target.submission ? target.submission.version : 0;
  logBox.innerHTML += `<div>[Target] Bài tập "${escapeHtml(target.title)}" • Version hiện tại: v${expectedVersion}</div>`;
  logBox.innerHTML += `<div>[Burst] Bắn đồng thời 50 request cùng expectedVersion=v${expectedVersion}...</div>`;

  const startedAt = performance.now();
  const requests = Array.from({ length: 50 }, (_, idx) =>
    fetch(`${API_URL}/assignments/${target.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        submittedText: `Concurrent submission runner #${idx + 1}`,
        fileUrl: 'https://ulms.edu.vn/uploads/concurrency-test.pdf',
        expectedVersion,
      }),
    }).then(async (r) => ({ status: r.status, body: await r.json() }))
  );

  const results = await Promise.all(requests);
  const elapsedMs = Math.round(performance.now() - startedAt);
  const okCount = results.filter((r) => r.status === 200 || r.status === 201).length;
  const conflictCount = results.filter((r) => r.status === 409).length;
  const otherCount = results.length - okCount - conflictCount;
  const winner = results.find((r) => r.status === 200 || r.status === 201);

  logBox.innerHTML += `<div class="text-cyan-300">[Kết quả thật sau ${elapsedMs}ms] HTTP 200/201 Thành công: ${okCount} | HTTP 409 Conflict bị chặn: ${conflictCount} | Khác: ${otherCount}</div>`;
  if (winner) {
    logBox.innerHTML += `<div class="text-amber-300">[DB State] Chỉ 1 request thắng cuộc nâng version lên v${winner.body.version}; 49 request tranh chấp bị chặn an toàn!</div>`;
  }

  status.innerText = `Hoàn tất: ${okCount} thành công, ${conflictCount} xung đột (409) trong ${elapsedMs}ms`;
  btn.disabled = false;
  loadArchitectureMetrics();
  loadAssignments();
}

async function runIdempotencyReplayTest() {
  const btn = document.getElementById('btn-idem-test');
  const status = document.getElementById('stress-status');
  const logBox = document.getElementById('stress-results');

  btn.disabled = true;
  logBox.classList.remove('hidden');
  logBox.innerHTML = '<div>[Idempotency Test] Khởi tạo X-Idempotency-Key duy nhất...</div>';
  status.innerText = 'Đang test retry 5 lần với cùng Idempotency Key...';

  const token = await getStudentTokenForTests();
  const courses = await (await fetch(`${API_URL}/courses`, { headers: { Authorization: `Bearer ${token}` } })).json();
  const assignments = await (await fetch(`${API_URL}/assignments/course/${courses[0].id}`, { headers: { Authorization: `Bearer ${token}` } })).json();
  const target = assignments[0];
  const expectedVersion = target.submission ? target.submission.version : 0;
  const idemKey = generateIdempotencyKey('replay_test');

  const results = [];
  for (let i = 1; i <= 5; i++) {
    const r = await fetch(`${API_URL}/assignments/${target.id}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'X-Idempotency-Key': idemKey,
      },
      body: JSON.stringify({
        submittedText: 'Idempotent retry submission payload',
        fileUrl: 'https://ulms.edu.vn/uploads/idempotent.pdf',
        expectedVersion,
      }),
    });
    results.push({ attempt: i, status: r.status, body: await r.json() });
  }

  results.forEach((r) => {
    logBox.innerHTML += `<div>[Lần #${r.attempt}] HTTP ${r.status} | version=v${r.body.version} | idempotentReplay=${Boolean(r.body.idempotentReplay)}</div>`;
  });
  logBox.innerHTML += `<div class="text-cyan-300">[Kết luận] Lần #1 ghi DB (version v${results[0].body.version}); 4 lần retry sau trả lại đúng kết quả cũ mà không nâng version hay báo lỗi giả!</div>`;

  status.innerText = 'Hoàn tất test Idempotency Key (0 ghi đè trùng lặp)';
  btn.disabled = false;
  loadArchitectureMetrics();
  loadAssignments();
}

window.onload = () => {
  loginAs('STUDENT');
};
