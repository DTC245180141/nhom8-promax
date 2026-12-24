# HƯỚNG DẪN VẬN HÀNH & TỔNG KẾT ĐỒ ÁN U-LMS

**Đề tài:** Hệ thống Quản lý Học tập (LMS) cho Trường Đại học  
**Môn học:** Kiến trúc phần mềm  

---

## 1. Cấu trúc cây thư mục toàn diện của đồ án

```
c:\doan4nguoi\
├── docs\
│   ├── BaoCao_TongHop_20_CauHoi.md          # Báo cáo tổng hợp chuẩn 20 câu hỏi (BTX1 & BTX2)
│   ├── BaoCao_TongHop_20_CauHoi.docx        # Bản Word nộp bài
│   ├── KTKN1_BaoCao_DacTa_NFRs_QAS.md       # Bài KTKN 1: Đặc tả NFRs, QAS, Ràng buộc
│   └── KTKN2_ThietKe_KienTruc_4cong1.md      # Bài KTKN 2: Thiết kế 4+1 Views, ADR, Concurrency Flow
├── backend\
│   ├── src\
│   │   ├── shared\                            # Hạt nhân dùng chung (Event Bus, SQLite Database, Auth Middleware)
│   │   │   ├── events\event-bus.ts            # In-memory Domain Event Bus + telemetry logs
│   │   │   ├── database\database.service.ts   # SQLite database (14 bảng nhóm theo phân hệ + idempotency_keys)
│   │   │   ├── database\seed.ts               # Khởi tạo dữ liệu mẫu tự động
│   │   │   └── middleware\auth.middleware.ts  # Xác thực JWT & phân quyền RBAC
│   │   ├── modules\                           # 7 Bounded Contexts (identity đủ 4 tầng; 6 module còn lại sẵn khung)
│   │   │   ├── identity\                      # Quản lý tài khoản, đăng nhập, đăng ký, phân quyền
│   │   │   ├── course\                        # Lớp học phần, danh mục mở, ghi danh, bài giảng (chặn SV chưa ghi danh)
│   │   │   ├── assignment\                    # Giao bài tập, nộp bài, Idempotency Key & Optimistic Locking
│   │   │   ├── quiz\                          # Đề thi trắc nghiệm, lưu nháp PUT /draft, phục hồi phiên, tự chấm
│   │   │   ├── grading\                       # Bảng điểm cá nhân/lớp (kèm tên bài), chấm thủ công validate 0–10
│   │   │   ├── forum\                         # Diễn đàn trao đổi thảo luận (tạo, bình luận, xóa)
│   │   │   └── notification\                  # Thông báo tự động theo sự kiện & Broadcast
│   │   └── main.ts                            # Khởi động Express, /health, /api/system/metrics, serve Frontend SPA
│   ├── tests\
│   │   └── ulms.test.ts                       # 13 Jest + Supertest integration tests
│   ├── package.json
│   └── tsconfig.json
├── frontend\
│   └── www\
│       ├── index.html                         # Giao diện web SPA (Tailwind CSS + Font Awesome)
│       └── app.js                             # Logic gọi API, Auto-save localStorage, Concurrency/Idempotency Tests
└── README.md
```

---

## 2. Hướng dẫn chạy và nghiệm thu

### 2.1. Khởi chạy Backend
Khởi chạy backend từ PowerShell:
  ```powershell
  Set-Location C:\doan4nguoi\backend
  npm run build
  npm start
  ```
* Endpoint kiểm tra tình trạng: `http://localhost:5000/health`
* Dùng `Ctrl+C` để dừng backend.

### 2.2. Chạy kiểm thử tự động (Automated Tests)
Chạy các kiểm thử tự động cho một số luồng nghiệp vụ cốt lõi:
```powershell
Set-Location C:\doan4nguoi\backend
npm test
```
Các test bao gồm health check, đăng nhập, truy vấn khóa học, tạo/làm/nộp quiz (kể cả gửi hai yêu cầu nộp gần đồng thời) và đồng bộ điểm. Chạy lệnh để xem kết quả hiện tại; đây chưa phải kiểm thử tải 5.000 CCU hay đo coverage.

### 2.3. Trải nghiệm Giao diện Web (Frontend)
Backend tự động phục vụ giao diện web tại `http://localhost:5000` (hoặc mở trực tiếp [index.html](./frontend/www/index.html)):
* **Tài khoản Admin:** `admin@ulms.edu.vn` (Mật khẩu: `123456`)
* **Tài khoản Giảng viên:** `giangvien@ulms.edu.vn` (Mật khẩu: `123456`)
* **Tài khoản Sinh viên:** `sinhvien1@ulms.edu.vn` / `sinhvien2@ulms.edu.vn` (Mật khẩu: `123456`)
* **Tính năng nổi bật:** Chuyển đổi nhanh vai trò SV/GV/Admin, đăng ký/đăng nhập, quản lý lớp & danh mục mở, làm bài thi Quiz tự động lưu nháp & khôi phục, diễn đàn (tạo/bình luận/xóa), bảng điểm kèm tên bài, thông báo tự động & broadcast, và tab **"Kiến trúc & Concurrency"** chạy Race Test 50 request + Idempotency Key live.
