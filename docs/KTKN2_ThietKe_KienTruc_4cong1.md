# BÁO CÁO THIẾT KẾ KIẾN TRÚC PHẦN MỀM (MODEL 4+1 VIEWS & TRADE-OFF ANALYSIS)

**Đề tài:** Hệ thống Quản lý Học tập (LMS) cho Trường Đại học (`U-LMS`) — Mã đề tài: `78215`  
**Học phần:** Kiến trúc phần mềm (`KTV332`)  
**Nhiệm vụ:** Bài kiểm tra kỹ năng 2 (KTKN 2) — Đề xuất & Lựa chọn kiến trúc, Phân tích đánh đổi, Mô hình 4+1 Views, Giải pháp công nghệ và Sơ đồ tuần tự xử lý tranh chấp đồng thời

---

## 1. Đề xuất phương án kiến trúc & Phân tích đánh đổi (Architectural Trade-off Analysis)

### 1.1. Đề xuất các phong cách / mẫu kiến trúc ứng viên

Dựa trên bài toán tiến hóa kiến trúc theo quy mô của U-LMS (Giai đoạn 1: **2.000 sinh viên / 500 CCU** tại một khoa; Giai đoạn 2: **30.000 sinh viên / 5.000 CCU** toàn trường; ngân sách và thời gian triển khai thí điểm ban đầu giới hạn trong một học kỳ), nhóm đề xuất **3 phương án kiến trúc ứng viên**:

1. **Phương án 1 — Monolith phân tầng cổ điển (Layered Monolith Architecture):**
   * Toàn bộ hệ thống được tổ chức thành một khối thống nhất theo các tầng kỹ thuật ngang (*Presentation $\rightarrow$ Business Logic $\rightarrow$ Data Access $\rightarrow$ Shared Database*).
   * Các nghiệp vụ (Bài giảng, Bài tập, Kiểm tra, Điểm, Diễn đàn, Thông báo) chia sẻ chung tầng xử lý và truy cập tự do vào các bảng dữ liệu trong cùng một cơ sở dữ liệu.

2. **Phương án 2 — Microservices ngay từ ngày đầu (Microservices from Day 1):**
   * Phân tách ngay 7 phân hệ nghiệp vụ thành 7 dịch vụ độc lập triển khai trên các container/tiến trình riêng (`Identity Service`, `Course Service`, `Assignment Service`, `Quiz Service`, `Grading Service`, `Forum Service`, `Notification Service`), mỗi dịch vụ sở hữu một cơ sở dữ liệu riêng (*Database-per-Service*).
   * Giao tiếp liên dịch vụ thực hiện hoàn toàn qua mạng thông qua API Gateway (REST/gRPC) và Message Broker (Kafka/RabbitMQ) kèm cơ chế Saga để duy trì nhất quán dữ liệu.

3. **Phương án 3 (Đề xuất) — Modular Monolith tiến hóa kết hợp Event-Driven nội bộ (Evolutionary Modular Monolith + Internal Event-Driven Architecture):**
   * Ở Giai đoạn 1, hệ thống đóng gói và triển khai như **một đơn vị chạy duy nhất (Single Deployable Unit)** để tối ưu chi phí và tốc độ phát triển; nhưng bên trong được phân tách chặt chẽ theo **7 Bounded Contexts** độc lập áp dụng **Clean Architecture / Ports & Adapters**.
   * Mỗi phân hệ sở hữu tập bảng/schema riêng, chỉ giao tiếp liên phân hệ qua **Public Module Contracts (Interfaces)** hoặc **Domain Events bất đồng bộ** (`Event Bus`), tuyệt đối không join chéo bảng thuộc quyền sở hữu của phân hệ khác.
   * Ở Giai đoạn 2, khi tải thi trực tuyến hoặc nộp bài tăng đột biến, các phân hệ chịu tải nặng (như `Quiz & Exam`) có thể được trích xuất (*Strangler / Extraction Pattern*) thành Microservice độc lập mà không phải viết lại các phân hệ còn lại.

---

### 1.2. Phân tích ưu điểm, nhược điểm và so sánh đánh đổi

#### Bảng 1.1: So sánh đánh đổi 3 phương án kiến trúc

| Khía cạnh đánh giá | Phương án 1: Layered Monolith | Phương án 2: Microservices (Day 1) | Phương án 3 (Đề xuất): Evolutionary Modular Monolith + Event-Driven |
| :--- | :--- | :--- | :--- |
| **Hiệu năng (Performance)** | **Cao ở quy mô nhỏ** (gọi hàm in-process, không có độ trễ mạng nội bộ); dễ nghẽn cổ chai toàn hệ thống khi thi trực tuyến đồng loạt (5.000 CCU). | **Có độ trễ mạng liên dịch vụ (Network/Serialization overhead)** cho mỗi luồng gọi chéo; bù lại scale ngang từng dịch vụ tốt khi tải lớn. | **Rất cao ở Giai đoạn 1** (gọi in-process); **Đáp ứng tốt ở Giai đoạn 2** vì tách riêng `Quiz/Exam` để auto-scale độc lập, giữ core ổn định. |
| **Chi phí (Cost)** | **Rất thấp:** 1 server ứng dụng, 1 DB, ít nhân lực vận hành (Ops). | **Rất cao:** Cần nhiều node/container, API Gateway, Message Broker, hệ thống log/tracing phân tán và đội DevOps chuyên sâu. | **Tối ưu theo lộ trình:** Chi phí Giai đoạn 1 tương đương Monolith; chỉ tăng chi phí hạ tầng ở Giai đoạn 2 cho cụm dịch vụ chịu tải cao. |
| **Khả năng mở rộng & Tiến hóa (Scalability & Evolvability)** | **Kém:** Chỉ scale bằng cách nhân bản cả khối (coarse-grained); khó tách riêng module `Quiz` khi mở rộng ra toàn trường. | **Tốt nhất về mặt lý thuyết**, nhưng quá tải nguồn lực và dư thừa hạ tầng ở Giai đoạn 1 (2.000 SV). | **Tối ưu nhất:** Đáp ứng NFR-01 & QAS-03 — bắt đầu gọn nhẹ (2.000 SV), giữ ranh giới sẵn sàng tách phân hệ `Quiz` trong < 2 tuần khi lên 30.000 SV. |
| **Độ phức tạp (Complexity)** | **Thấp lúc đầu**, nhưng tăng vọt thành *Big Ball of Mud* khi các module phụ thuộc chéo nhau. | **Rất cao ngay từ đầu:** Giao dịch phân tán (Saga), Eventual Consistency, Service Discovery, lỗi mạng từng phần. | **Trung bình, có kiểm soát:** Không có độ phức tạp phân tán ở Giai đoạn 1; chỉ đòi hỏi kỷ luật thiết kế ranh giới module và Outbox khi chuyển sang Giai đoạn 2. |
| **Khả năng bảo trì & Kiểm thử (Maintainability)** | **Khó về dài hạn:** Thay đổi 1 phân hệ dễ gây lỗi dây chuyền sang phân hệ khác do code và DB đan xen. | **Tốt ở cấp dịch vụ**, nhưng kiểm thử tích hợp end-to-end phức tạp và tốn nhiều công cấu hình môi trường. | **Cao (đáp ứng NFR-04):** Ranh giới module cô lập lỗi; chạy kiểm thử tích hợp toàn hệ thống đơn giản trên 1 tiến trình ở Giai đoạn 1. |
| **Tính nhất quán dữ liệu (Data Consistency)** | **Đơn giản:** ACID Transaction trên 1 DB duy nhất. | **Phức tạp:** Eventual Consistency, phải tự xử lý bù trừ (Compensating Transactions). | **Linh hoạt:** Dùng ACID Transaction cho dữ liệu lõi ở Giai đoạn 1; chuẩn bị sẵn Domain Events & Outbox Pattern cho Giai đoạn 2. |

#### Phân tích chi tiết ưu điểm và nhược điểm từng phương án

* **Phương án 1 — Layered Monolith:**
  * *Ưu điểm:* Dễ khởi tạo nhanh trong 1 học kỳ; chi phí máy chủ thấp; truy vấn JOIN nhiều bảng (lớp học, điểm, sinh viên) và quản lý ACID Transaction rất đơn giản.
  * *Nhược điểm:* Không thiết lập ranh giới giữa các phân hệ nghiệp vụ; sau vài học kỳ mở rộng, logic giữa `Quiz`, `Grading`, `Course` dễ phụ thuộc chéo (*Spaghetti Code*), vi phạm ràng buộc tiến hóa và NFR-04 (sửa 1 module ảnh hưởng các module khác). Khi kỳ thi 5.000 CCU gây quá tải CPU/RAM, không thể tách riêng phân hệ `Quiz` để mở rộng độc lập.
* **Phương án 2 — Microservices ngay từ ngày đầu:**
  * *Ưu điểm:* Cô lập tiến trình, công nghệ và cơ sở dữ liệu triệt để cho từng phân hệ; mở rộng độc lập từng dịch vụ ngay lập tức.
  * *Nhược điểm:* Vi phạm nặng **Ràng buộc ngân sách & thời gian** của giai đoạn thí điểm một khoa (2.000 SV). Việc quản lý tính nhất quán giữa `Người học – Lớp học phần – Học kỳ – Điểm số` qua giao dịch phân tán làm tăng độ phức tạp gấp nhiều lần và dễ sinh lỗi vận hành khi đội ngũ phát triển còn mỏng.
* **Phương án 3 — Evolutionary Modular Monolith + Internal Event-Driven (Phương án lựa chọn):**
  * *Ưu điểm:* Kết hợp được sự đơn giản vận hành và chi phí thấp của Monolith trong Giai đoạn 1 với cấu trúc tách biệt rõ ràng của Microservices. Giao tiếp bất đồng bộ qua Event Bus giúp các module không phụ thuộc cứng vào nhau (`Quiz` không gọi trực tiếp hàm sửa bảng điểm của `Grading`, mà phát sự kiện `QuizSubmitted`).
  * *Nhược điểm:* Đòi hỏi đội ngũ tuân thủ nghiêm ngặt quy tắc ranh giới module (không import chéo lớp `infrastructure/` hoặc truy vấn chéo bảng của module khác) để tránh thoái hóa thành Monolith truyền thống.

---

### 1.3. Quyết định kiến trúc cuối cùng & Giải trình theo FRs, NFRs, Ràng buộc (ADR-001)

* **Quyết định kiến trúc (Architecture Decision):** Lựa chọn **Phương án 3 — Evolutionary Modular Monolith kết hợp Event-Driven nội bộ**, áp dụng mô hình **Clean Architecture (Ports & Adapters)** cho từng Bounded Context.
* **Lý do lựa chọn đối chiếu trực tiếp với yêu cầu hệ thống (KTKN 1):**

| Căn cứ từ KTKN 1 | Lý do kiến trúc được chọn đáp ứng yêu cầu |
| :--- | :--- |
| **FR-01 đến FR-07** (7 phân hệ nghiệp vụ cốt lõi) | Mỗi yêu cầu chức năng ánh xạ trực tiếp thành 1 Bounded Context độc lập (`Identity`, `Course`, `Assignment`, `Quiz`, `Grading`, `Forum`, `Notification`), giúp phân chia công việc phát triển song song cho nhóm 4 thành viên. |
| **NFR-01 & QAS-03** (Tiến hóa 2.000 $\rightarrow$ 30.000 SV, tách module < 2 tuần) | Nhờ phân tách ranh giới module và giao tiếp qua Event Bus / Contract, phân hệ `Quiz & Exam` có thể trích xuất thành dịch vụ độc lập ở Giai đoạn 2 với ít tác động nhất tới `Course`, `Forum` hay `Grading`. |
| **NFR-02 & QAS-02** (Uptime $\ge$ 99,5%, 0% mất dữ liệu bài thi) | Mô hình cho phép kiểm soát đồng thời bằng Optimistic Locking (`version`) + transaction tại tầng DB ngay trong Giai đoạn 1, đồng thời dễ tích hợp Redis Draft Cache & Idempotency Key khi nâng cấp tải. |
| **NFR-03 & QAS-01** (Hiệu năng P95 < 2s, nộp bài < 3s ở 5.000 CCU) | Giai đoạn 1 không tốn chi phí tuần tự hóa/mạng giữa các microservice; Giai đoạn 2 tách riêng cụm `Quiz/Exam` kết hợp Redis & hàng đợi để hấp thụ xung tải 5.000 CCU lúc sát deadline. |
| **NFR-04** (Bảo trì độc lập, Test Coverage $\ge$ 80%) | Clean Architecture cô lập logic nghiệp vụ (`domain/`, `application/`) khỏi framework và DB, giúp viết unit/integration test độc lập theo từng module. |
| **Ràng buộc dữ liệu & tích hợp** | Dùng chung một cơ sở dữ liệu quan hệ ở Giai đoạn 1 (nhóm bảng/schema theo phân hệ) đảm bảo tính nhất quán chặt chẽ cho `Người học – Lớp học phần – Học kỳ`, đồng thời có lớp `Identity/Integration` chuẩn bị kết nối Cổng đào tạo / SSO. |
| **Ràng buộc ngân sách & thời gian** | Triển khai gọn trong 1 đơn vị chạy duy nhất giúp hoàn thành bản thí điểm trong khung thời gian một học kỳ với chi phí hạ tầng tối thiểu. |

> **Phân biệt Kiến trúc mục tiêu và Prototype hiện tại:**
> Báo cáo này mô tả **Kiến trúc mục tiêu** để đáp ứng đầy đủ các chỉ tiêu NFR/QAS cho quy mô 2.000 $\rightarrow$ 30.000 sinh viên. Trong **mã nguồn prototype hiện tại** (`backend/`), nhóm đã hiện thực cấu trúc Modular Monolith gồm **10 phân hệ** (7 Bounded Contexts cốt lõi: `identity`, `course`, `assignment`, `quiz`, `grading`, `forum`, `notification` và 3 phân hệ mở rộng: `admin`, `ai`, `search`), `InMemoryEventBus`, **Idempotency Key** (`idempotency_keys`), **lưu nháp bài thi** (`PUT /api/quizzes/:id/draft`), **Audit Log** (`audit_logs`), **khôi phục mật khẩu** (`password_reset_tokens`), cơ chế kiểm tra `version` khi nộp bài và đóng gói bằng `Dockerfile` / `docker-compose.yml`. Tuy nhiên phần lớn phân hệ vẫn triển khai tại lớp `api/` controller truy cập `DatabaseService` (SQLite); mới chỉ có `identity` tách đủ 4 lớp `api/`, `application/`, `domain/`, `infrastructure/`. Việc hoàn thiện 4 lớp cho các phân hệ còn lại và nâng cấp Redis/PostgreSQL là lộ trình tiếp theo lên sản phẩm hoàn chỉnh.

---

## 2. Mô hình hóa kiến trúc theo 4+1 Views (Kruchten)

### 2.1. Logical View (Khung nhìn logic)

Logical View phân rã hệ thống U-LMS thành **7 Bounded Contexts nghiệp vụ**, **1 Hạt nhân dùng chung (Shared Kernel)** và **các hệ thống tích hợp ngoài**.

#### Bảng 2.1: Trách nhiệm, dữ liệu sở hữu và quan hệ giữa các thành phần logic

| Thành phần | Trách nhiệm nghiệp vụ chính | Dữ liệu sở hữu (Entities / Tables) | Quan hệ & Giao tiếp với thành phần khác |
| :--- | :--- | :--- | :--- |
| **1. Identity & Access Management (`identity`)** | Đăng ký, đăng nhập, cấp phát/xác thực JWT, phân quyền RBAC (`STUDENT`, `LECTURER`, `ADMIN`), đồng bộ định danh với trường. | `users` | Cung cấp AuthN/RBAC Guard qua `Shared Kernel` cho toàn bộ 6 phân hệ còn lại; tích hợp đồng bộ với Cổng định danh/SSO trường. |
| **2. Course & Lecture (`course`)** | Quản lý lớp học phần theo học kỳ, ghi danh sinh viên, quản lý và phân phối bài giảng/tài liệu học tập. | `courses`, `enrollments`, `lectures` | Là ngữ cảnh lõi cung cấp thông tin lớp học phần & danh sách ghi danh cho `Assignment`, `Quiz`, `Forum`, `Notification`. |
| **3. Assignment (`assignment`)** | Giảng viên giao bài tập & hạn nộp; sinh viên nộp/cập nhật bài làm kèm kiểm soát phiên bản (`version`). | `assignments`, `submissions` | Phát sự kiện `AssignmentCreated`, `AssignmentSubmitted` lên Event Bus; nhận thông tin lớp học từ `Course`. |
| **4. Quiz & Exam (`quiz`)** | Quản lý đề thi, ngân hàng câu hỏi, phiên làm bài có giới hạn thời gian (ẩn đáp án khi thi), chấm trắc nghiệm tự động, chống nộp lặp. | `quizzes`, `questions`, `quiz_attempts` | Phát sự kiện `QuizSubmitted` (kèm điểm số) lên Event Bus; thiết kế sẵn ranh giới để tách thành service riêng ở Giai đoạn 2. |
| **5. Grading (`grading`)** | Lưu trữ và tổng hợp bảng điểm lớp học phần (điểm quiz tự động + điểm tự luận giảng viên nhập), cho phép SV tra cứu điểm cá nhân. | `grades` | Lắng nghe sự kiện `QuizSubmitted` từ Event Bus để tự động ghi/cập nhật điểm; cung cấp API nhập điểm tự luận và đồng bộ về Cổng đào tạo. |
| **6. Forum (`forum`)** | Quản lý chủ đề thảo luận và bình luận hỏi đáp theo từng lớp học phần giữa giảng viên và sinh viên. | `forum_posts`, `forum_comments` | Gắn với `course_id` từ `Course` và định danh tác giả từ `Identity`. |
| **7. Notification (`notification`)** | Tiếp nhận sự kiện nghiệp vụ để phát thông báo tự động (bài tập mới, kết quả thi) và hỗ trợ giảng viên/admin gửi thông báo hàng loạt (broadcast). | `notifications` | Lắng nghe `AssignmentCreated`, `QuizSubmitted` từ Event Bus; truy vấn danh sách sinh viên ghi danh hoặc gửi qua kênh Email/Push ngoài. |
| **Shared Kernel (`shared/`)** | Hạ tầng lõi nội bộ dùng chung: xác thực JWT/RBAC middleware, Event Bus interface, kết nối/khởi tạo DB. | Không sở hữu bảng nghiệp vụ | Được sử dụng bởi các module thông qua interface chuẩn, không chứa logic nghiệp vụ đặc thù của riêng phân hệ nào. |

#### Sơ đồ Logical View

```mermaid
graph TD
    Client["Web / Mobile Client"] --> Gateway["API Router / Auth & RBAC Middleware"]

    subgraph ULMS ["U-LMS Modular Monolith Core"]
        Gateway --> Identity["Identity & Access Module"]
        Gateway --> Course["Course & Lecture Module"]
        Gateway --> Assign["Assignment Module"]
        Gateway --> Quiz["Quiz & Exam Module"]
        Gateway --> Grade["Grading Module"]
        Gateway --> Forum["Forum Module"]
        Gateway --> Notif["Notification Module"]

        Quiz -.->|"Publish: QuizSubmitted"| Bus["Event Bus (In-Memory / Broker)"]
        Assign -.->|"Publish: AssignmentCreated / Submitted"| Bus
        Bus -.->|"Subscribe: Auto-record grade"| Grade
        Bus -.->|"Subscribe: Send alert"| Notif
    end

    subgraph DataSchemas ["Logical Data Schemas (Tách biệt theo Bounded Context)"]
        Identity --> S_ID[("users")]
        Course --> S_CR[("courses, enrollments, lectures")]
        Assign --> S_AS[("assignments, submissions")]
        Quiz --> S_QZ[("quizzes, questions, quiz_attempts")]
        Grade --> S_GR[("grades")]
        Forum --> S_FR[("forum_posts, forum_comments")]
        Notif --> S_NT[("notifications")]
    end

    subgraph External ["Hệ thống & Dịch vụ ngoài (Mục tiêu)"]
        SSO["Cổng Đào tạo / SSO Trường"]
        Storage["Object Storage (S3 / MinIO)"]
        Mail["SMTP / Push Gateway"]
    end

    Identity -.->|"Đồng bộ tài khoản / SV"| SSO
    Grade -.->|"Xuất bảng điểm tập trung"| SSO
    Course -.->|"Lưu file bài giảng"| Storage
    Assign -.->|"Lưu file bài nộp"| Storage
    Notif -.->|"Gửi email thông báo"| Mail
```

---

### 2.2. Development View (Khung nhìn phát triển)

Development View mô tả cấu trúc tổ chức mã nguồn theo **Modular Monolith kết hợp Clean Architecture (Ports & Adapters)** nhằm đảm bảo các phân hệ có thể phát triển độc lập, dễ kiểm thử và dễ tách dịch vụ.

#### Quy tắc tổ chức 4 tầng trong mỗi Module & Dependency Rule
* **`domain/` (Tầng nghiệp vụ cốt lõi):** Chứa Entities, Value Objects, Domain Events và Repository Interfaces (Ports). Tầng này **không phụ thuộc** vào bất kỳ framework web, thư viện DB hay module nào khác.
* **`application/` (Tầng ứng dụng):** Chứa Use Cases / Application Services, DTOs, Input/Output Ports và cơ chế điều phối transaction / publish domain event. Chỉ phụ thuộc vào `domain/`.
* **`infrastructure/` (Tầng hạ tầng / Adapters):** Hiện thực Repository Interfaces (truy vấn SQLite/PostgreSQL), Caching Adapter (Redis), External API Adapters (SSO, S3), Event Publisher. Phụ thuộc vào `application/` và `domain/`.
* **`api/` (Tầng trình diễn / Presentation):** Chứa Express REST Controllers, Validate đầu vào, áp dụng `authMiddleware` và `requireRole`. Chỉ gọi vào `application/` (không chứa SQL nghiệp vụ trực tiếp trong thiết kế mục tiêu).

#### Sơ đồ quan hệ tầng và ranh giới module

```mermaid
graph LR
    subgraph ModuleBoundary ["Ranh giới 1 Phân hệ (VD: Quiz / Identity Module)"]
        API["api/ (Controllers, Route Guards)"] --> APP["application/ (Use Cases, DTOs, Service)"]
        INFRA["infrastructure/ (Repositories, Cache, Adapters)"] --> APP
        APP --> DOM["domain/ (Entities, Value Objects, Repo Interfaces, Domain Events)"]
        INFRA -.->|"Implements Port"| DOM
    end

    subgraph CrossModule ["Giao tiếp liên phân hệ hợp lệ"]
        OtherMod["Module khác (Grading / Notification)"]
        APP -.->|"Publish / Subscribe Domain Event"| EventContract["Shared Contracts / Event Bus"]
        EventContract -.-> OtherMod
    end
```

#### Cấu trúc mã nguồn (Đối chiếu Kiến trúc mục tiêu & Prototype hiện tại)

```text
c:\doan4nguoi\
├── docs\
│   ├── KTKN1_BaoCao_DacTa_NFRs_QAS.md        # Đặc tả NFRs, QAS, Ràng buộc
│   └── KTKN2_ThietKe_KienTruc_4cong1.md       # Thiết kế Kiến trúc 4+1 Views (tài liệu này)
├── backend\
│   ├── src\
│   │   ├── main.ts                            # Composition Root: khởi tạo DB, seed, mount 7 routers (/api/*)
│   │   ├── shared\                            # Shared Kernel dùng chung giữa các module
│   │   │   ├── database\database.service.ts   # Khởi tạo kết nối SQLite & 7 nhóm bảng theo schema logic
│   │   │   ├── database\seed.ts               # Dữ liệu mẫu phục vụ demo & kiểm thử
│   │   │   ├── events\event-bus.ts            # InMemoryEventBus (Singleton Pub/Sub)
│   │   │   ├── kernel\                        # Thư mục chuẩn hóa Contracts/Types dùng chung
│   │   │   └── middleware\auth.middleware.ts  # Xác thực JWT & phân quyền RBAC (requireRole)
│   │   └── modules\                           # 7 Bounded Contexts độc lập
│   │       ├── identity\                      # [Đã đủ 4 tầng] api/, application/, domain/, infrastructure/
│   │       ├── course\                        # [Prototype] api/course.controller.ts (khung application/domain/infra sẵn sàng)
│   │       ├── assignment\                    # [Prototype] api/assignment.controller.ts (có version OCC)
│   │       ├── quiz\                          # [Prototype] api/quiz.controller.ts (có version OCC + QuizSubmitted)
│   │       ├── grading\                       # [Prototype] api/grading.controller.ts (subscribe QuizSubmitted)
│   │       ├── forum\                         # [Prototype] api/forum.controller.ts
│   │       └── notification\                  # [Prototype] api/notification.controller.ts (subscribe events)
│   └── tests\
│       └── ulms.test.ts                       # Integration tests (Jest + Supertest) cho các luồng cốt lõi
└── frontend\
    └── www\index.html                         # Web Client SPA demo (HTML5 + Tailwind CSS + Vanilla JS)
```

> **Quy ước kiểm soát phụ thuộc khi hoàn thiện từ Prototype:** Các module `course`, `assignment`, `quiz`, `grading`, `forum`, `notification` đã được tạo sẵn cấu trúc thư mục `api/`, `application/`, `domain/`, `infrastructure/`. Ở giai đoạn hoàn thiện tiếp theo, truy vấn SQL trong các `*.controller.ts` sẽ được di chuyển xuống `infrastructure/*.repository.ts` và logic xử lý được đưa vào `application/*.service.ts` giống mô hình đã hoàn chỉnh ở module `identity/`.

---

### 2.3. Process View (Khung nhìn tiến trình & Xử lý đồng thời)

Process View mô tả hành vi runtime của hệ thống, các luồng thực thi đồng bộ, xử lý tranh chấp đồng thời, giao tiếp bất đồng bộ và các tiến trình nền.

#### 1. Luồng xử lý Request Runtime (Stateless Pipeline)
* Mọi HTTP request đi qua chuỗi middleware: `CORS` $\rightarrow$ `JSON Body Parser` $\rightarrow$ `authMiddleware` (giải mã JWT stateless, không cần truy vấn phiên ở DB) $\rightarrow$ `requireRole` (RBAC) $\rightarrow$ `Module Controller / UseCase`.
* **Prototype hiện tại:** Chạy trên một tiến trình Node.js Event Loop đơn, dùng `node:sqlite` (`DatabaseSync`) đồng bộ.
* **Kiến trúc mục tiêu:** Chạy đa worker/container phía sau Nginx/Load Balancer với Connection Pool tới PostgreSQL, giúp tận dụng tối đa cơ chế I/O bất đồng bộ của Node.js ở mức 500–5.000 CCU.

#### 2. Xử lý tranh chấp đồng thời (Concurrency Control)
Bài toán cao điểm xảy ra khi hàng nghìn sinh viên cùng nhấn nộp bài thi/bài tập sát deadline hoặc nhấn nút nộp nhiều lần do mạng chập chờn (hoặc mở bài trên 2 thiết bị cùng lúc):
* **Cơ chế Optimistic Concurrency Control (Đã cài đặt trong Prototype):**
  * Bảng `quiz_attempts` và `submissions` đều có cột `version INTEGER NOT NULL DEFAULT 1`.
  * Khi cập nhật bài nộp (`assignment.controller.ts`) hoặc chốt nộp bài thi (`quiz.controller.ts`), câu lệnh SQL kiểm tra điều kiện nguyên tử `WHERE id = ? AND version = ?` kèm `version = version + 1`.
  * Nếu hai yêu cầu đồng thời cùng đọc `version = 1`, chỉ một yêu cầu cập nhật thành công (`changes === 1`); yêu cầu đến sau nhận `changes === 0` và bị chặn với mã lỗi **HTTP 409 Conflict** (hoặc **HTTP 400** nếu trạng thái đã chuyển sang `SUBMITTED`), ngăn hoàn toàn ghi đè dữ liệu hoặc chấm điểm trùng lặp.
* **Cơ chế Idempotency Key & Distributed Draft Cache (Kiến trúc mục tiêu 5.000 CCU):**
  * Client đính kèm `RequestId` (`X-Idempotency-Key`) cho mỗi lần bấm nộp bài. Tầng API kiểm tra khóa idempotency trên **Redis** (`SET key result NX EX 300`). Nếu request bị retry do rớt mạng sau khi server đã xử lý xong, server trả về ngay kết quả cũ (HTTP 200) thay vì báo lỗi giả, đảm bảo trải nghiệm mượt mà cho sinh viên.
  * Kết hợp **Auto-save bản nháp** lên Redis định kỳ (mỗi 15–30 giây) để phục hồi tức thì bài làm nếu trình duyệt đóng đột ngột hoặc dịch vụ restart (đáp ứng QAS-02: **0% mất dữ liệu**).

#### 3. Xử lý bất đồng bộ (Asynchronous Event-Driven Processing)
* **Giai đoạn 1 / Prototype (`InMemoryEventBus`):** Khi `Quiz` hoàn tất nộp bài hoặc `Assignment` tạo bài tập mới, module phát sự kiện `QuizSubmitted` / `AssignmentCreated` / `AssignmentSubmitted` lên `InMemoryEventBus`. Module `Grading` tự động ghi điểm trắc nghiệm và `Notification` tự động sinh thông báo cho sinh viên mà module `Quiz`/`Assignment` không cần gọi trực tiếp vào API của `Grading` hay `Notification`.
* **Giai đoạn 2 (Transactional Outbox + Message Broker):** Khi tách `Quiz` thành microservice riêng, sự kiện được ghi vào bảng `outbox_events` trong **cùng transaction DB** với lệnh lưu bài thi; sau đó một `Outbox Relay Worker` đẩy sự kiện sang **RabbitMQ / Redis Streams**. Điều này loại bỏ rủi ro mất sự kiện nếu tiến trình crash ngay sau khi commit DB (*at-least-once delivery*) và đảm bảo `Grading` xử lý **idempotent** theo `eventId`.

#### 4. Các tiến trình nền (Background Jobs / Scheduled Workers — Kiến trúc mục tiêu)
* **Quiz Auto-Submit Worker:** Quét các phiên `IN_PROGRESS` đã quá `started_at + duration_minutes` (cộng thời gian ân hạn mạng) để tự động chốt bài từ bản nháp Redis và tính điểm.
* **Notification Dispatcher Worker:** Xử lý hàng đợi gửi email/push notification hàng loạt khi giảng viên phát thông báo toàn khóa hoặc toàn trường, tránh làm nghẽn luồng HTTP chính.
* **SIS Sync Cron Job:** Đồng bộ định kỳ danh sách tài khoản sinh viên, giảng viên, lớp học phần theo học kỳ từ Cổng thông tin đào tạo của trường.

#### Sơ đồ Process View

```mermaid
graph TB
    Req["HTTP Request (500 → 5.000 CCU)"] --> Pipeline["Stateless Auth & RBAC Pipeline (JWT)"]

    subgraph SyncPath ["Luồng xử lý đồng bộ (Request Thread / Event Loop)"]
        Pipeline --> IdemGate["Idempotency & Rate Limit Gate (Redis - Mục tiêu)"]
        IdemGate --> UseCase["Module Use Case (Quiz / Assignment / Course)"]
        UseCase --> OCC["Optimistic Locking Transaction (WHERE id=? AND version=?)"]
        OCC --> PrimaryDB[("Relational DB (SQLite Prototype / PostgreSQL Prod)")]
        UseCase -.->|"Auto-save Draft"| RedisCache[("Redis Draft Cache - Mục tiêu")]
    end

    subgraph AsyncPath ["Luồng xử lý bất đồng bộ & Tiến trình nền"]
        OCC -->|"Commit kèm Event / Outbox"| EventBus["Event Bus (In-Memory GĐ1 / RabbitMQ GĐ2)"]
        EventBus -->|"QuizSubmitted"| GradingWorker["Grading Consumer (Tự động vào bảng điểm)"]
        EventBus -->|"QuizSubmitted / AssignmentCreated"| NotifWorker["Notification Consumer (Lưu DB & Gửi Mail)"]
        Timer["Scheduler / Cron"] --> AutoSubmit["Background Worker: Auto-Submit hết giờ & Đồng bộ Đào tạo"]
        AutoSubmit --> RedisCache
        AutoSubmit --> PrimaryDB
    end
```

---

### 2.4. Physical / Deployment View (Khung nhìn triển khai)

Physical / Deployment View thể hiện hạ tầng vật lý, cấu trúc mạng, dịch vụ ngoài và phương án dự phòng theo 2 giai đoạn tiến hóa từ Prototype cục bộ.

#### Bảng 2.2: Lộ trình hạ tầng triển khai theo quy mô

| Môi trường | Quy mô phục vụ | Thành phần hạ tầng & Mạng | Lưu trữ & Dịch vụ ngoài | Dự phòng & Khả dụng (HA/DR) |
| :--- | :--- | :--- | :--- | :--- |
| **Hiện tại (Local Prototype)** | Demo & Kiểm thử chức năng | 01 máy trạm chạy Node.js/Express (`localhost:5000`) + mở trực tiếp `frontend/www/index.html`. | SQLite file (`ulms_database.sqlite`), không dùng Redis/S3 ngoài. | Chưa áp dụng HA; chỉ có endpoint `/health` kiểm tra trạng thái. |
| **Giai đoạn 1 (Thí điểm 1 Khoa)** | **2.000 SV** (500 CCU) | - **DMZ Subnet:** Nginx Reverse Proxy (HTTPS TLS 1.3, Rate Limiting, Static Web hosting).<br>- **App Subnet:** 01–02 Docker containers chạy `U-LMS Modular Monolith` (Active-Passive hoặc 2 replicas nhẹ). | - **Data Subnet:** 01 PostgreSQL Primary (tách schema theo module) + 01 Redis (Draft/Idempotency/Session).<br>- **Storage & External:** MinIO/S3, Cổng đào tạo/SSO, SMTP Server. | - Docker restart policy + Health check `/health`.<br>- Backup PostgreSQL hàng ngày + WAL archiving (**RTO < 15 phút**, NFR-02). |
| **Giai đoạn 2 (Toàn trường)** | **30.000 SV** (5.000 CCU) | - **DMZ:** Cloud Load Balancer / WAF + Nginx Ingress.<br>- **App Subnet (K8s / Docker Swarm):** Cụm `Core LMS` (2–3 pods) + Cụm **`Quiz/Exam Service` tách riêng** (Auto-scaling HPA theo CPU/Request). | - **Data Subnet:** PostgreSQL Primary + Read Replica (phục vụ đọc bài giảng/tra cứu điểm) + Redis Cluster + RabbitMQ Cluster.<br>- S3/MinIO + SSO + SMTP. | - Multi-node failover cho App & DB.<br>- Cô lập lỗi: Nếu cụm `Quiz` quá tải, `Course/Grading/Forum` vẫn hoạt động bình thường (**Uptime $\ge$ 99,5%**). |

#### Sơ đồ Physical / Deployment View (Giai đoạn 1 $\rightarrow$ Giai đoạn 2)

```mermaid
graph TB
    Users["Sinh viên & Giảng viên (Web / Mobile Browser)"] -->|"HTTPS (TLS 1.3)"| LB["DMZ: Load Balancer & Nginx Reverse Proxy (SSL, Rate Limit, Static UI)"]

    subgraph PrivateVPC ["Mạng nội bộ Trường / Cloud VPC"]
        subgraph AppSubnet ["Application Subnet (Docker / Kubernetes)"]
            CorePods["Cụm Core U-LMS (Identity, Course, Assignment, Grading, Forum, Notification)"]
            QuizPods["Cụm Quiz & Exam Service (GĐ1: Chung Core → GĐ2: Tách riêng & Auto-scale)"]
        end

        subgraph DataSubnet ["Data Subnet (Không mở Public Internet)"]
            PG_Master[("PostgreSQL Primary (Schemas theo Module + Outbox)")]
            PG_Replica[("PostgreSQL Read Replica (GĐ2: Đọc bài giảng/điểm)")]
            Redis[("Redis (Draft Cache, Idempotency Lock)")]
            MQ["Message Broker (RabbitMQ / Redis Streams - GĐ2)"]
            ObjStore[("MinIO / S3 Object Storage (Slide, Bài nộp)")]
            Backup[("Automated Backup Storage (Snapshot + WAL)")]
        end
    end

    subgraph ExternalServices ["Dịch vụ ngoài & Hạ tầng trường"]
        UniversitySSO["Cổng Thông tin Đào tạo / SSO"]
        SMTP["SMTP / Email & Push Service"]
        Monitor["Prometheus + Grafana + Centralized Logs"]
    end

    LB --> CorePods
    LB --> QuizPods
    CorePods --> PG_Master
    CorePods --> PG_Replica
    CorePods --> Redis
    CorePods --> ObjStore
    QuizPods --> PG_Master
    QuizPods --> Redis
    QuizPods <--> MQ
    CorePods <--> MQ
    PG_Master -.->|"Streaming Replication"| PG_Replica
    PG_Master -.->|"Daily Snapshot & WAL"| Backup
    CorePods -.->|"REST / OAuth2"| UniversitySSO
    CorePods -.->|"Async Alert"| SMTP
    AppSubnet -.->|"Metrics & Logs"| Monitor
```

#### Phương án mạng, bảo mật và dự phòng (Network, Security & DR)
* **Phân vùng mạng & Bảo mật đường truyền:** Toàn bộ lưu lượng người dùng bắt buộc đi qua HTTPS (TLS 1.3) tại Nginx/Load Balancer (đáp ứng NFR-05). Cơ sở dữ liệu, Redis và Message Broker đặt trong Data Subnet cô lập, chỉ cho phép kết nối từ App Subnet qua firewall nội bộ.
* **Phương án dự phòng & Phục hồi (Backup & Disaster Recovery):**
  * Tách lưu lượng đọc lớn (xem danh sách bài giảng, tra cứu bảng điểm) sang **PostgreSQL Read Replica** ở Giai đoạn 2 để bảo vệ Primary DB trong giờ cao điểm thi cử.
  * Thiết lập sao lưu tự động hằng ngày (Full Snapshot) kết hợp lưu vết giao dịch liên tục (WAL Archiving) giúp khôi phục điểm thời gian (*Point-in-Time Recovery*) với mục tiêu **RTO < 15 phút** và **Uptime $\ge$ 99,5%** theo NFR-02.
  * Bổ sung **Rate Limiting** tại Nginx/API Gateway để chống DDoS hoặc spam API làm sập hệ thống trong giờ thi.

---

### 2.5. Scenario View (+1 Scenarios)

Scenario View xác thực rằng 4 khung nhìn trên phối hợp nhịp nhàng để giải quyết các kịch bản nghiệp vụ và kiến trúc trọng yếu (từ FRs và QAS):

| Mã kịch bản | Tên kịch bản & Liên kết QAS/FR | Các thành phần tham gia | Luồng xử lý chính & Cơ chế đảm bảo chất lượng |
| :--- | :--- | :--- | :--- |
| **S-01** | **Làm bài & Nộp bài thi trắc nghiệm cao điểm (Tranh chấp đồng thời)**<br>*(Liên kết: FR-04, FR-05, QAS-01)* | Client $\rightarrow$ Auth Middleware $\rightarrow$ `Quiz` $\rightarrow$ Redis/Idempotency $\rightarrow$ DB (`version`) $\rightarrow$ Event Bus $\rightarrow$ `Grading` & `Notification` | 1. SV lấy đề qua `GET /api/quizzes/:id/take` (server ẩn `correct_option_index` và tạo `quiz_attempts` với `version=1`).<br>2. Khi 5.000 SV đồng loạt nộp bài (`POST /api/quizzes/:id/submit`), cổng Idempotency chặn gửi lặp; DB dùng Optimistic Locking (`WHERE id=? AND version=?`) chống ghi đè.<br>3. Hệ thống chấm tự động, trả xác nhận < 3s và bắn sự kiện `QuizSubmitted` để `Grading` vào điểm và `Notification` báo kết quả bất đồng bộ. *(Chi tiết tại Mục 4)*. |
| **S-02** | **Nộp & Cập nhật bài tập đa thiết bị kèm thông báo tự động**<br>*(Liên kết: FR-03, FR-07)* | Client $\rightarrow$ `Assignment` $\rightarrow$ Object Storage (Mục tiêu) $\rightarrow$ DB (`submissions`) $\rightarrow$ Event Bus $\rightarrow$ `Notification` | 1. GV tạo bài tập (`POST /api/assignments`) $\rightarrow$ bắn sự kiện `AssignmentCreated` $\rightarrow$ `Notification` tự động gửi thông báo tới toàn bộ SV thuộc `enrollments` của lớp.<br>2. SV nộp bài (`POST /api/assignments/:id/submit`) hoặc nộp lại phiên bản mới. Nếu SV mở 2 tab cập nhật đồng thời, kiểm tra `version` phát hiện sai lệch và trả HTTP `409 Conflict` để tránh ghi đè nhầm bản cũ. |
| **S-03** | **Tự động lưu nháp & Khôi phục phiên thi khi lỗi mạng/sự cố dịch vụ**<br>*(Liên kết: NFR-02, QAS-02)* | Client (`localStorage`) $\leftrightarrow$ API Gateway $\leftrightarrow$ `Quiz` $\leftrightarrow$ Redis Draft Cache $\leftrightarrow$ DB | *(Thiết kế mục tiêu)*:<br>1. Trong lúc làm bài, Client lưu đáp án tạm tại `localStorage` và gửi đồng bộ nháp mỗi 15 giây lên Redis (`quiz:draft:{quizId}:{studentId}`).<br>2. Nếu một container `Quiz` gặp sự cố và tự khởi động lại (< 2 phút), Load Balancer điều hướng request sang container khỏe mạnh khác; SV tải lại trang vẫn lấy được nguyên vẹn đáp án từ Redis + `localStorage`, đảm bảo **0% mất dữ liệu**. |
| **S-04** | **Tiến hóa tách phân hệ Quiz/Exam thành Microservice độc lập**<br>*(Liên kết: NFR-01, QAS-03)* | API Gateway $\rightarrow$ `Quiz Service` (độc lập) $\leftrightarrow$ Message Broker $\leftrightarrow$ `Core U-LMS` | *(Lộ trình Giai đoạn 2)*:<br>1. Nhờ bảng `quizzes`, `questions`, `quiz_attempts` không bị phân hệ khác JOIN trực tiếp và giao tiếp qua sự kiện `QuizSubmitted`, đội ngũ tách mã nguồn `modules/quiz` sang repo/container riêng và cấu hình Outbox + RabbitMQ.<br>2. Cấu hình Nginx/Gateway trỏ `/api/quizzes/*` sang cụm mới có Auto-scaling mà không phải sửa mã nguồn của `Course`, `Forum`, `Assignment` hay `Grading`. |

---

## 3. Đề xuất giải pháp công nghệ toàn diện (Technology Stack)

Bảng dưới đây đối chiếu rõ giữa **công nghệ đang vận hành trong Prototype hiện tại** (đã kiểm chứng trong mã nguồn) và **giải pháp công nghệ đề xuất cho triển khai thực tế** (Giai đoạn 1 & Giai đoạn 2).

| Hạng mục | Công nghệ Prototype hiện tại (Đã kiểm chứng trong repo) | Giải pháp công nghệ đề xuất (Triển khai thực tế GĐ1 & GĐ2) | Lý do lựa chọn & Sự phù hợp với NFRs / Ràng buộc |
| :--- | :--- | :--- | :--- |
| **1. Giao diện (Frontend)** | HTML5, Tailwind CSS (CDN), Vanilla JavaScript (`frontend/www/index.html`) | **React + TypeScript + Vite + Tailwind CSS** (hỗ trợ Responsive Web & PWA cho di động) | Giao diện hiện đại, hỗ trợ state phức tạp (đếm ngược thi online, lưu nháp `localStorage`/IndexedDB offline-first) đáp ứng NFR-06 và QAS-02. |
| **2. Backend & API** | **Node.js + TypeScript + Express** (`backend/src/main.ts`) | **Node.js (LTS) + TypeScript + Express** (hoặc NestJS nếu chuẩn hóa DI) theo chuẩn **Clean Architecture** | Tận dụng thế mạnh I/O bất đồng bộ cho hàng nghìn kết nối đồng thời; giữ nguyên hệ sinh thái TypeScript từ Prototype giúp tiến hóa mượt mà không phải viết lại. |
| **3. Cơ sở dữ liệu (Database)** | **SQLite** tích hợp sẵn qua `node:sqlite` (`DatabaseSync`, `ulms_database.sqlite`) | **PostgreSQL 16+** (GĐ1: 1 instance chia schema theo module; GĐ2: Primary + Read Replica) | SQLite phù hợp demo cục bộ không cần cài server DB, nhưng khóa ghi ở cấp file khi tải cao. PostgreSQL hỗ trợ ACID mạnh, row-level locking, connection pooling và Read Replica cho 30.000 SV. |
| **4. Bộ nhớ đệm & Khóa đồng thời (Cache)** | Chưa có (xử lý trực tiếp trên SQLite) | **Redis 7+** (GĐ1: Standalone; GĐ2: Sentinel / Cluster) | Lưu bản nháp bài thi (Auto-save), lưu **Idempotency Key** chống nộp lặp và cache danh sách khóa học/bài giảng phổ biến giúp P95 < 2s (NFR-03). |
| **5. Xác thực & Phân quyền (AuthN / AuthZ)** | **JWT (`jsonwebtoken`) + `bcryptjs`** + Middleware RBAC (`STUDENT`, `LECTURER`, `ADMIN`) | **JWT (Access Token ngắn hạn + Refresh Token) + OAuth2 / OIDC** tích hợp SSO trường | Đảm bảo xác thực stateless dễ mở rộng ngang; băm mật khẩu an toàn; tương thích chuẩn SSO/OAuth2 của Cổng thông tin đào tạo (Ràng buộc tích hợp). |
| **6. Lưu trữ tệp tin (File Storage)** | Lưu đường dẫn chuỗi (`file_url`) trong DB | **MinIO (Self-hosted) hoặc AWS S3 / Cloud Object Storage** + Presigned URL | Tách file slide, PDF, video và file bài tập dung lượng lớn ra khỏi server ứng dụng; cho phép client upload/download trực tiếp qua Presigned URL để giảm tải Backend. |
| **7. Giao tiếp bất đồng bộ & Hàng đợi** | **`InMemoryEventBus`** (`src/shared/events/event-bus.ts`) | GĐ1: `InMemoryEventBus` + DB Outbox;<br>GĐ2: **RabbitMQ hoặc Redis Streams** | Đáp ứng ghép nối lỏng giữa `Quiz`/`Assignment` với `Grading`/`Notification`; nâng cấp sang Broker + Outbox ở GĐ2 giúp không mất sự kiện khi tách service. |
| **8. Tích hợp hệ thống ngoài** | Chưa kết nối ngoài (dữ liệu tạo bởi `seed.ts`) | **RESTful API / Webhook + Batch Sync Worker** (kết nối Cổng đào tạo, SMTP/SendGrid cho Email) | Đáp ứng ràng buộc tích hợp đồng bộ danh sách sinh viên/lớp học phần và trả bảng điểm về hệ thống quản lý đào tạo tập trung. |
| **9. Logging, Monitoring & Tracing** | `console.log` / `console.error` + endpoint `/health` | **Structured Logging (Pino/Winston) + Prometheus + Grafana + OpenTelemetry + Sentry** | Theo dõi sát P95 latency, tỉ lệ lỗi HTTP 5xx (< 0,1% theo QAS-01), cảnh báo sớm khi CPU/DB quá tải trong kỳ thi để đạt Uptime $\ge$ 99,5%. |
| **10. Kiểm thử, Đóng gói & Triển khai** | **Jest + Supertest** (`backend/tests/ulms.test.ts`), chạy bằng `npm run build && npm start` | **Jest/Supertest + k6 (Load Test 5.000 CCU) + Docker + Nginx + GitHub Actions CI/CD (+ Kubernetes ở GĐ2)** | Tự động hóa kiểm thử hồi quy ($\ge$ 80% coverage - NFR-04), kiểm chứng tải cực đại bằng `k6` trước khi mở rộng toàn trường, đóng gói Docker nhất quán môi trường. |

---

## 4. Sơ đồ tuần tự chi tiết cho nghiệp vụ trọng yếu (Quiz Submission & Concurrency Flow)

Nghiệp vụ trọng yếu được lựa chọn là **Làm bài và Nộp bài thi trắc nghiệm trực tuyến có kiểm soát tranh chấp đồng thời, tự động chấm điểm và đồng bộ thông báo** (`POST /api/quizzes/:id/submit`). Đây là luồng chịu tải cao nhất và nhạy cảm nhất về tính toàn vẹn dữ liệu trong toàn bộ hệ thống U-LMS.

### 4.1. Sơ đồ tuần tự (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor SV as Sinh viên
    participant UI as Giao diện Web (LMS Client)
    participant Auth as Auth & RBAC Middleware
    participant API as Quiz Controller / UseCase
    participant Redis as Redis (Idempotency & Draft Cache)
    participant DB as Quiz Database (quiz_attempts)
    participant Bus as Event Bus / Outbox
    participant Grade as Grading Module
    participant Notif as Notification Module

    Note over SV,UI: Giai đoạn 1: Khởi tạo & Làm bài (Tự động lưu nháp)
    SV->>UI: Mở bài kiểm tra
    UI->>Auth: GET /api/quizzes/{id}/take (Bearer JWT)
    Auth->>API: Xác thực STUDENT hợp lệ
    API->>DB: Kiểm tra/Tạo quiz_attempts (status=IN_PROGRESS, version=1)
    API->>DB: Truy vấn câu hỏi (ẩn correct_option_index)
    DB-->>API: Danh sách câu hỏi
    API-->>UI: HTTP 200 (Đề thi + thời gian làm bài)
    UI-->>SV: Hiển thị đề thi & đồng hồ đếm ngược

    Note over SV,UI: Giai đoạn 2: Nộp bài thi & Xử lý tranh chấp đồng thời
    SV->>UI: Nhấn nút "Nộp bài thi"
    UI->>Auth: POST /api/quizzes/{id}/submit (JWT, Answers, X-Idempotency-Key)
    Auth->>API: Xác thực quyền STUDENT thành công

    API->>Redis: Kiểm tra X-Idempotency-Key (Mục tiêu GĐ1-GĐ2)
    alt Trường hợp A: Request bị gửi lặp do rớt mạng (Idempotency Hit)
        Redis-->>API: Trả về kết quả đã lưu trước đó
        API-->>UI: HTTP 200 (Kết quả cũ — Không chấm lại)
        UI-->>SV: Hiển thị: "Bài thi đã được ghi nhận thành công"
    else Trường hợp B: Yêu cầu mới cần xử lý
        API->>Redis: Lưu bản sao nháp cuối cùng & giữ khóa tạm (Lock)
        API->>DB: Lấy thông tin quiz_attempts hiện tại & đáp án đúng
        alt Bài thi đã ở trạng thái SUBMITTED
            DB-->>API: status == 'SUBMITTED'
            API-->>UI: HTTP 400 ("Bài thi đã được nộp trước đó")
            UI-->>SV: Thông báo bài đã được nộp trước đó
        else Đang IN_PROGRESS -> Tiến hành chấm & ghi nhận
            API->>API: Tính điểm tự động (correctCount / totalQuestions * 10)
            API->>DB: UPDATE quiz_attempts SET status='SUBMITTED', score=?, version=version+1 WHERE id=? AND version=?
            alt Trường hợp C: Xung đột đồng thời (changes == 0)
                DB-->>API: 0 dòng được cập nhật (Version đã bị luồng khác thay đổi)
                API-->>UI: HTTP 409 Conflict ("Xung đột phiên làm bài")
                UI-->>SV: Yêu cầu tải lại trạng thái bài nộp
            else Ghi nhận thành công (changes == 1)
                DB-->>API: Commit thành công
                API->>Bus: Publish Event "QuizSubmitted" (quizId, studentId, score, submittedAt)
                par Xử lý bất đồng bộ qua Event Bus
                    Bus-->>Grade: Tự động INSERT/UPDATE bảng grades
                and
                    Bus-->>Notif: Tạo thông báo kết quả thi trong notifications
                end
                API-->>UI: HTTP 200 (score, correctCount, totalQuestions, submittedAt)
                UI-->>SV: Hiển thị điểm số & thời gian nộp thành công
            end
        end
    end
```

### 4.2. Diễn giải chi tiết luồng tương tác & Đối chiếu Prototype

1. **Bước 1–7 (Lấy đề thi an toàn):** Sinh viên gửi yêu cầu kèm JWT. Middleware kiểm tra vai trò `STUDENT`. Backend tạo bản ghi `quiz_attempts` với `status = 'IN_PROGRESS'`, `version = 1` và chỉ trả về `id, content, options` (loại bỏ hoàn toàn `correct_option_index` để chống lộ đáp án qua Network Inspector).
2. **Bước 8–10 (Gửi yêu cầu nộp bài qua hàng rào xác thực):** Giao diện gửi đáp án dạng Map `{ [questionId]: optionIndex }`. Middleware giải mã JWT để lấy định danh `studentId` đáng tin cậy từ token (không tin tưởng `studentId` gửi từ body).
3. **Bước 11–14 (Chặn gửi lặp — Thiết kế mục tiêu với Redis):** Nếu mạng yếu khiến trình duyệt tự retry cùng `X-Idempotency-Key`, hệ thống trả về đúng kết quả đã chấm thay vì thực thi lại hay trả lỗi gây hoang mang cho thí sinh.
4. **Bước 15–19 (Kiểm tra trạng thái đã nộp):** Nếu sinh viên mở nhiều tab và một tab đã nộp hoàn tất trước đó, yêu cầu sau nhận HTTP `400` kèm điểm số đã ghi nhận.
5. **Bước 20–24 (Chấm điểm & Optimistic Locking tại Database):** Backend tự tính điểm trên server và thực thi câu lệnh cập nhật nguyên tử có điều kiện `WHERE id = ? AND version = ?`. Nếu hai request lọt vào cùng mili-giây với cùng `version = 1`, chỉ một request cập nhật thành công; request thứ hai nhận `changes === 0` và nhận **HTTP 409 Conflict**.
6. **Bước 25–29 (Đồng bộ liên phân hệ qua Event Bus):** Ngay khi DB xác nhận lưu bài thành công, `Quiz` phát sự kiện `QuizSubmitted` lên Event Bus. Phân hệ `Grading` tự động cập nhật bảng `grades` và phân hệ `Notification` tạo thông báo cho sinh viên mà `Quiz` không bị phụ thuộc trực tiếp vào hai phân hệ này.

#### Bảng 4.1: Đối chiếu luồng trong Prototype hiện tại vs. Kiến trúc mục tiêu

| Thành phần trong Sơ đồ tuần tự | Trạng thái trong Prototype (`backend/src/`) | Trạng thái trong Kiến trúc mục tiêu (Production) |
| :--- | :--- | :--- |
| **Auth & RBAC Middleware** | **Đã có:** `authMiddleware`, `requireRole('STUDENT')` dùng JWT (`auth.middleware.ts`). | Bổ sung Refresh Token, tích hợp SSO trường và Rate Limiting tại Nginx. |
| **Ẩn đáp án & Optimistic Locking (`version`)** | **Đã có:** `quiz.controller.ts` ẩn `correct_option_index`, cập nhật `WHERE id = ? AND version = ?`, trả HTTP 400/409 khi nộp trùng. Đã có test gửi 2 request song song trong `backend/tests/ulms.test.ts` (1 request `200`, 1 request `400`). | Giữ nguyên logic nghiệp vụ; chuyển SQL sang lớp `infrastructure/` trên PostgreSQL. |
| **Event Bus & Đồng bộ Grading / Notification** | **Đã có:** `InMemoryEventBus` phát `QuizSubmitted`; `grading.controller.ts` và `notification.controller.ts` đã đăng ký `subscribe('QuizSubmitted')` hoạt động thực tế. | Nâng cấp lên **Outbox Pattern + RabbitMQ/Redis Streams** khi tách `Quiz` thành microservice riêng ở Giai đoạn 2. |
| **Idempotency Key & Draft Save** | **Đã có (mức SQLite):** Lưu `idempotency_keys` (hỗ trợ header `X-Idempotency-Key` cho `assignment` & `quiz` submit) và lưu nháp định kỳ qua `PUT /api/quizzes/:id/draft`. | Triển khai Redis Cluster để lưu nháp 15s/lần và xử lý Idempotent Retry ở tải 5.000 CCU. |

---

## 5. Tài liệu tham khảo

1. Kruchten, P. (1995). *Architectural Blueprints — The "4+1" View Model of Software Architecture*. IEEE Software, 12(6), 42–50.
2. Bass, L., Clements, P., & Kazman, R. (2021). *Software Architecture in Practice* (4th ed.). Addison-Wesley Professional.
3. Richards, M., & Ford, N. (2020). *Fundamentals of Software Architecture: An Engineering Approach*. O'Reilly Media.
4. Newman, S. (2021). *Building Microservices: Designing Fine-Grained Systems* (2nd ed.). O'Reilly Media.
5. Evans, E. (2003). *Domain-Driven Design: Tackling Complexity in the Heart of Software*. Addison-Wesley Professional.
6. Tài liệu đặc tả nội bộ: [KTKN1_BaoCao_DacTa_NFRs_QAS.md](./KTKN1_BaoCao_DacTa_NFRs_QAS.md) — Đặc tả NFRs, QAS và Ràng buộc hệ thống U-LMS.
