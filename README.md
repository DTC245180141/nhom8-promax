# HƯỚNG DẪN VẬN HÀNH & TỔNG KẾT ĐỒ ÁN U-LMS

**Đề tài:** Hệ thống Quản lý Học tập (LMS) cho Trường Đại học  
**Môn học:** Kiến trúc phần mềm  

---

## 1. Cấu trúc cây thư mục toàn diện của đồ án

```
c:\doan4nguoi\
├── docs\
│   ├── KTKN1_BaoCao_DacTa_NFRs_QAS.md        # Bài KTKN 1: Báo cáo đặc tả NFRs, QAS, Ràng buộc
│   └── KTKN2_ThietKe_KienTruc_4cong1.md       # Bài KTKN 2: Thiết kế 4+1 Views, ADR, Concurrency Flow
├── backend\
│   ├── src\
│   │   ├── shared\                            # Hạt nhân dùng chung (Event Bus, SQLite Database, Auth Middleware)
│   │   │   ├── events\event-bus.ts            # In-memory Domain Event Bus
│   │   │   ├── database\database.service.ts   # Một SQLite database, các bảng nhóm theo phân hệ
│   │   │   ├── database\seed.ts               # Khởi tạo dữ liệu mẫu tự động
│   │   │   └── middleware\auth.middleware.ts  # Xác thực JWT & phân quyền RBAC
│   │   ├── modules\                           # Các phân hệ trong Modular Monolith; cấu trúc lớp chưa đồng nhất
│   │   │   ├── identity\                      # Quản lý tài khoản, đăng nhập, token
│   │   │   ├── course\                        # Lớp học phần, bài giảng, tài liệu
│   │   │   ├── assignment\                    # Giao bài tập, nộp bài, Versioning Concurrency
│   │   │   ├── quiz\                          # Đề thi trắc nghiệm, thi online, tự chấm điểm
│   │   │   ├── grading\                       # Bảng điểm cá nhân, tổng hợp điểm lớp
│   │   │   ├── forum\                         # Diễn đàn trao đổi thảo luận
│   │   │   └── notification\                  # Thông báo tự động theo sự kiện
│   │   └── main.ts                            # Khởi động máy chủ Express
│   ├── tests\
│   │   └── ulms.test.ts                       # Jest tests cho một số luồng cốt lõi
│   ├── package.json
│   └── tsconfig.json
├── frontend\
│   └── www\index.html                         # Giao diện web demo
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
Mở file `frontend\www\index.html` trên trình duyệt khi backend đang chạy:
* Đường dẫn: [index.html](./frontend/www/index.html)
* **Tài khoản Giảng viên:** `giangvien@ulms.edu.vn` (Mật khẩu: `123456`)
* **Tài khoản Sinh viên:** `sinhvien1@ulms.edu.vn` (Mật khẩu: `123456`)
* **Tính năng nổi bật:** Chuyển đổi nhanh vai trò Giảng viên/Sinh viên, làm bài thi Quiz trắc nghiệm chấm điểm tự động, và tab **"Giám sát Kiến trúc & Concurrency"** cho phép bấm test 50 requests đồng thời.
