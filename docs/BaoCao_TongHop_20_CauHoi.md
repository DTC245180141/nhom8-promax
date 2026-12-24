# ĐẠI HỌC THÁI NGUYÊN
## TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN VÀ TRUYỀN THÔNG
### KHOA CÔNG NGHỆ THÔNG TIN

---

# BÁO CÁO KIẾN TRÚC PHẦN MỀM TỔNG HỢP
## CHUẨN 20 CÂU HỎI — BÀI KIỂM TRA THƯỜNG XUYÊN 1 & 2

| Thông tin | Chi tiết |
| :--- | :--- |
| **Tên đề tài** | Hệ thống Quản lý Học tập cho Trường Đại học (**University Learning Management System — U-LMS**) |
| **Mã đề tài** | `78215` |
| **Học phần** | Kiến trúc phần mềm (`KTV332`) |
| **Giảng viên hướng dẫn** | **Nguyễn Thế Vịnh** |
| **Định hướng bài toán** | Tiến hóa kiến trúc theo quy mô (**2.000 → 30.000 sinh viên**) |
| **Năm học** | 2026 |

### Danh sách nhóm thực hiện & Phân công nhiệm vụ

| STT | Họ và tên | Vai trò chính | Nội dung phụ trách |
| :---: | :--- | :--- | :--- |
| 1 | **Nguyễn Xuân Hồng** | Trưởng nhóm / Kiến trúc sư hệ thống | Tổng hợp & chuẩn hóa báo cáo; Phần I (Câu 1–3); Phần II (Câu 3: Quyết định kiến trúc, Câu 4: Logical View & ERD). |
| 2 | **Lã Quý Doanh** | Phân tích yêu cầu & Thiết kế dữ liệu | Phần I (Câu 4–6: NFRs định lượng, biểu đồ lộ trình & ưu tiên); Phần II (Câu 5: Development View, Câu 9: Technology Stack). |
| 3 | **Dương Văn Tuấn** | Thiết kế luồng xử lý & Kiểm thử | Phần I (Câu 7–8: Kịch bản chất lượng QAS); Phần II (Câu 6: Process View & State Diagram, Câu 10: Các sơ đồ tuần tự). |
| 4 | **Nguyễn Vinh Quang** | Hạ tầng triển khai & Tích hợp | Phần I (Câu 9–10: Ràng buộc hệ thống & Tài liệu tham khảo); Phần II (Câu 1–2: Phân tích đánh đổi, Câu 7: Deployment View, Câu 8: Scenario View). |

---

# MỤC LỤC NHANH

- **PHẦN I: BÀI KIỂM TRA THƯỜNG XUYÊN 1 — ĐẶC TẢ YÊU CẦU KIẾN TRÚC (Câu 1 – Câu 10)**
  - Câu 1: Tên hệ thống, bối cảnh, mục tiêu nghiệp vụ, phạm vi & Sơ đồ ngữ cảnh (System Context)
  - Câu 2: Các nhóm người dùng, Stakeholder chính & mối quan tâm (Concerns)
  - Câu 3: Danh sách yêu cầu chức năng cốt lõi (FRs) & Biểu đồ phân rã chức năng
  - Câu 4 & Câu 5: Yêu cầu phi chức năng (NFRs), tiêu chí định lượng & Biểu đồ lộ trình quy mô
  - Câu 6: Phân loại mức độ ưu tiên NFRs & lý giải
  - Câu 7 & Câu 8: Kịch bản chất lượng chi tiết (QAS-01, QAS-02, QAS-03) & Sơ đồ ánh xạ
  - Câu 9: Các ràng buộc hệ thống (System Constraints)
  - Câu 10: Bố cục chuẩn, quy ước thuật ngữ & Tài liệu tham khảo
- **PHẦN II: BÀI KIỂM TRA THƯỜNG XUYÊN 2 — THIẾT KẾ KIẾN TRÚC 4+1 VIEWS (Câu 1 – Câu 10)**
  - Câu 1: Đề xuất 3 phong cách / mẫu kiến trúc ứng viên
  - Câu 2: Phân tích ưu – nhược điểm & đánh đổi (Trade-off Analysis)
  - Câu 3: Quyết định kiến trúc cuối cùng & Lộ trình tiến hóa GĐ1 → GĐ2
  - Câu 4: Logical View (7 Bounded Contexts, Shared Kernel & ERD chuẩn theo CSDL thực tế)
  - Câu 5: Development View (Cấu trúc thư mục & Clean Architecture Dependency Rule)
  - Câu 6: Process View (Luồng đồng bộ, xử lý đồng thời, bất đồng bộ & State Diagram)
  - Câu 7: Physical / Deployment View (Triển khai GĐ1 & GĐ2, dự phòng & giám sát)
  - Câu 8: Scenario View (+1 Scenarios & Use Case ánh xạ)
  - Câu 9: Đề xuất giải pháp công nghệ toàn diện (Technology Stack)
  - Câu 10: Các sơ đồ tuần tự chi tiết (Nộp bài thi xử lý tranh chấp đồng thời & Lưu nháp khôi phục phiên thi)

---

# PHẦN I: BÀI KIỂM TRA THƯỜNG XUYÊN 1 — ĐẶC TẢ YÊU CẦU KIẾN TRÚC

## Câu 1. Tên hệ thống, bối cảnh xây dựng, mục tiêu nghiệp vụ và phạm vi chức năng chính

* **Tên hệ thống:** Hệ thống Quản lý Học tập cho Trường Đại học (**University Learning Management System — U-LMS**).
* **Bối cảnh xây dựng:** Trường đại học cần một nền tảng LMS tập trung để số hóa hoạt động dạy – học – kiểm tra trực tuyến. Thách thức cốt lõi không nằm ở việc xây dựng nhanh chức năng CRUD, mà ở bài toán **tiến hóa kiến trúc theo quy mô**:
  * **Giai đoạn 1 (Thí điểm 1 khoa):** Phục vụ **~2.000 sinh viên**, lưu lượng đỉnh khoảng **500 CCU** (Concurrent Users), ưu tiên chi phí thấp và tốc độ ra mắt trong 1 học kỳ.
  * **Giai đoạn 2 (Mở rộng toàn trường):** Phục vụ **~30.000 sinh viên** (tăng gấp **15 lần**), lưu lượng đỉnh khoảng **5.000 CCU** (tăng gấp **10 lần**), đặc biệt cao điểm trong tuần lễ nộp bài tập và thi trắc nghiệm tập trung.
* **Mục tiêu nghiệp vụ:**
  1. Chuẩn hóa quy trình quản lý lớp học phần, bài giảng, bài tập, kiểm tra, điểm số, diễn đàn và thông báo trên một nền tảng duy nhất.
  2. Đảm bảo độ ổn định và tính toàn vẹn dữ liệu trong các khung giờ cao điểm (không mất bài thi, không ghi đè điểm, không rò rỉ đáp án).
  3. Thiết lập ranh giới phân hệ rõ ràng ngay từ đầu để dễ bảo trì, cho phép nhóm 4 người phát triển song song và có thể tách riêng phân hệ chịu tải cao (`Quiz`) thành dịch vụ độc lập khi mở rộng toàn trường mà không phải xây dựng lại từ đầu.
* **Phạm vi chức năng chính:**
  1. Quản lý tài khoản, xác thực JWT và phân quyền RBAC (`STUDENT`, `LECTURER`, `ADMIN`).
  2. Quản lý lớp học phần, học kỳ và ghi danh sinh viên.
  3. Quản lý bài giảng và tài liệu học tập (văn bản, slide, PDF, liên kết).
  4. Quản lý bài tập và thu bài trực tuyến có kiểm soát phiên bản (`version`).
  5. Quản lý kiểm tra/thi trắc nghiệm trực tuyến (ẩn đáp án, tự lưu nháp, tự chấm điểm).
  6. Diễn đàn thảo luận hỏi đáp theo từng lớp học phần.
  7. Quản lý điểm số và tổng hợp bảng điểm lớp học phần.
  8. Quản lý và phát thông báo tự động theo sự kiện và thông báo điều hành.

### Hình 1.1. Sơ đồ ngữ cảnh hệ thống (System Context Diagram — C4 Level 1)

```mermaid
flowchart LR
    SV["Sinh viên<br/>(2.000 -> 30.000 SV)"]
    GV["Giảng viên<br/>(Soạn bài, ra đề, chấm điểm)"]
    AD["Quản trị viên / IT Ops<br/>(Vận hành, phân quyền, giám sát)"]

    ULMS["Hệ thống U-LMS<br/>(University LMS Core)"]

    SSO["Hệ thống SSO Trường<br/>(OAuth2 / OIDC)"]
    SIS["Cổng thông tin Đào tạo (SIS)<br/>& Quản lý điểm tập trung"]
    SMTP["Dịch vụ Email / Push<br/>(SMTP / Firebase)"]
    OBJ["Object Storage<br/>(MinIO / AWS S3)"]

    SV -->|"Xem bài giảng, nộp bài, thi,<br/>thảo luận, xem điểm (HTTPS)"| ULMS
    GV -->|"Tải tài liệu, giao bài, tạo đề,<br/>chấm điểm, thông báo (HTTPS)"| ULMS
    AD -->|"Quản trị, đồng bộ, giám sát<br/>(HTTPS)"| ULMS

    ULMS <-->|"Xác thực định danh"| SSO
    ULMS <-->|"Đồng bộ lớp/SV & trả điểm"| SIS
    ULMS -->|"Gửi thông báo sự kiện"| SMTP
    ULMS <-->|"Lưu/tải slide, PDF, bài nộp"| OBJ
```

---

## Câu 2. Các nhóm người dùng, Stakeholder chính và mối quan tâm (Concerns)

| STT | Nhóm Stakeholder | Vai trò | Số lượng dự kiến | Mối quan tâm chính đối với hệ thống (Concerns) |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Sinh viên** | Người dùng cuối (End-user) | GĐ1: ~2.000<br/>GĐ2: ~30.000 | Truy cập tài liệu nhanh, không giật lag; giao diện dễ dùng trên cả máy tính và điện thoại; nộp bài và thi ổn định, không mất đáp án khi rớt mạng tạm thời; nhận thông báo và xem điểm chính xác, kịp thời. |
| 2 | **Giảng viên** | Người dùng cuối (End-user) | GĐ1: ~80<br/>GĐ2: ~1.200 | Đăng tải tài liệu, giao bài tập và tạo ngân hàng câu hỏi nhanh chóng; tự động chấm trắc nghiệm, hỗ trợ chấm tự luận; theo dõi tiến độ nộp bài và đảm bảo an toàn dữ liệu điểm số. |
| 3 | **Quản trị viên / IT Ops** | Vận hành & Bảo trì | 3 – 10 người | Dễ triển khai, dễ giám sát (latency, error rate, uptime); sao lưu/khôi phục nhanh; chịu tải tốt vào mùa thi; mở rộng từ 1 khoa lên toàn trường mà không làm gián đoạn dịch vụ. |
| 4 | **Ban Giám hiệu / Phòng Đào tạo** | Chủ đầu tư / Quản lý nghiệp vụ | Toàn trường | Chi phí đầu tư GĐ1 hợp lý, mở rộng theo lộ trình; dữ liệu `Người học – Lớp học phần – Học kỳ` nhất quán; tuân thủ quy chế đào tạo và bảo mật đề thi; tích hợp được với SSO/SIS. |
| 5 | **Nhóm phát triển (Dev Team)** | Xây dựng & Nâng cấp | 4 thành viên | Ranh giới module rõ ràng để làm việc song song ít xung đột merge; kiến trúc dễ kiểm thử hồi quy tự động; tách service (`Quiz`) thuận lợi ở GĐ2. |

---

## Câu 3. Danh sách yêu cầu chức năng cốt lõi (Functional Requirements)

| Mã YC | Phân hệ (Bounded Context) | Mô tả yêu cầu chức năng cốt lõi | Tác nhân chính |
| :---: | :--- | :--- | :--- |
| **FR-01** | Quản lý Tài khoản & Xác thực (`identity`) | Đăng nhập bằng mã SV/GV hoặc email, cấp/xác thực JWT, phân quyền RBAC (`STUDENT`, `LECTURER`, `ADMIN`), quản lý thông tin người dùng theo khoa/đơn vị. | SV, GV, Admin |
| **FR-02** | Quản lý Lớp học & Bài giảng (`course`) | Tạo lớp học phần theo học kỳ, ghi danh sinh viên; giảng viên đăng tải, cập nhật tài liệu học tập (văn bản, slide, liên kết); sinh viên tra cứu và tải tài liệu của lớp đã ghi danh. | GV, SV, Admin |
| **FR-03** | Quản lý Bài tập (`assignment`) | Giảng viên tạo bài tập kèm hạn nộp (`deadline`); sinh viên nộp/cập nhật bài làm trực tuyến; kiểm soát phiên bản (`version`) để tránh ghi đè ngoài ý muốn và phát sự kiện thông báo. | GV, SV |
| **FR-04** | Quản lý Kiểm tra (`quiz`) | Giảng viên tạo đề thi và ngân hàng câu hỏi trong transaction; sinh viên làm bài giới hạn thời gian (ẩn đáp án đúng `correct_option_index`), tự động lưu nháp định kỳ và khôi phục phiên thi khi lỗi mạng/reload trang, tự động chấm điểm khi nộp. | GV, SV |
| **FR-05** | Quản lý Điểm (`grading`) | Tự động ghi nhận điểm trắc nghiệm khi nhận sự kiện `QuizSubmitted`; giảng viên nhập/cập nhật điểm bài tập và nhận xét; tổng hợp bảng điểm lớp học phần và cho phép sinh viên chỉ xem điểm của chính mình. | GV, SV |
| **FR-06** | Diễn đàn thảo luận (`forum`) | Tạo chủ đề thảo luận theo lớp học phần và đăng bình luận giải đáp thắc mắc giữa giảng viên và sinh viên. | GV, SV |
| **FR-07** | Quản lý Thông báo (`notification`) | Tự động sinh thông báo khi có bài tập mới (`AssignmentCreated`), bài nộp hoặc công bố điểm (`QuizSubmitted`); hỗ trợ đánh dấu đã đọc và phát thông báo điều hành từ GV/Admin. | Hệ thống, GV, SV, Admin |

### Hình 1.2. Biểu đồ phân rã chức năng hệ thống U-LMS

```mermaid
flowchart TD
    Root["Hệ thống U-LMS"]
    Root --> M1["FR-01: Identity<br/>Tài khoản & RBAC"]
    Root --> M2["FR-02: Course<br/>Lớp học & Bài giảng"]
    Root --> M3["FR-03: Assignment<br/>Bài tập & Nộp bài"]
    Root --> M4["FR-04: Quiz<br/>Kiểm tra trực tuyến"]
    Root --> M5["FR-05: Grading<br/>Quản lý điểm số"]
    Root --> M6["FR-06: Forum<br/>Diễn đàn thảo luận"]
    Root --> M7["FR-07: Notification<br/>Thông báo"]

    M1 --> M1a["Đăng nhập JWT"]
    M1 --> M1b["Phân quyền RBAC"]
    M2 --> M2a["Lớp học phần & Ghi danh"]
    M2 --> M2b["Bài giảng & Tài liệu"]
    M3 --> M3a["Giao bài & Deadline"]
    M3 --> M3b["Nộp bài (Optimistic Lock)"]
    M4 --> M4a["Tạo đề & Ẩn đáp án"]
    M4 --> M4b["Auto-save Draft & Khôi phục"]
    M4 --> M4c["Nộp bài (Idempotency & Chấm tự động)"]
    M5 --> M5a["Nhận điểm tự động từ Quiz"]
    M5 --> M5b["Chấm bài tập & Bảng điểm"]
    M6 --> M6a["Chủ đề thảo luận & Bình luận"]
    M7 --> M7a["Thông báo tự động theo sự kiện"]
    M7 --> M7b["Thông báo điều hành lớp"]
```

---

## Câu 4 & Câu 5. Yêu cầu phi chức năng (NFRs) kèm tiêu chí định lượng và điều kiện kiểm chứng

| Mã NFR | Thuộc tính chất lượng (ISO/IEC 25010) | Mô tả yêu cầu | Tiêu chí định lượng & Điều kiện kiểm chứng | Cách đo / Công cụ kiểm chứng |
| :---: | :--- | :--- | :--- | :--- |
| **NFR-01** | **Khả năng tiến hóa & Mở rộng (Evolvability & Scalability)** | Đáp ứng quy mô 1 khoa ban đầu và mở rộng lên toàn trường mà không phải viết lại toàn bộ hệ thống. | - **GĐ1:** 2.000 SV, tối đa **500 CCU**.<br/>- **GĐ2:** 30.000 SV, tối đa **5.000 CCU**.<br/>- Thời gian tách phân hệ `Quiz` thành microservice độc lập **< 2 tuần**, **0 dòng code** phải sửa ở các phân hệ còn lại. | Load test `k6` mô phỏng 500 → 5.000 CCU; diễn tập tách module `quiz` theo contract/event. |
| **NFR-02** | **Tính sẵn sàng & Độ tin cậy (Availability & Reliability)** | Hệ thống hoạt động liên tục trong học kỳ; nộp bài và làm bài thi có cơ chế phục hồi khi lỗi tạm thời. | - Uptime **≥ 99,5%/học kỳ** (downtime ngoài kế hoạch **≤ 3,6 giờ/tháng**).<br/>- Tỉ lệ mất mát dữ liệu bài nộp/bài thi: **0%**.<br/>- **RTO < 15 phút** (mục tiêu container restart < 2 phút).<br/>- **RPO = 0** cho bài đã xác nhận nộp. | Giám sát Uptime (`/health` + Prometheus); chaos test dừng đột ngột container `Quiz` và đối chiếu dữ liệu khôi phục. |
| **NFR-03** | **Hiệu năng (Performance)** | Phản hồi nhanh khi xem bài giảng, nộp bài tập và nộp bài thi ở khung giờ cao điểm. | - **P95** thời gian xem tài liệu/bài giảng **< 2 giây** tại 5.000 CCU.<br/>- Thời gian xác nhận nộp bài tập/bài thi **< 3 giây**.<br/>- Tỉ lệ lỗi máy chủ (HTTP 5xx) **< 0,1%**. | Báo cáo latency p50/p95/p99 và error rate từ `k6` & Grafana. |
| **NFR-04** | **Khả năng bảo trì (Maintainability)** | Các phân hệ có ranh giới rõ ràng; thay đổi nghiệp vụ 1 module không làm hỏng module khác. | - Thay đổi logic nội bộ 1 phân hệ tác động **0%** (0 dòng sửa) lên phân hệ khác.<br/>- Độ bao phủ kiểm thử tự động (Test Coverage) luồng chính **≥ 80%**. | Jest + Supertest regression suite trong CI/CD; review phụ thuộc giữa các thư mục `modules/*`. |
| **NFR-05** | **Bảo mật (Security)** | Bảo vệ dữ liệu đề thi, đáp án, điểm số và thông tin cá nhân (PII) của người học/giảng viên. | - **100%** kết nối production mã hóa **HTTPS/TLS 1.3**.<br/>- Mật khẩu băm bằng `bcrypt`.<br/>- Kiểm thử phân quyền RBAC đạt **100%** (SV không xem điểm người khác, không thấy `correct_option_index` khi chưa nộp bài). | Bộ kiểm thử bảo mật tự động (API auth/RBAC tests) & rà soát OWASP Top 10. |
| **NFR-06** | **Khả năng sử dụng (Usability)** | Giao diện trực quan, tương thích trình duyệt máy tính và thiết bị di động (Responsive). | - Sinh viên mới tự tìm bài giảng và nộp bài tập đầu tiên thành công trong **< 5 phút** không cần tài liệu hướng dẫn. | User testing mẫu với nhóm 5–10 sinh viên mới. |

### Hình 1.3. Biểu đồ lộ trình tăng trưởng quy mô (Scale Roadmap: GĐ1 → GĐ2)

```mermaid
xychart-beta
    title "Lo trinh mo rong quy mo U-LMS (Sinh vien & CCU)"
    x-axis ["GD1 - Khoi dau (1 Khoa)", "GD1.5 - Mo rong 3 Khoa", "GD2 - Toan truong"]
    y-axis "So luong nguoi dung" 0 --> 32000
    bar [2000, 10000, 30000]
    line [500, 2000, 5000]
```

> *Chú thích biểu đồ:* Cột thể hiện **Tổng số sinh viên** (`2.000` → `10.000` → `30.000`), đường thể hiện **Lưu lượng đồng thời tối đa — CCU** (`500` → `2.000` → `5.000`).

---

## Câu 6. Phân loại mức độ ưu tiên NFRs và giải thích lý do

| Mức độ ưu tiên | Mã NFR | Lý do ưu tiên dựa trên mục tiêu hệ thống |
| :---: | :--- | :--- |
| **Cao (High)** | **NFR-01** (Tiến hóa & Mở rộng)<br/>**NFR-02** (Sẵn sàng & Tin cậy)<br/>**NFR-04** (Bảo trì)<br/>**NFR-05** (Bảo mật) | Đây là các **động lực kiến trúc (Architectural Drivers)** sống còn của đề tài: (1) Đảm bảo mở rộng 15× từ 2.000 lên 30.000 SV không phải viết lại; (2) Uptime ≥ 99,5% và tuyệt đối không mất bài thi; (3) Cô lập ranh giới để phát triển độc lập; (4) Bảo vệ đề thi, đáp án và điểm số. |
| **Trung bình (Medium)** | **NFR-03** (Hiệu năng) | Ảnh hưởng trực tiếp đến trải nghiệm vào giờ cao điểm (nộp bài/thi). Các ngưỡng P95 < 2s và nộp bài < 3s định hướng thiết kế caching (Redis), Read Replica và kiểm soát đồng thời mà không cần đầu tư dư thừa từ ngày đầu. |
| **Thấp (Low)** | **NFR-06** (Khả năng sử dụng) | Quan trọng đối với người dùng cuối nhưng luồng thao tác LMS đã chuẩn hóa, có thể tinh chỉnh UI/UX liên tục qua các bản phát hành mà không tác động đến kiến trúc lõi. |

---

## Câu 7 & Câu 8. Kịch bản chất lượng (Quality Attribute Scenarios — QAS)

Mỗi kịch bản được đặc tả đầy đủ **6 thành phần chuẩn SEI/ATAM**: *Nguồn kích thích, Kích thích, Môi trường, Thành phần bị tác động, Phản hồi, Thước đo phản hồi*.

### QAS-01: Kịch bản Hiệu năng & Chống tranh chấp đồng thời (Gắn với NFR-03)

| Thành phần | Mô tả chi tiết |
| :--- | :--- |
| **Nguồn kích thích (Source)** | **5.000 sinh viên** toàn trường (người dùng đồng thời). |
| **Kích thích (Stimulus)** | Đồng loạt gửi yêu cầu xem bài giảng và nhấn nút nộp bài tập/bài thi trắc nghiệm trong **5 phút cuối** trước hạn chót (`deadline`), bao gồm cả request gửi lặp do sinh viên bấm nhiều lần hoặc mạng chập chờn. |
| **Môi trường (Environment)** | Hệ thống vận hành ở **Giai đoạn 2** (quy mô 30.000 SV) trong tuần lễ cao điểm thi giữa kỳ/cuối kỳ. |
| **Thành phần bị tác động (Artifact)** | `Course` module, `Assignment`/`Quiz` module, `idempotency_keys` (Redis/DB), `quiz_attempts`/`submissions` (`version`), Load Balancer. |
| **Phản hồi (Response)** | Hệ thống phân bổ tải qua Load Balancer; phục vụ tài liệu từ Redis/CDN; với request nộp bài, kiểm tra `X-Idempotency-Key` để trả ngay kết quả cũ nếu gửi lặp, thực thi cập nhật nguyên tử bằng Optimistic Locking (`WHERE id = ? AND version = ?`) để chống ghi đè, sau đó phát sự kiện `QuizSubmitted` bất đồng bộ cho `Grading` và `Notification`. |
| **Thước đo phản hồi (Response Measure)** | **95%** yêu cầu xem tài liệu phản hồi trong **< 2 giây**; **100%** yêu cầu nộp bài nhận xác nhận trong **< 3 giây**; tỉ lệ lỗi HTTP 5xx **< 0,1%**; **0%** bài thi bị chấm trùng lặp. |

### QAS-02: Kịch bản Tính sẵn sàng & Phục hồi phiên thi (Gắn với NFR-02)

| Thành phần | Mô tả chi tiết |
| :--- | :--- |
| **Nguồn kích thích (Source)** | Lỗi tiến trình phần mềm nội bộ (crash container) hoặc mất kết nối mạng tạm thời phía sinh viên. |
| **Kích thích (Stimulus)** | Một container dịch vụ `Quiz` bị dừng đột ngột khi **1.000 sinh viên** đang làm bài thi trực tuyến, hoặc trình duyệt sinh viên bị tải lại/mất mạng trong 30 giây. |
| **Môi trường (Environment)** | Trong khung giờ thi chính thức có giám sát của học kỳ. |
| **Thành phần bị tác động (Artifact)** | Phân hệ `Quiz` (`GET /take`, `PUT /draft`), bộ đệm nháp phía client (`localStorage`) + Redis/DB Draft Cache, Health Check & Load Balancer. |
| **Phản hồi (Response)** | Client tự động lưu đáp án tạm tại `localStorage` và đồng bộ định kỳ qua `PUT /api/quizzes/:id/draft`. Khi container lỗi, Health Check phát hiện và Load Balancer chuyển hướng sang instance khỏe mạnh; đồng thời khởi động lại container lỗi. Khi sinh viên mở lại bài thi (`GET /api/quizzes/:id/take`), server trả về `savedAnswers` và `remainingSeconds` chính xác theo `started_at`. |
| **Thước đo phản hồi (Response Measure)** | Phát hiện và khôi phục dịch vụ **< 2 phút** (đạt ngưỡng RTO < 15 phút); **0%** đáp án đã lưu bị mất; Uptime toàn học kỳ duy trì **≥ 99,5%**. |

### QAS-03: Kịch bản Khả năng tiến hóa & Tách dịch vụ (Gắn với NFR-01 & NFR-04)

| Thành phần | Mô tả chi tiết |
| :--- | :--- |
| **Nguồn kích thích (Source)** | Ban Giám hiệu và Phòng Đào tạo nhà trường. |
| **Kích thích (Stimulus)** | Quyết định mở rộng U-LMS từ **1 khoa (2.000 SV)** ra **toàn trường (30.000 SV)** và yêu cầu tách riêng phân hệ `Quiz` thành microservice độc lập để auto-scale riêng trong mùa thi. |
| **Môi trường (Environment)** | Giai đoạn chuyển tiếp giữa hai học kỳ, các phân hệ khác (`Course`, `Grading`, `Forum`, `Notification`) vẫn đang phục vụ tra cứu điểm và thông báo. |
| **Thành phần bị tác động (Artifact)** | Ranh giới module `backend/src/modules/quiz/`, Event Bus (`QuizSubmitted`), Nginx/API Gateway routing và PostgreSQL schema `quiz`. |
| **Phản hồi (Response)** | Đội phát triển đóng gói module `quiz` thành container độc lập sử dụng schema riêng, thay thế `InMemoryEventBus` bằng adapter RabbitMQ/Redis Streams + Transactional Outbox và cập nhật rule định tuyến `/api/quizzes/*` tại Nginx/API Gateway sang cụm `Quiz Service`. |
| **Thước đo phản hồi (Response Measure)** | Thời gian tách và đưa vào vận hành **< 2 tuần**; **0 dòng mã nguồn** bị sửa đổi trong logic của `Course`, `Grading`, `Forum`, `Notification`; thời gian gián đoạn chuyển đổi **< 30 phút**. |

### Hình 1.4. Sơ đồ ánh xạ yêu cầu NFR → Kịch bản chất lượng QAS → Chiến thuật kiến trúc

```mermaid
flowchart LR
    NFR3["NFR-03: Hiệu năng<br/>(P95 < 2s, Nộp < 3s)"] --> Q1["QAS-01: 5.000 SV<br/>nộp bài phút chót"]
    NFR2["NFR-02: Sẵn sàng<br/>(Uptime >= 99,5%)"] --> Q2["QAS-02: Crash container<br/>khi 1.000 SV đang thi"]
    NFR1["NFR-01 & NFR-04:<br/>Tiến hóa & Bảo trì"] --> Q3["QAS-03: Tách Quiz<br/>lên toàn trường"]

    Q1 --> T1["Chiến thuật: Redis Cache,<br/>Idempotency Key,<br/>Optimistic Locking (version)"]
    Q2 --> T2["Chiến thuật: Auto-save Draft,<br/>Health Check & Failover,<br/>localStorage Recovery"]
    Q3 --> T3["Chiến thuật: Modular Monolith,<br/>Clean Architecture,<br/>Event Bus + Outbox"]
```

---

## Câu 9. Các ràng buộc hệ thống (System Constraints)

| Nhóm ràng buộc | Nội dung ràng buộc cụ thể | Tác động đến quyết định kiến trúc |
| :--- | :--- | :--- |
| **Ràng buộc tiến hóa & nền tảng** | Bắt buộc triển khai theo 2 giai đoạn rõ rệt (1 Khoa → Toàn trường); chạy tốt trên hạ tầng Docker/máy chủ phổ thông. | Loại bỏ Microservices ngay từ ngày đầu; ưu tiên Modular Monolith có ranh giới sẵn sàng tách. |
| **Ràng buộc công nghệ** | Sử dụng hệ sinh thái **TypeScript / Node.js / Express** ở Backend; **HTML5 / React / Tailwind CSS** ở Frontend; **SQLite** (prototype) và **PostgreSQL** (production). | Tận dụng kỹ năng sẵn có của nhóm 4 người, giảm thời gian học công nghệ mới. |
| **Ràng buộc dữ liệu** | Dữ liệu giữa bài giảng, bài tập, kiểm tra, điểm và diễn đàn liên kết chặt chẽ qua `Người học (users)`, `Lớp học phần (courses)` và `Học kỳ (semester)`. | GĐ1 dùng chung 1 CSDL quan hệ (ACID) nhưng chia logic schema rõ theo từng module. |
| **Ràng buộc tích hợp** | Cần kết nối được với Cổng định danh SSO, Hệ thống quản lý đào tạo (SIS) và Cổng quản lý điểm. | Áp dụng Clean Architecture (Ports & Adapters) để dễ cắm adapter SSO/SIS sau này. |
| **Ràng buộc ngân sách, thời gian & nhân lực** | Ngân sách thí điểm hạn chế; **4 sinh viên** hoàn thành bản thử nghiệm trong **1 học kỳ**. | Tối giản vận hành (1 deployable unit ở GĐ1), tránh chi phí K8s/Service Mesh sớm. |
| **Ràng buộc bảo mật & pháp lý** | Tuân thủ quy định bảo vệ dữ liệu cá nhân (PII), bảo mật đề thi và lưu trữ kết quả học tập theo quy chế đào tạo đại học. | Mã hóa TLS 1.3, RBAC nghiêm ngặt, ẩn đáp án đúng khi thi, lưu vết điểm và bài nộp. |

---

## Câu 10. Bố cục chuẩn, thuật ngữ thống nhất & Tài liệu tham khảo

Báo cáo tuân thủ chuẩn cấu trúc **20 câu hỏi** (10 câu BKT Thường xuyên 1 + 10 câu BKT Thường xuyên 2), thống nhất thuật ngữ tiếng Anh chuyên ngành kiến trúc (*Bounded Context, Optimistic Locking, Idempotency Key, Evolutionary Modular Monolith, Transactional Outbox, Clean Architecture*), trình bày đầy đủ bảng biểu và **14 biểu đồ chuẩn Mermaid** đồng bộ với mã nguồn thực tế trong kho lưu trữ `c:\doan4nguoi`. Danh mục tài liệu tham khảo chính được liệt kê ở cuối báo cáo.

---

# PHẦN II: BÀI KIỂM TRA THƯỜNG XUYÊN 2 — THIẾT KẾ KIẾN TRÚC 4+1 VIEWS

## Câu 1. Đề xuất các phong cách / mẫu kiến trúc phù hợp

Trước yêu cầu tiến hóa từ **2.000 SV (500 CCU)** lên **30.000 SV (5.000 CCU)** với đội ngũ 4 người, nhóm đề xuất **3 phương án kiến trúc ứng viên**:

1. **Phương án 1 — Layered Monolith cổ điển (N-Tier Monolith):** Tổ chức toàn hệ thống theo các tầng ngang (*Presentation → Business Logic → Data Access → Shared Database*), các nghiệp vụ truy cập tự do vào chung tất cả bảng dữ liệu.
2. **Phương án 2 — Microservices ngay từ ngày đầu (Microservices from Day 1):** Tách ngay 7 phân hệ thành 7 dịch vụ độc lập kèm 7 CSDL riêng (*Database-per-Service*), API Gateway, Message Broker (RabbitMQ/Kafka) và cơ chế giao dịch phân tán (Saga).
3. **Phương án 3 (Đề xuất) — Evolutionary Modular Monolith kết hợp Event-Driven nội bộ:** Đóng gói GĐ1 thành **1 đơn vị triển khai duy nhất**, nhưng bên trong cô lập chặt chẽ thành **7 Bounded Contexts** theo **Clean Architecture (Ports & Adapters)** và giao tiếp liên phân hệ qua **Event Bus**. GĐ2 dễ dàng trích xuất cụm chịu tải cao (`Quiz`) thành Microservice độc lập.

### Hình 2.1. So sánh trực quan 3 phong cách kiến trúc ứng viên

```mermaid
flowchart LR
    subgraph P1 ["PA1: Layered Monolith"]
        direction TB
        P1_UI["Presentation"] --> P1_BL["Business Logic (Đan xen)"]
        P1_BL --> P1_DB[("1 Shared DB (Truy cập chéo)")]
    end

    subgraph P2 ["PA2: Microservices (Day 1)"]
        direction TB
        P2_GW["API Gateway"] --> P2_S1["Identity Svc"] & P2_S2["Course Svc"] & P2_S3["Quiz Svc"] & P2_S4["+4 Svc khác"]
        P2_S1 & P2_S2 & P2_S3 & P2_S4 <--> P2_MQ["Kafka / RabbitMQ + Saga"]
        P2_S1 --> P2_D1[("DB1")]
        P2_S2 --> P2_D2[("DB2")]
        P2_S3 --> P2_D3[("DB3")]
    end

    subgraph P3 ["PA3 (Đề xuất): Modular Monolith + Event-Driven"]
        direction TB
        P3_GW["API Router & RBAC"] --> P3_M1["7 Bounded Contexts<br/>(Clean Architecture)"]
        P3_M1 <--> P3_EB["Event Bus (In-Memory -> Outbox/MQ)"]
        P3_M1 --> P3_DB[("Logical Schemas tách biệt<br/>(Sẵn sàng tách Quiz GĐ2)")]
    end
```

---

## Câu 2. Phân tích ưu điểm và nhược điểm của từng phương án

| Khía cạnh đánh giá | Phương án 1: Layered Monolith | Phương án 2: Microservices (Day 1) | Phương án 3 (Đề xuất): Evolutionary Modular Monolith + Event-Driven |
| :--- | :--- | :--- | :--- |
| **Hiệu năng** | **Tốt ở quy mô nhỏ** (in-process), nhưng nghẽn cổ chai toàn hệ thống khi 5.000 SV thi cùng lúc. | Có độ trễ mạng & serialization ở các cuộc gọi chéo; scale ngang tốt ở quy mô rất lớn. | **Rất cao ở GĐ1** (in-process); **Đáp ứng tốt GĐ2** nhờ tách và auto-scale riêng cụm `Quiz`. |
| **Chi phí** | **Rất thấp:** 1 server, 1 DB, ít nhân lực vận hành. | **Rất cao:** ≥ 7 container, Gateway, Broker, Distributed Tracing, đội DevOps chuyên trách. | **Tối ưu theo giai đoạn:** GĐ1 chi phí như Monolith; GĐ2 chỉ đầu tư thêm cho cụm `Quiz`. |
| **Khả năng mở rộng** | **Kém:** Chỉ scale cả khối (coarse-grained), lãng phí tài nguyên. | **Cao về lý thuyết**, nhưng dư thừa nghiêm trọng ở GĐ1 (2.000 SV). | **Tối ưu nhất:** Đạt NFR-01 & QAS-03 (mở rộng mượt 2.000 → 30.000 SV, tách `Quiz` < 2 tuần). |
| **Độ phức tạp** | **Thấp lúc đầu**, tăng mạnh về sau (*Big Ball of Mud*). | **Rất cao ngay từ đầu:** Saga, eventual consistency, partial failure, CI/CD phức tạp. | **Trung bình, kiểm soát tốt:** Không có lỗi mạng phân tán ở GĐ1; giữ kỷ luật ranh giới module. |
| **Khả năng bảo trì** | **Thấp dài hạn:** Sửa 1 chức năng dễ gây lỗi dây chuyền. | Tốt trong từng service nhỏ, nhưng test tích hợp end-to-end rất tốn công. | **Cao (đạt NFR-04):** Ranh giới module cô lập lỗi; test tích hợp nhanh trên 1 tiến trình ở GĐ1. |

---

## Câu 3. Lựa chọn phương án kiến trúc cuối cùng và giải thích lý do

* **Quyết định cuối cùng:** Chọn **Phương án 3 — Evolutionary Modular Monolith kết hợp Event-Driven nội bộ (Clean Architecture)**.
* **Căn cứ lựa chọn:**
  1. **Đáp ứng FR-01 → FR-07:** Ánh xạ 1-1 thành 7 Bounded Contexts rõ ràng, giúp 4 sinh viên chia module phát triển song song.
  2. **Đáp ứng NFR-01 & QAS-03 (Tiến hóa):** Khởi đầu gọn nhẹ cho 2.000 SV (500 CCU) nhưng nhờ giao tiếp qua Event Bus và tách schema, khi lên 30.000 SV (5.000 CCU) có thể tách `Quiz` thành microservice độc lập trong **< 2 tuần**.
  3. **Đáp ứng NFR-02 & NFR-03 (Sẵn sàng & Hiệu năng):** Tận dụng giao dịch ACID + Optimistic Locking (`version`) + Idempotency Key (`idempotency_keys`) + tự lưu nháp (`PUT /draft`).
  4. **Đáp ứng NFR-04 (Bảo trì):** Cô lập logic nghiệp vụ trong `domain/` và `application/`, dễ viết kiểm thử hồi quy đạt **≥ 80% coverage**.
  5. **Đáp ứng các ràng buộc:** Hoàn thành thí điểm đúng tiến độ 1 học kỳ, chi phí hợp lý và giữ chặt tính toàn vẹn của `users – courses – semester`.

### Hình 2.2. Lộ trình tiến hóa kiến trúc 2 giai đoạn (GĐ1 → GĐ2)

```mermaid
flowchart LR
    subgraph GD1 ["Giai đoạn 1: 1 Khoa (2.000 SV / 500 CCU)"]
        direction TB
        G1_NG["Nginx Reverse Proxy"] --> G1_APP["U-LMS Modular Monolith<br/>(7 Modules + InMemoryEventBus)"]
        G1_APP --> G1_DB[("PostgreSQL Primary<br/>(Logical Schemas)")]
    end

    GD1 -->|"Tách module quiz<br/>(< 2 tuần, 0 dòng sửa core)"| GD2

    subgraph GD2 ["Giai đoạn 2: Toàn trường (30.000 SV / 5.000 CCU)"]
        direction TB
        G2_LB["LB / Nginx Ingress"] --> G2_CORE["Core U-LMS (6 Modules)<br/>(2-3 Pods)"]
        G2_LB --> G2_QUIZ["Quiz Microservice<br/>(Auto-scale HPA)"]
        G2_CORE <--> G2_MQ["RabbitMQ + Outbox"]
        G2_QUIZ <--> G2_MQ
        G2_CORE --> G2_DB[("PG Primary + Read Replica")]
        G2_QUIZ --> G2_R[("Redis Cluster + PG Quiz Schema")]
    end
```

---

## Câu 4. Logical View (Khung nhìn logic)

Logical View phân rã U-LMS thành **7 Bounded Contexts nghiệp vụ**, **1 Shared Kernel** và bảng dữ liệu tương ứng **chính xác với `backend/src/shared/database/database.service.ts`**:

| Thành phần | Trách nhiệm nghiệp vụ chính | Bảng dữ liệu sở hữu | Sự kiện / Giao tiếp liên module |
| :--- | :--- | :--- | :--- |
| **1. `identity`** | Xác thực JWT, đăng nhập, phân quyền RBAC (`STUDENT`, `LECTURER`, `ADMIN`). | `users` | Cung cấp guard `authMiddleware`, `requireRole` qua Shared Kernel. |
| **2. `course`** | Quản lý lớp học phần theo học kỳ, ghi danh sinh viên, quản lý bài giảng/tài liệu. | `courses`, `enrollments`, `lectures` | Cung cấp khóa ngoại ngữ cảnh `course_id`, `student_id`. |
| **3. `assignment`** | Giao bài tập, nộp/cập nhật bài làm có kiểm soát phiên bản (`version`). | `assignments`, `submissions` | Phát `AssignmentCreated`, `AssignmentSubmitted`. |
| **4. `quiz`** | Quản lý đề thi, câu hỏi, phiên thi (ẩn đáp án), tự lưu nháp, chống trùng lặp, chấm tự động. | `quizzes`, `questions`, `quiz_attempts` | Phát `QuizSubmitted` (sẵn sàng tách microservice ở GĐ2). |
| **5. `grading`** | Tự động ghi điểm từ Quiz, giảng viên chấm điểm Assignment, tổng hợp bảng điểm. | `grades` | Lắng nghe `QuizSubmitted` từ Event Bus. |
| **6. `forum`** | Chủ đề thảo luận và bình luận hỏi đáp theo lớp học phần. | `forum_posts`, `forum_comments` | Tham chiếu `course_id`, `author_id`. |
| **7. `notification`** | Thông báo tự động theo sự kiện và thông báo điều hành, đánh dấu đã đọc. | `notifications` | Lắng nghe `AssignmentCreated`, `QuizSubmitted`. |
| **Shared Kernel** | Hạ tầng lõi: `DatabaseService`, `InMemoryEventBus`, `authMiddleware`, `idempotency_keys`. | `idempotency_keys` | Giao tiếp qua interface chuẩn, không chứa logic nghiệp vụ riêng. |

### Hình 2.3. Sơ đồ Logical View tổng thể (7 Bounded Contexts & Event Bus)

```mermaid
graph TD
    Client["Web / Mobile Client"] --> GW["API Router / Auth & RBAC Middleware"]

    subgraph ULMS ["U-LMS Modular Monolith Core"]
        GW --> Identity["1. Identity"]
        GW --> Course["2. Course & Lecture"]
        GW --> Assign["3. Assignment"]
        GW --> Quiz["4. Quiz & Exam"]
        GW --> Grade["5. Grading"]
        GW --> Forum["6. Forum"]
        GW --> Notif["7. Notification"]

        Quiz -.->|"Publish: QuizSubmitted"| Bus["Event Bus<br/>(InMemoryEventBus / RabbitMQ)"]
        Assign -.->|"Publish: AssignmentCreated / Submitted"| Bus
        Bus -.->|"Subscribe: Auto-record grade"| Grade
        Bus -.->|"Subscribe: Create alert"| Notif
    end

    subgraph Schemas ["Logical Data Schemas (14 Bảng)"]
        Identity --> S1[("users")]
        Course --> S2[("courses, enrollments, lectures")]
        Assign --> S3[("assignments, submissions")]
        Quiz --> S4[("quizzes, questions, quiz_attempts")]
        Grade --> S5[("grades")]
        Forum --> S6[("forum_posts, forum_comments")]
        Notif --> S7[("notifications")]
        Quiz --> S8[("idempotency_keys")]
    end
```

### Hình 2.4. Sơ đồ thực thể quan hệ (ERD) chuẩn theo CSDL thực tế

```mermaid
erDiagram
    USERS ||--o{ COURSES : "lecturer_id"
    USERS ||--o{ ENROLLMENTS : "student_id"
    USERS ||--o{ SUBMISSIONS : "student_id"
    USERS ||--o{ QUIZ_ATTEMPTS : "student_id"
    USERS ||--o{ GRADES : "student_id"
    USERS ||--o{ FORUM_POSTS : "author_id"
    USERS ||--o{ FORUM_COMMENTS : "author_id"
    USERS ||--o{ NOTIFICATIONS : "user_id"

    COURSES ||--o{ ENROLLMENTS : "course_id"
    COURSES ||--o{ LECTURES : "course_id"
    COURSES ||--o{ ASSIGNMENTS : "course_id"
    COURSES ||--o{ QUIZZES : "course_id"
    COURSES ||--o{ GRADES : "course_id"
    COURSES ||--o{ FORUM_POSTS : "course_id"

    ASSIGNMENTS ||--o{ SUBMISSIONS : "assignment_id"
    QUIZZES ||--o{ QUESTIONS : "quiz_id"
    QUIZZES ||--o{ QUIZ_ATTEMPTS : "quiz_id"
    FORUM_POSTS ||--o{ FORUM_COMMENTS : "post_id"

    USERS {
        TEXT id PK
        TEXT code UK
        TEXT name
        TEXT email UK
        TEXT password_hash
        TEXT role
        TEXT department
        TEXT created_at
    }
    COURSES {
        TEXT id PK
        TEXT code
        TEXT title
        TEXT lecturer_id FK
        TEXT semester
        TEXT created_at
    }
    ENROLLMENTS {
        TEXT id PK
        TEXT course_id FK
        TEXT student_id FK
        TEXT enrolled_at
    }
    LECTURES {
        TEXT id PK
        TEXT course_id FK
        TEXT title
        TEXT content
        TEXT file_url
        TEXT created_at
    }
    ASSIGNMENTS {
        TEXT id PK
        TEXT course_id FK
        TEXT title
        TEXT description
        TEXT deadline
        TEXT created_at
    }
    SUBMISSIONS {
        TEXT id PK
        TEXT assignment_id FK
        TEXT student_id FK
        TEXT file_url
        TEXT submitted_text
        TEXT submitted_at
        TEXT status
        INTEGER version
    }
    QUIZZES {
        TEXT id PK
        TEXT course_id FK
        TEXT title
        INTEGER duration_minutes
        INTEGER is_published
        TEXT created_at
    }
    QUESTIONS {
        TEXT id PK
        TEXT quiz_id FK
        TEXT content
        TEXT options_json
        INTEGER correct_option_index
    }
    QUIZ_ATTEMPTS {
        TEXT id PK
        TEXT quiz_id FK
        TEXT student_id FK
        TEXT answers_json
        REAL score
        TEXT started_at
        TEXT submitted_at
        TEXT status
        INTEGER version
    }
    GRADES {
        TEXT id PK
        TEXT course_id FK
        TEXT student_id FK
        TEXT item_type
        TEXT item_id
        REAL score
        TEXT feedback
        TEXT graded_at
    }
    FORUM_POSTS {
        TEXT id PK
        TEXT course_id FK
        TEXT author_id FK
        TEXT title
        TEXT content
        TEXT created_at
    }
    FORUM_COMMENTS {
        TEXT id PK
        TEXT post_id FK
        TEXT author_id FK
        TEXT content
        TEXT created_at
    }
    NOTIFICATIONS {
        TEXT id PK
        TEXT user_id FK
        TEXT title
        TEXT message
        INTEGER is_read
        TEXT created_at
    }
    IDEMPOTENCY_KEYS {
        TEXT key PK
        TEXT endpoint PK
        TEXT user_id PK
        INTEGER response_status
        TEXT response_body
        TEXT created_at
    }
```

---

## Câu 5. Development View (Khung nhìn phát triển)

Mã nguồn được tổ chức theo **Modular Monolith + Clean Architecture (4 tầng bên trong mỗi module)**. Quy tắc phụ thuộc nghiêm ngặt: **mọi mũi tên phụ thuộc đều hướng vào trong (`domain/`)**.

> *Đối chiếu thực tế Prototype:* Module `identity/` đã hoàn thiện đầy đủ 4 tệp ở 4 tầng (`identity.controller.ts`, `identity.service.ts`, `user.entity.ts`, `identity.repository.ts`); 6 module còn lại (`course`, `assignment`, `quiz`, `grading`, `forum`, `notification`) đã tạo sẵn cấu trúc 4 thư mục tầng và hiện thực đầy đủ controller nghiệp vụ để chuẩn hóa dần khi lên production.

### Hình 2.5. Sơ đồ Clean Architecture 4 tầng & Quy tắc phụ thuộc (Dependency Rule)

```mermaid
flowchart TD
    subgraph Module ["Mỗi Bounded Context (VD: modules/identity/)"]
        API["api/<br/>Express Controller, Validation,<br/>authMiddleware, requireRole"]
        APP["application/<br/>Use Cases / Services, DTOs,<br/>Transaction & Event Publish"]
        DOM["domain/<br/>Entities, Value Objects,<br/>Domain Events, Repository Interfaces"]
        INF["infrastructure/<br/>SQLite / PostgreSQL Repository,<br/>Redis Adapter, External Clients"]

        API -->|"Gọi"| APP
        APP -->|"Điều phối"| DOM
        INF -.->|"Implement Interface"| DOM
        INF -->|"Hỗ trợ"| APP
    end
```

```text
c:\doan4nguoi\
├── docs\
│   ├── KTKN1_BaoCao_DacTa_NFRs_QAS.md
│   ├── KTKN2_ThietKe_KienTruc_4cong1.md
│   └── BaoCao_TongHop_20_CauHoi.md
├── backend\
│   ├── src\
│   │   ├── main.ts                                    # Composition Root (Express, mount 7 routers, /health)
│   │   ├── shared\
│   │   │   ├── database\database.service.ts           # SQLite init 14 bảng & seed.ts
│   │   │   ├── events\event-bus.ts                    # InMemoryEventBus (Singleton)
│   │   │   ├── kernel\                                # Shared types / interfaces
│   │   │   └── middleware\auth.middleware.ts          # JWT AuthN & requireRole (RBAC)
│   │   └── modules\
│   │       ├── identity\                              # Đầy đủ 4 tầng (api, application, domain, infrastructure)
│   │       ├── course\                                # api/course.controller.ts + khung 4 tầng
│   │       ├── assignment\                            # api/assignment.controller.ts + khung 4 tầng
│   │       ├── quiz\                                  # api/quiz.controller.ts + khung 4 tầng
│   │       ├── grading\                               # api/grading.controller.ts + khung 4 tầng
│   │       ├── forum\                                 # api/forum.controller.ts + khung 4 tầng
│   │       └── notification\                          # api/notification.controller.ts + khung 4 tầng
│   └── tests\ulms.test.ts                             # Jest + Supertest integration tests
└── frontend\www\
    ├── index.html                                     # SPA Web Client (Tailwind CSS)
    └── app.js                                         # Logic gọi API & Auto-save localStorage
```

---

## Câu 6. Process View (Khung nhìn tiến trình & Xử lý đồng thời)

1. **Luồng xử lý Request đồng bộ (Stateless Pipeline):** `CORS` → `JSON Parser` → `authMiddleware` (giải mã JWT stateless) → `requireRole` (RBAC) → `Idempotency Check` (`X-Idempotency-Key`) → `Module Use Case`.
2. **Kiểm soát tranh chấp đồng thời (Concurrency Control):**
   * **Idempotency Key (`idempotency_keys` / Redis):** Đã cài đặt trong `quiz.controller.ts` với khóa `(key, endpoint, user_id)`. Khi client gửi lặp do rớt mạng, server trả lại đúng response cũ kèm `idempotentReplay: true`.
   * **Optimistic Locking (`version`):** Bảng `quiz_attempts` và `submissions` sử dụng cột `version INTEGER DEFAULT 1`. Khi cập nhật, thực thi nguyên tử `WHERE id = ? AND version = ?` và tăng `version = version + 1`. Nếu 2 luồng đụng độ, luồng đến sau nhận `changes === 0` và trả **HTTP 409 Conflict**.
3. **Xử lý bất đồng bộ (Asynchronous Event-Driven):** GĐ1 dùng `InMemoryEventBus` (`QuizSubmitted`, `AssignmentCreated`, `AssignmentSubmitted`); GĐ2 nâng cấp lên **Transactional Outbox + RabbitMQ / Redis Streams**.
4. **Tiến trình nền (Background Workers — Mục tiêu GĐ2):** `Quiz Auto-Submit Worker`, `Notification Dispatcher Worker`, `SIS Sync Cron Job`.

### Hình 2.6. Sơ đồ luồng Runtime, Đồng thời & Bất đồng bộ

```mermaid
graph TB
    Req["HTTP Request (500 -> 5.000 CCU)"] --> Pipe["Stateless Auth & RBAC Pipeline (JWT)"]

    subgraph SyncPath ["Luồng đồng bộ (Sync)"]
        Pipe --> Idem["Idempotency Check<br/>(idempotency_keys / Redis)"]
        Idem --> UC["Module Use Case (Quiz / Assignment)"]
        UC --> OCC["Optimistic Locking<br/>(WHERE id=? AND version=?)"]
        OCC --> DB[("SQLite Prototype /<br/>PostgreSQL Prod")]
        UC -.->|"PUT /draft (15s)"| DraftCache[("answers_json / Redis Draft")]
    end

    subgraph AsyncPath ["Luồng bất đồng bộ & Background Workers"]
        OCC -->|"Commit + Publish Event"| Bus["Event Bus<br/>(InMemory GĐ1 / RabbitMQ GĐ2)"]
        Bus -->|"QuizSubmitted"| GWorker["Grading Consumer"]
        Bus -->|"QuizSubmitted / AssignmentCreated"| NWorker["Notification Consumer"]
        Cron["Scheduler / Cron"] --> BG["Auto-Submit & SIS Sync Worker"]
    end
```

### Hình 2.7. Sơ đồ trạng thái phiên làm bài thi (`quiz_attempts`)

```mermaid
stateDiagram-v2
    [*] --> NOT_STARTED : Sinh viên mở đề
    NOT_STARTED --> IN_PROGRESS : GET /take (Tạo version = 1)

    state IN_PROGRESS {
        [*] --> Answering
        Answering --> DraftSaved : PUT /draft (15s / localStorage)
        DraftSaved --> Answering : Tiếp tục làm bài
        Answering --> Recovering : Crash container / Reload
        Recovering --> Answering : GET /take (Khôi phục savedAnswers & remainingSeconds)
    }

    IN_PROGRESS --> SUBMITTED : POST /submit thành công (version + 1, Publish QuizSubmitted)
    IN_PROGRESS --> CONFLICT_409 : Xung đột version (changes == 0)
    CONFLICT_409 --> SUBMITTED : Client tải lại trạng thái mới nhất
    SUBMITTED --> SUBMITTED : POST /submit lặp (Idempotency Hit -> HTTP 200 replay)
    SUBMITTED --> [*] : Xem kết quả (GET /result)
```

---

## Câu 7. Physical / Deployment View (Khung nhìn triển khai)

* **Môi trường Local Prototype hiện tại:** Node.js/Express (`localhost:5000`), SQLite (`ulms_database.sqlite`), `frontend/www/index.html`, health check `GET /health`.
* **Giai đoạn 1 (1 Khoa — 2.000 SV / 500 CCU):** Nginx Reverse Proxy (TLS 1.3, Rate Limit) + 1–2 Docker containers `U-LMS Modular Monolith` + PostgreSQL Primary (tách logical schema) + Redis Standalone + MinIO/S3. Backup DB hằng ngày + WAL Archiving (RTO < 15 phút).
* **Giai đoạn 2 (Toàn trường — 30.000 SV / 5.000 CCU):** Cloud Load Balancer/WAF + Nginx Ingress + Kubernetes (`Core LMS` 2–3 pods + **`Quiz Service` tách riêng có HPA auto-scale**) + PostgreSQL Primary + **Read Replica** + Redis Cluster + RabbitMQ Cluster + S3/MinIO + Prometheus/Grafana/OpenTelemetry.

### Hình 2.8. Sơ đồ triển khai hệ thống (Deployment Diagram — GĐ2 Production)

```mermaid
graph TB
    Users["Sinh viên & Giảng viên<br/>(Web / Mobile)"] -->|"HTTPS (TLS 1.3)"| LB["DMZ: WAF / Cloud LB<br/>& Nginx Ingress"]

    subgraph VPC ["Mạng nội bộ Trường / Cloud VPC"]
        subgraph AppSub ["Application Subnet (Kubernetes)"]
            Core["Cụm Core U-LMS (6 Modules)<br/>2-3 Pods"]
            Quiz["Cụm Quiz Microservice<br/>(HPA Auto-scale)"]
            Worker["Background Workers<br/>(Auto-submit / Email / SIS)"]
        end

        subgraph DataSub ["Data Subnet (Cô lập Internet)"]
            PGM[("PostgreSQL Primary")]
            PGR[("PostgreSQL Read Replica")]
            Redis[("Redis Cluster")]
            MQ["RabbitMQ Cluster"]
            S3[("MinIO / AWS S3")]
        end

        subgraph ObsSub ["Monitoring & Logging"]
            Prom["Prometheus + Grafana<br/>+ OpenTelemetry + Sentry"]
        end
    end

    Ext["SSO / SIS / SMTP Trường"]

    LB --> Core
    LB --> Quiz
    Core --> PGM
    Core --> PGR
    Core --> Redis
    Core --> S3
    Quiz --> PGM
    Quiz --> Redis
    Core <--> MQ
    Quiz <--> MQ
    Worker <--> MQ
    Worker --> Ext
    PGM -.->|"Streaming Replication"| PGR
    Core -.-> Prom
    Quiz -.-> Prom
```

---

## Câu 8. Scenario View (+1 Scenarios)

### Hình 2.9. Sơ đồ Use Case & Liên kết các kịch bản trọng yếu (S-01 → S-04)

```mermaid
flowchart LR
    SV(["Sinh viên"])
    GV(["Giảng viên"])
    OPS(["IT Ops / Kiến trúc sư"])

    subgraph ULMS_UC ["Kịch bản trọng yếu U-LMS"]
        S1["S-01: Nộp bài thi cao điểm<br/>(FR-04, FR-05, QAS-01)"]
        S2["S-02: Nộp & cập nhật bài tập đa thiết bị<br/>(FR-03, FR-07)"]
        S3["S-03: Auto-save & khôi phục phiên thi<br/>(NFR-02, QAS-02)"]
        S4["S-04: Tách Quiz thành Microservice<br/>(NFR-01, QAS-03)"]
    end

    SV --> S1
    SV --> S2
    SV --> S3
    GV --> S2
    OPS --> S4
```

| Mã | Kịch bản & Liên kết | Các thành phần tham gia | Luồng xử lý & Cơ chế đảm bảo chất lượng |
| :---: | :--- | :--- | :--- |
| **S-01** | **Nộp bài thi trắc nghiệm cao điểm**<br/>*(FR-04, FR-05, QAS-01)* | Client → Auth → `Quiz` → `idempotency_keys`/Redis → `quiz_attempts` (`version`) → Event Bus → `Grading` & `Notification` | SV mở đề (ẩn đáp án). Khi 5.000 SV nộp bài, Idempotency chặn retry lặp, Optimistic Locking (`version`) chặn ghi đè, trả xác nhận < 3s và phát `QuizSubmitted` để `Grading` vào điểm và `Notification` tạo thông báo bất đồng bộ. |
| **S-02** | **Nộp & Cập nhật bài tập đa thiết bị**<br/>*(FR-03, FR-07)* | Client → `Assignment` → S3/MinIO → `submissions` (`version`) → Event Bus → `Notification` | GV giao bài phát `AssignmentCreated` → gửi thông báo. Khi SV cập nhật bài từ 2 tab cùng lúc, kiểm tra `version` phát hiện xung đột và trả HTTP `409 Conflict`. |
| **S-03** | **Tự động lưu nháp & Khôi phục phiên thi**<br/>*(NFR-02, QAS-02)* | Client (`localStorage`) ↔ `Quiz` (`PUT /draft`, `GET /take`) ↔ Redis/DB | Client lưu nháp cục bộ và đồng bộ lên server mỗi 15s. Nếu container `Quiz` restart (< 2 phút) hoặc SV reload trang, hệ thống khôi phục nguyên vẹn `savedAnswers` và `remainingSeconds` (**0% mất dữ liệu**). |
| **S-04** | **Tách phân hệ `Quiz` thành Microservice**<br/>*(NFR-01, QAS-03)* | Nginx/API Gateway → `Quiz Service` ↔ RabbitMQ ↔ `Core U-LMS` | Nhờ bảng dữ liệu tách biệt và giao tiếp qua `QuizSubmitted`, tách `modules/quiz` sang container riêng + Outbox/RabbitMQ, trỏ `/api/quizzes/*` sang cụm mới mà không sửa code các module khác. |

---

## Câu 9. Đề xuất giải pháp công nghệ toàn diện (Technology Stack)

| Hạng mục | Prototype hiện tại (Đã chạy & kiểm thử) | Production đề xuất (GĐ1 & GĐ2) | Lý do lựa chọn |
| :--- | :--- | :--- | :--- |
| **Frontend (UI)** | HTML5, Tailwind CSS (CDN), Vanilla JS | **React + TypeScript + Vite + Tailwind CSS** (PWA) | Quản lý state thi phức tạp (đếm ngược, offline-first draft sync). |
| **Backend & API** | **Node.js + TypeScript + Express** | **Node.js (LTS) + TypeScript + Express** (Clean Architecture) | I/O bất đồng bộ chịu tải nhiều kết nối; kế thừa 100% từ Prototype. |
| **Cơ sở dữ liệu** | **SQLite** (`node:sqlite`, `DatabaseSync`) | **PostgreSQL 16+** (GĐ1: chia schema; GĐ2: Primary + Read Replica) | Khắc phục khóa ghi file của SQLite; ACID, row-level locking, replication. |
| **Cache & Idempotency** | Bảng `idempotency_keys` (SQLite) | **Redis 7+** (GĐ1: Standalone; GĐ2: Cluster) | Tăng tốc kiểm tra `X-Idempotency-Key`, lưu nháp thi và cache tài liệu (P95 < 2s). |
| **Xác thực & Phân quyền** | **JWT (`jsonwebtoken`) + `bcryptjs`** + RBAC | **JWT (Access + Refresh Token) + OAuth2 / OIDC** | Stateless dễ scale ngang; tương thích tích hợp SSO trường. |
| **Lưu trữ tệp tin** | Trường `file_url` | **MinIO / AWS S3** + Presigned URL | Tách file slide/PDF/bài nộp lớn khỏi Backend server. |
| **Giao tiếp bất đồng bộ** | `InMemoryEventBus` | GĐ1: `InMemoryEventBus` + Outbox; GĐ2: **RabbitMQ / Redis Streams** | Ghép nối lỏng, đảm bảo *at-least-once delivery* khi tách service. |
| **Tích hợp ngoài** | Dữ liệu mẫu (`seed.ts`) | **REST API / Webhook + Batch Sync Worker + SMTP** | Đồng bộ danh sách SV/lớp học phần và trả điểm về SIS. |
| **Logging & Monitoring** | `console.log` + `/health` | **Pino/Winston + Prometheus + Grafana + OpenTelemetry + Sentry** | Theo dõi p95 latency, HTTP 5xx (< 0,1%), cảnh báo sớm để đạt Uptime ≥ 99,5%. |
| **Kiểm thử & Triển khai** | **Jest + Supertest** | **Jest/Supertest + k6 (5.000 CCU) + Docker + Nginx + CI/CD (+ K8s)** | Đảm bảo coverage ≥ 80%, kiểm chứng chịu tải trước khi mở rộng toàn trường. |

---

## Câu 10. Các sơ đồ tuần tự chi tiết cho nghiệp vụ trọng yếu

### Hình 2.10. Sơ đồ tuần tự: Nộp bài thi trắc nghiệm, Idempotency Key & Optimistic Locking (`POST /api/quizzes/:id/submit`)

```mermaid
sequenceDiagram
    autonumber
    actor SV as Sinh viên
    participant UI as Giao diện Web (LMS Client)
    participant Auth as authMiddleware & requireRole
    participant Quiz as Quiz Controller
    participant Idem as Idempotency Store (SQLite / Redis)
    participant DB as Quiz DB (quiz_attempts / questions)
    participant Bus as Event Bus (InMemory / RabbitMQ)
    participant Grade as Grading Module
    participant Notif as Notification Module

    SV->>UI: Nhấn "Nộp bài thi"
    UI->>Auth: POST /api/quizzes/:id/submit<br/>(Bearer JWT, answers, X-Idempotency-Key)
    Auth-->>Quiz: Xác thực STUDENT hợp lệ

    opt Có gửi header X-Idempotency-Key
        Quiz->>Idem: SELECT response_status, response_body<br/>WHERE key=? AND endpoint=? AND user_id=?
        alt Trường hợp A: Gửi lặp do rớt mạng (Idempotency Hit)
            Idem-->>Quiz: Tìm thấy kết quả cũ
            Quiz-->>UI: HTTP 200 { ...savedBody, idempotentReplay: true }
            UI-->>SV: Hiển thị kết quả đã ghi nhận (không chấm lại)
        end
    end

    Quiz->>DB: SELECT * FROM quiz_attempts WHERE quiz_id=? AND student_id=?
    alt Không tìm thấy phiên làm bài
        DB-->>Quiz: null
        Quiz-->>UI: HTTP 404 "Không tìm thấy phiên làm bài"
    else Bài thi đã ở trạng thái SUBMITTED
        DB-->>Quiz: status == 'SUBMITTED'
        Quiz-->>UI: HTTP 400 "Bài thi đã được nộp trước đó"
    else Đang IN_PROGRESS -> Chấm điểm & Cập nhật nguyên tử
        Quiz->>DB: SELECT id, correct_option_index FROM questions WHERE quiz_id=?
        DB-->>Quiz: Danh sách đáp án đúng
        Quiz->>Quiz: Tính điểm: (correctCount / totalQuestions) * 10
        Quiz->>DB: UPDATE quiz_attempts<br/>SET status='SUBMITTED', score=?, version=version+1<br/>WHERE id=? AND version=?
        alt Trường hợp B: Xung đột đồng thời (changes == 0)
            DB-->>Quiz: 0 dòng cập nhật (version đã thay đổi)
            Quiz-->>UI: HTTP 409 Conflict "Xung đột phiên làm bài"
            UI-->>SV: Báo lỗi xung đột & yêu cầu tải lại kết quả
        else Cập nhật thành công (changes == 1)
            DB-->>Quiz: Commit thành công
            opt Lưu kết quả theo X-Idempotency-Key
                Quiz->>Idem: INSERT INTO idempotency_keys (...)
            end
            Quiz->>Bus: Publish "QuizSubmitted" (quizId, studentId, score)
            par Xử lý bất đồng bộ qua Event Bus
                Bus-->>Grade: INSERT/UPDATE bảng grades (item_type='QUIZ')
            and
                Bus-->>Notif: INSERT thông báo kết quả vào notifications
            end
            Quiz-->>UI: HTTP 200 { score, correctCount, totalQuestions }
            UI-->>SV: Hiển thị điểm số & xác nhận nộp bài thành công
        end
    end
```

### Hình 2.11. Sơ đồ tuần tự bổ sung: Tự động lưu nháp & Khôi phục phiên thi sau sự cố (`QAS-02`)

```mermaid
sequenceDiagram
    autonumber
    actor SV as Sinh viên
    participant UI as LMS Client (localStorage)
    participant API as Quiz Controller
    participant DB as Quiz DB (quiz_attempts)

    Note over SV,DB: Lưu nháp định kỳ mỗi 15 giây trong khi làm bài
    SV->>UI: Chọn đáp án câu hỏi
    UI->>UI: Lưu tạm ngay vào localStorage
    UI->>API: PUT /api/quizzes/:id/draft (JWT, answers)
    API->>DB: Kiểm tra attempt (status == 'IN_PROGRESS')
    API->>DB: UPDATE quiz_attempts SET answers_json=? WHERE id=?
    DB-->>API: OK
    API-->>UI: HTTP 200 { message: "Đã lưu nháp", savedAt }

    Note over SV,DB: Sự cố container restart / mất mạng / tải lại trang
    SV->>UI: Mở lại trang làm bài
    UI->>API: GET /api/quizzes/:id/take (JWT)
    API->>DB: SELECT attempt & questions (ẩn correct_option_index)
    DB-->>API: answers_json, started_at, version
    API->>API: Tính remainingSeconds = duration*60 - elapsedSeconds
    API-->>UI: HTTP 200 { attempt: { savedAnswers, remainingSeconds, version }, questions }
    UI-->>SV: Khôi phục nguyên vẹn đáp án & đồng hồ đếm ngược (0% mất dữ liệu)
```

---

## Tài liệu tham khảo

1. Bass, L., Clements, P., & Kazman, R. (2021). *Software Architecture in Practice* (4th ed.). Addison-Wesley Professional.
2. Kruchten, P. (1995). *Architectural Blueprints — The "4+1" View Model of Software Architecture*. IEEE Software, 12(6), 42–50.
3. Richards, M., & Ford, N. (2020). *Fundamentals of Software Architecture: An Engineering Approach*. O'Reilly Media.
4. Newman, S. (2021). *Building Microservices: Designing Fine-Grained Systems* (2nd ed.). O'Reilly Media.
5. ISO/IEC/IEEE 25010:2011. *Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE)*.
6. Martin, R. C. (2017). *Clean Architecture: A Craftsman's Guide to Software Structure and Design*. Prentice Hall.
7. Richardson, C. (2018). *Microservices Patterns* (Transactional Outbox & Idempotent Consumer). Manning Publications.
