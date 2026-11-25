# BÁO CÁO THIẾT KẾ KIẾN TRÚC PHẦN MỀM (MODEL 4+1 VIEWS & TRADE-OFF ANALYSIS)

**Đề tài:** Hệ thống Quản lý Học tập (LMS) cho Trường Đại học  
**Học phần:** Kiến trúc phần mềm  
**Nhiệm vụ:** Bài kiểm tra kỹ năng 2 (KTKN 2)  

---

## 1. Phân tích đánh đổi kiến trúc (Architectural Trade-off Analysis)

### 1.1. So sánh các phong cách kiến trúc ứng viên

| Tiêu chí đánh giá | Phương án 1: Monolithic cổ điển (Layered Monolith) | Phương án 2: Microservices thuần túy (Microservices from Day 1) | Phương án 3 (Đề xuất): Modular Monolith tiến hóa (Evolutionary Modular Monolith) |
| :--- | :--- | :--- | :--- |
| **Độ phức tạp hạ tầng** | Rất thấp (1 repo, 1 database, 1 server) | Rất cao (k8s, service mesh, distributed logging, network latency) | Thấp - Trung bình (1 repo/deployable unit, tách ranh giới module rõ ràng) |
| **Chi phí ban đầu (Khoa - 2.000 SV)** | Rất tiết kiệm | Rất lãng phí tài nguyên và chi phí dev | Tối ưu tuyệt đối cho ngân sách trường đại học |
| **Rủi ro mã nguồn biến thành Spaghetti** | Cực kỳ cao (sau 1-2 năm mở rộng các module chồng chéo phụ thuộc) | Thấp (do tách process và repo) | Thấp (ràng buộc module boundary bằng Clean Architecture & Interface) |
| **Khả năng tiến hóa (Scale lên 30.000 SV)** | Khó khăn, nghẽn cổ chai DB và CPU | Tốt nhất nhưng quá tải ban đầu | **Tối ưu nhất:** Chỉ tách module chịu tải nặng (Quiz/Exam) thành microservice độc lập khi cần |
| **Xử lý giao dịch & Nhất quán dữ liệu** | Đơn giản (ACID Transactions trong 1 DB) | Phức tạp (Saga pattern, eventual consistency) | Đơn giản ở Giai đoạn 1; chuẩn bị Outbox Pattern sẵn sàng cho Giai đoạn 2 |

### 1.2. Quyết định kiến trúc (Architectural Decision Record - ADR)
* **Quyết định kiến trúc đề xuất:** Dùng **Modular Monolith** với ranh giới module theo nghiệp vụ, hướng tới áp dụng **DDD** và **Clean Architecture**. Đây là kiến trúc mục tiêu cho giai đoạn 1, không phải mô tả rằng mọi nguyên tắc đã hoàn thiện trong mã prototype.
* **Lý do lựa chọn:** Bắt đầu tinh gọn, chi phí thấp, nhưng giữ ranh giới các phân hệ để có thể tiến hóa khi quy mô tăng. Prototype hiện tại đã chia router theo phân hệ và dùng In-memory Event Bus; phần lớn controller vẫn truy cập trực tiếp SQLite, vì vậy chưa có ranh giới Contracts/Interfaces cách ly tuyệt đối. Mục tiêu tách Quiz dưới 2 tuần là tiêu chí thiết kế cần được kiểm chứng, không phải kết quả đã đo.

---

## 2. Mô hình hóa kiến trúc theo 4+1 Views (Kruchten)

### 2.1. Logical View (Khung nhìn logic)
Phân rã hệ thống thành các Bounded Contexts độc lập:
* **Identity & Access Management (IAM):** Xác thực JWT, phân quyền RBAC (Sinh viên, Giảng viên, Admin).
* **Course Module:** Quản lý lớp học phần, bài giảng và tài liệu.
* **Assignment Module:** Quản lý đề bài tập, luồng nộp bài và trạng thái nộp bài.
* **Quiz / Exam Module:** Ngân hàng câu hỏi, phiên làm bài trắc nghiệm thời gian thực, cơ chế chống mất bài.
* **Grading Module:** Chấm điểm trắc nghiệm tự động, giảng viên nhập điểm tự luận, tổng hợp bảng điểm.
* **Forum Module:** Thảo luận, bình luận và hỏi đáp theo khóa học.
* **Notification Module:** Gửi thông báo hệ thống và email.

```mermaid
graph TD
    Client["Web / Mobile Client"] --> Gateway["API Gateway / Controller Router"]
    
    subgraph Modular_Core ["Core U-LMS (Modular Monolith)"]
        Gateway --> AuthMod["IAM & User Module"]
        Gateway --> CourseMod["Course & Lecture Module"]
        Gateway --> AssignMod["Assignment Module"]
        Gateway --> QuizMod["Quiz & Exam Module"]
        Gateway --> GradeMod["Grading Module"]
        Gateway --> ForumMod["Forum Module"]
        Gateway --> NotifMod["Notification Module"]
        
        QuizMod -.->|"Domain Event: QuizSubmitted"| EventBus["In-Memory Event Bus"]
        AssignMod -.->|"Domain Event: AssignmentTurnedIn"| EventBus
        EventBus --> GradeMod
        EventBus --> NotifMod
    end
    
    subgraph Storage ["Prototype: SQLite chung, bảng được nhóm theo phân hệ"]
        CourseMod --> DBCourse[("Course tables")]
        AssignMod --> DBAssign[("Assignment tables")]
        QuizMod --> DBQuiz[("Quiz tables")]
        AuthMod --> DBAuth[("Auth tables")]
        GradeMod --> DBGrade[("Grading tables")]
        ForumMod --> DBForum[("Forum tables")]
        NotifMod --> DBNotif[("Notification tables")]
    end
```

### 2.2. Process View (Khung nhìn tiến trình & Xử lý đồng thời)
* **Thiết kế mục tiêu cho xử lý đồng thời:**
  * Dùng **Optimistic Locking** với version khi cập nhật bài làm; bổ sung **Idempotency Key** nếu cần xử lý retry từ client mà vẫn trả lại cùng kết quả.
  * Có thể dùng **Redis** làm bộ đệm bản nháp nếu yêu cầu lưu bài liên tục và khôi phục khi dịch vụ gián đoạn.
* **Trong prototype hiện tại:** SQLite lưu bài làm; API Quiz dùng version check và từ chối yêu cầu nộp lại sau khi đã nộp. Chưa có Idempotency Key, tự lưu nháp hoặc Redis, do đó chưa đáp ứng QAS 0% mất dữ liệu/khôi phục.

### 2.3. Development View (Khung nhìn phát triển)
* **Cấu trúc mục tiêu** theo **Clean Architecture / Ports & Adapters**:
  * `domain/`: Chứa Enterprise Business Rules, Entities, Value Objects, Domain Events (không phụ thuộc bất kỳ thư viện ngoài nào).
  * `application/`: Chứa Use Cases, DTOs, Service Interfaces.
  * `infrastructure/`: Hiện thực Database Repositories, Caching, Event Dispatcher, External Adapters.
  * `api/` (Presentation): REST Controllers, Middlewares, Authentication Guards.
* **Cấu trúc prototype:** các phân hệ hiện chủ yếu có `api/` controller; Identity có thêm `application/`, `domain/`, `infrastructure/`. Vì vậy, prototype mới thể hiện cách chia module, chưa áp dụng đầy đủ các lớp trên cho mọi phân hệ.

### 2.4. Physical / Deployment View (Khung nhìn triển khai)
* **Prototype đang có:** Node.js/Express chạy một tiến trình, SQLite dùng chung và In-memory Event Bus. Đây là cấu hình demo cục bộ, chưa phải cấu hình được kiểm chứng cho 2.000 sinh viên.
* **Kiến trúc triển khai mục tiêu — Giai đoạn 1 (Khoa - 2.000 SV):**
  * 01 Web/Application Server chạy container Docker.
  * 01 Nginx Reverse Proxy (SSL Termination, Rate Limiting).
  * 01 PostgreSQL Database (Schemas tách biệt cho từng module).
  * 01 Redis Instance (Cache & Session store).
* **Kiến trúc triển khai mục tiêu — Giai đoạn 2 (Toàn trường - 30.000 SV):**
  * Load Balancer phân tải vào Cụm Core LMS.
  * Tách module `Quiz/Exam Service` thành cụm Pods/Containers riêng chạy Auto-scaling.
  * Database thiết lập mô hình Read-Write Replica.

### 2.5. +1 Scenarios (Use Case trọng yếu: Nộp bài thi đồng thời)
* Sequence diagram dưới đây mô tả **luồng mục tiêu** có cache bản nháp và kiểm soát idempotency; không phải toàn bộ luồng đã có trong prototype.

```mermaid
sequenceDiagram
    autonumber
    actor SV as Sinh viên
    participant Web as Trình duyệt (LMS Client)
    participant API as Quiz Controller / API
    participant Cache as Redis (Draft Cache)
    participant Lock as Concurrency Manager (Idempotency)
    participant DB as Quiz Database
    participant Bus as Event Bus
    participant Grade as Grading Module

    SV->>Web: Nhấn "Nộp bài thi"
    Web->>API: POST /api/quizzes/{id}/submit (Token, Answers, RequestId)
    API->>Lock: Kiểm tra Idempotency Key (Tránh nộp lặp)
    alt Đã xử lý hoặc đang khóa
        Lock-->>API: Yêu cầu đang được xử lý
        API-->>Web: Trả về trạng thái đã ghi nhận
    else Khóa thành công
        Lock->>API: Cho phép xử lý
        API->>Cache: Lưu Snapshot bài thi cuối cùng
        API->>DB: Ghi nhận bài nộp (Transaction với Versioning)
        DB-->>API: Ghi thành công
        API->>Bus: Publish(QuizSubmittedEvent)
        Bus-->>Grade: Kích hoạt chấm điểm trắc nghiệm tự động
        API-->>Web: HTTP 200 (Mã xác nhận nộp bài thành công)
        Web-->>SV: Hiển thị: "Nộp bài thành công lúc HH:mm:ss"
    end
```

> Trong prototype, API chưa dùng Redis hoặc Idempotency Key; nếu gửi lại sau khi nộp, request thứ hai nhận HTTP 400. Vì vậy, sơ đồ và chỉ tiêu 0% mất dữ liệu là mục tiêu kiến trúc, chưa phải năng lực đã kiểm chứng.
