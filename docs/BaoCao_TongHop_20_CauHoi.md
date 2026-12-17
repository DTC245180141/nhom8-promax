# BÁO CÁO KIẾN TRÚC PHẦN MỀM TỔNG HỢP (BÀI KIỂM TRA THƯỜNG XUYÊN 1 & 2)

**Đề tài:** Hệ thống Quản lý Học tập cho Trường Đại học (**University Learning Management System — U-LMS**) — Mã đề tài: `78215`  
**Học phần:** Kiến trúc phần mềm (`KTV332`)  

---

# PHẦN I: BÀI KIỂM TRA THƯỜNG XUYÊN 1 — ĐẶC TẢ YÊU CẦU KIẾN TRÚC

## Câu 1. Tên hệ thống, bối cảnh xây dựng, mục tiêu nghiệp vụ và phạm vi chức năng chính

* **Tên hệ thống:** Hệ thống Quản lý Học tập cho Trường Đại học (**University Learning Management System — U-LMS**).
* **Bối cảnh xây dựng:** Trường đại học cần chuyển đổi số toàn diện hoạt động dạy và học trực tuyến. Hệ thống được triển khai thí điểm ban đầu cho quy mô một khoa (**~2.000 sinh viên**, tối đa **500 CCU**) và có lộ trình mở rộng lên quy mô toàn trường (**~30.000 sinh viên**, tối đa **5.000 CCU**) trong các học kỳ tiếp theo.
* **Mục tiêu nghiệp vụ:**
  * Tin học hóa và chuẩn hóa quy trình dạy – học – đánh giá trực tuyến giữa giảng viên và sinh viên.
  * Đảm bảo hệ thống vận hành ổn định trong các đợt cao điểm (nộp bài, thi trực tuyến), dễ bảo trì và có khả năng tiến hóa cấu trúc linh hoạt theo lộ trình tăng trưởng quy mô người dùng mà không phải xây dựng lại từ đầu.
* **Phạm vi chức năng chính:**
  1. Quản lý tài khoản và phân quyền (`STUDENT`, `LECTURER`, `ADMIN`).
  2. Quản lý lớp học phần và ghi danh sinh viên.
  3. Quản lý bài giảng và tài liệu học tập.
  4. Quản lý bài tập và thu bài trực tuyến.
  5. Quản lý kiểm tra/thi trắc nghiệm trực tuyến.
  6. Diễn đàn thảo luận theo lớp học phần.
  7. Quản lý điểm số và tổng hợp bảng điểm.
  8. Quản lý và phát thông báo tự động/điều hành.

---

## Câu 2. Các nhóm người dùng, Stakeholder chính và mối quan tâm (Concerns)

| STT | Nhóm Stakeholder | Vai trò | Mối quan tâm chính đối với hệ thống (Concerns) |
| :---: | :--- | :--- | :--- |
| 1 | **Sinh viên** | Người dùng cuối (End-user) | Truy cập bài giảng nhanh, không giật lag; giao diện dễ thao tác trên máy tính và di động; nộp bài tập và làm bài thi ổn định, không mất dữ liệu khi mạng chập chờn; nhận thông báo và xem điểm kịp thời. |
| 2 | **Giảng viên** | Người dùng cuối (End-user) | Đăng tải tài liệu, giao bài tập, tạo đề kiểm tra thuận tiện; chấm điểm nhanh chóng (tự động trắc nghiệm, hỗ trợ tự luận); quản lý thảo luận lớp học hiệu quả; bảo đảm tính chính xác và an toàn của điểm số. |
| 3 | **Quản trị viên hệ thống (Admin / IT Ops)** | Vận hành & Bảo trì | Hệ thống dễ giám sát, sao lưu và khôi phục; chịu tải tốt trong các khung giờ cao điểm (kỳ thi, hạn nộp bài); dễ dàng mở rộng quy mô từ 1 khoa lên toàn trường mà không làm gián đoạn dịch vụ. |
| 4 | **Ban Giám hiệu / Phòng Đào tạo** | Chủ đầu tư / Quản lý nghiệp vụ | Chi phí đầu tư ban đầu hợp lý; dữ liệu người học, lớp học và kết quả học tập nhất quán, tuân thủ quy chế đào tạo; tích hợp được với Cổng thông tin đào tạo / SSO của trường. |
| 5 | **Nhóm phát triển phần mềm (Dev Team)** | Xây dựng & Nâng cấp | Cấu trúc phân hệ rõ ràng, ranh giới độc lập để 4 thành viên phát triển song song; dễ kiểm thử hồi quy và dễ dàng tách dịch vụ về sau khi quy mô tăng. |

---

## Câu 3. Danh sách yêu cầu chức năng cốt lõi (Functional Requirements)

| Mã YC | Phân hệ | Mô tả yêu cầu chức năng cốt lõi |
| :---: | :--- | :--- |
| **FR-01** | Quản lý Tài khoản & Lớp học (`identity`, `course`) | Đăng nhập, xác thực và phân quyền người dùng (Sinh viên, Giảng viên, Quản trị viên); quản lý và đồng bộ danh sách người học, giảng viên và lớp học phần theo từng học kỳ. |
| **FR-02** | Quản lý Bài giảng (`course`) | Giảng viên tải lên, phân loại và cập nhật tài liệu học tập (văn bản, slide, liên kết); sinh viên tra cứu, xem và tải tài liệu theo từng lớp học phần đã đăng ký. |
| **FR-03** | Quản lý Bài tập (`assignment`) | Giảng viên tạo bài tập và thiết lập thời hạn nộp; sinh viên nộp bài trực tuyến; hệ thống ghi nhận thời gian nộp và hỗ trợ cơ chế lưu vết/phiên bản (`version`) để tránh thất lạc hoặc ghi đè bài nộp. |
| **FR-04** | Quản lý Kiểm tra (`quiz`) | Giảng viên thiết lập ngân hàng câu hỏi và tạo đề kiểm tra giới hạn thời gian; sinh viên làm bài trực tuyến (hệ thống ẩn đáp án đúng), tự động lưu bài định kỳ và tự động thu bài khi hết giờ. |
| **FR-05** | Quản lý Điểm (`grading`) | Tự động chấm điểm đối với câu hỏi trắc nghiệm ngay khi nộp bài; cung cấp giao diện cho giảng viên chấm điểm tự luận; tổng hợp bảng điểm lớp học phần và cho phép sinh viên tra cứu điểm cá nhân. |
| **FR-06** | Diễn đàn thảo luận (`forum`) | Tạo chủ đề thảo luận theo từng lớp học phần hoặc bài học cụ thể; cho phép giảng viên và sinh viên trao đổi, đăng bình luận và giải đáp thắc mắc học tập. |
| **FR-07** | Quản lý Thông báo (`notification`) | Phát thông báo tự động theo sự kiện (khi có bài tập mới, công bố điểm thi) và phát thông báo điều hành từ giảng viên/nhà trường đến từng nhóm sinh viên. |

---

## Câu 4 & Câu 5. Yêu cầu phi chức năng (NFRs) kèm tiêu chí định lượng và điều kiện kiểm chứng

| Mã NFR | Thuộc tính chất lượng | Mô tả yêu cầu | Tiêu chí định lượng / Điều kiện kiểm chứng |
| :---: | :--- | :--- | :--- |
| **NFR-01** | **Khả năng tiến hóa & Mở rộng (Evolvability & Scalability)** | Hệ thống đáp ứng tốt quy mô ban đầu một khoa và có khả năng mở rộng lên toàn trường mà không phải tái thiết kế toàn bộ hệ thống. | - Giai đoạn 1: Phục vụ **2.000 sinh viên** (tối đa **500 CCU**).<br>- Giai đoạn 2: Phục vụ **30.000 sinh viên** (tối đa **5.000 CCU**).<br>- Thời gian tách một phân hệ chịu tải cao (VD: `Quiz`) thành dịch vụ độc lập **< 2 tuần**, không làm gián đoạn các phân hệ còn lại. |
| **NFR-02** | **Tính sẵn sàng & Độ tin cậy (Availability & Reliability)** | Hệ thống hoạt động liên tục trong suốt học kỳ; đảm bảo an toàn dữ liệu bài nộp và bài làm của sinh viên khi xảy ra lỗi tạm thời. | - Mức độ sẵn sàng (Uptime) đạt **$\ge$ 99,5%** trong học kỳ (thời gian gián đoạn ngoài kế hoạch **$\le$ 3,6 giờ/tháng**).<br>- Tỉ lệ mất mát dữ liệu bài nộp/bài thi bằng **0%**.<br>- Thời gian phục hồi hoạt động (**RTO**) **< 15 phút** khi gặp sự cố phần mềm/dịch vụ tạm thời. |
| **NFR-03** | **Hiệu năng (Performance)** | Đảm bảo tốc độ phản hồi nhanh khi sinh viên truy cập tài liệu và gửi dữ liệu bài làm trong các khung giờ cao điểm. | - **P95** thời gian phản hồi khi tải trang hoặc xem bài giảng **< 2 giây** ở mức tải 5.000 CCU.<br>- Thời gian xử lý và trả mã xác nhận nộp bài tập/bài thi **< 3 giây**.<br>- Tỉ lệ lỗi hệ thống (HTTP 5xx) **< 0,1%**. |
| **NFR-04** | **Khả năng bảo trì (Maintainability)** | Các phân hệ có ranh giới rõ ràng; việc sửa đổi nghiệp vụ của một phân hệ không gây lỗi lan truyền sang các phân hệ khác. | - Sửa đổi logic nghiệp vụ trong 1 phân hệ tác động **0%** (0 dòng code phải sửa) đến các phân hệ khác.<br>- Độ bao phủ kiểm thử tự động (Test Coverage) cho các luồng nghiệp vụ cốt lõi đạt **$\ge$ 80%**. |
| **NFR-05** | **Bảo mật (Security)** | Đảm bảo an toàn dữ liệu đề thi, điểm số và thông tin cá nhân của người học và giảng viên. | - **100%** dữ liệu truyền tải qua mạng được mã hóa (HTTPS/TLS 1.3).<br>- Kiểm soát truy cập RBAC chặt chẽ: sinh viên chỉ xem được điểm của chính mình và tài liệu lớp đã ghi danh (kiểm thử phân quyền đạt **100%**); đáp án đúng bị ẩn hoàn toàn khi làm bài thi. |
| **NFR-06** | **Khả năng sử dụng (Usability)** | Giao diện trực quan, thân thiện, dễ tiếp cận trên cả trình duyệt máy tính và thiết bị di động. | - Sinh viên mới thao tác thành công việc tìm kiếm tài liệu và nộp bài tập đầu tiên trong thời gian **< 5 phút** mà không cần đào tạo hướng dẫn. |

> *Lưu ý nghiệm thu:* Các chỉ số định lượng trên là mục tiêu thiết kế cho môi trường Production (Giai đoạn 1 & 2), cần được kiểm chứng bằng công cụ kiểm thử tải (`k6`), kiểm thử phân quyền tự động và diễn tập khôi phục trước khi đưa vào vận hành chính thức.

---

## Câu 6. Phân loại mức độ ưu tiên NFRs và giải thích lý do

| Mức độ ưu tiên | Mã NFR | Lý do ưu tiên dựa trên mục tiêu hệ thống |
| :---: | :--- | :--- |
| **Cao (High)** | **NFR-01** (Tiến hóa & Mở rộng)<br>**NFR-02** (Sẵn sàng & Tin cậy)<br>**NFR-04** (Bảo trì)<br>**NFR-05** (Bảo mật) | Đây là các **động lực kiến trúc (Architectural Drivers)** quyết định sự thành công của dự án: (1) Đảm bảo lộ trình mở rộng từ 2.000 lên 30.000 sinh viên không phải đập đi xây lại; (2) Đảm bảo vận hành liên tục và tuyệt đối không mất bài thi/bài nộp; (3) Cô lập ranh giới để nhóm phát triển song song; (4) Bảo vệ đề thi, điểm số và dữ liệu cá nhân. |
| **Trung bình (Medium)** | **NFR-03** (Hiệu năng) | Hiệu năng cao điểm ảnh hưởng trực tiếp đến trải nghiệm khi xem tài liệu và nộp bài; các ngưỡng P95 < 2s và nộp bài < 3s được đặt ra để thiết kế cơ chế caching/queue và tối ưu dần theo từng giai đoạn tải. |
| **Thấp (Low)** | **NFR-06** (Khả năng sử dụng) | Cần thiết cho trải nghiệm người dùng, tuy nhiên luồng thao tác LMS đã theo chuẩn quen thuộc trong môi trường đại học và có thể cải thiện liên tục qua phản hồi người dùng mà không làm thay đổi cấu trúc kiến trúc lõi. |

---

## Câu 7 & Câu 8. Kịch bản chất lượng (Quality Attribute Scenarios — QAS)

### QAS-01: Kịch bản về Hiệu năng (Gắn với NFR-03)
* **Nguồn kích thích (Source):** 5.000 sinh viên toàn trường (người dùng đồng thời).
* **Kích thích (Stimulus):** Đồng loạt gửi yêu cầu truy xuất tài liệu bài giảng và nhấn nộp bài tập/bài thi trong 5 phút cuối cùng trước thời hạn chót (deadline).
* **Môi trường (Environment):** Hệ thống đang vận hành ở Giai đoạn 2 (quy mô toàn trường 30.000 sinh viên) trong tuần lễ cao điểm của học kỳ.
* **Thành phần bị tác động (Artifact):** Phân hệ Quản lý Bài giảng (`Course`), Phân hệ Quản lý Bài tập/Kiểm tra (`Assignment`/`Quiz`), Bộ nhớ đệm (Redis) và Cơ sở dữ liệu.
* **Phản hồi (Response):** Hệ thống tiếp nhận các yêu cầu nộp bài, kiểm tra trùng lặp (Idempotency) và kiểm soát phiên bản (Optimistic Locking), duy trì phân bổ tải ổn định và trả về mã xác nhận tiếp nhận bài làm thành công cho sinh viên.
* **Thước đo phản hồi (Response Measure):** **95%** yêu cầu xem tài liệu phản hồi trong **< 2 giây**; **100%** yêu cầu nộp bài nhận được phản hồi tiếp nhận trong **< 3 giây**; tỉ lệ phát sinh lỗi hệ thống (HTTP 5xx) **< 0,1%**.

### QAS-02: Kịch bản về Tính sẵn sàng & Độ tin cậy (Gắn với NFR-02)
* **Nguồn kích thích (Source):** Lỗi tiến trình phần mềm nội bộ hoặc nghẽn kết nối mạng tạm thời.
* **Kích thích (Stimulus):** Một container dịch vụ tiếp nhận bài thi của phân hệ `Quiz` bị dừng hoạt động đột ngột trong khi 1.000 sinh viên đang thao tác làm bài thi trực tuyến giữa kỳ.
* **Môi trường (Environment):** Trong khung thời gian làm bài thi chính thức có giám sát của học kỳ.
* **Thành phần bị tác động (Artifact):** Phân hệ Quản lý Kiểm tra (`Quiz`), Redis Draft Cache và Load Balancer.
* **Phản hồi (Response):** Hệ thống phát hiện sự cố thông qua cơ chế Health Check, điều hướng lưu lượng sang các instance khỏe mạnh, kích hoạt lưu trữ tạm bài làm ở phía máy trạm (`localStorage`) và bộ đệm Redis, tự động khởi động lại tiến trình lỗi và đồng bộ lại toàn bộ dữ liệu bài làm khi dịch vụ hoạt động trở lại.
* **Thước đo phản hồi (Response Measure):** Thời gian phát hiện và khôi phục dịch vụ **< 2 phút** (đạt ngưỡng RTO < 15 phút); **0%** dữ liệu câu trả lời của sinh viên bị thất lạc; mức độ sẵn sàng chung của học kỳ duy trì **$\ge$ 99,5%**.

### QAS-03: Kịch bản về Khả năng tiến hóa (Gắn với NFR-01 & NFR-04)
* **Nguồn kích thích (Source):** Ban Giám hiệu và Phòng Đào tạo nhà trường.
* **Kích thích (Stimulus):** Quyết định mở rộng hệ thống từ phạm vi một khoa (2.000 sinh viên) ra toàn trường (30.000 sinh viên) và yêu cầu tách riêng phân hệ Kiểm tra (`Quiz`) để triển khai và mở rộng độc lập nhằm phục vụ các kỳ thi tập trung.
* **Môi trường (Environment):** Trong giai đoạn chuyển tiếp học kỳ (hệ thống vẫn đang duy trì phục vụ việc tra cứu điểm và tiếp nhận thông báo).
* **Thành phần bị tác động (Artifact):** Cấu trúc kiến trúc toàn hệ thống và Phân hệ Quản lý Kiểm tra (`Quiz`).
* **Phản hồi (Response):** Đội ngũ phát triển trích xuất phân hệ `Quiz` thành một dịch vụ độc lập dựa trên các hợp đồng giao tiếp (Interfaces/APIs) và sự kiện (`QuizSubmitted`) đã thiết lập từ trước, không cần sửa đổi mã nguồn xử lý của các phân hệ `Course`, `Grading`, `Forum` hay `Notification`.
* **Thước đo phản hồi (Response Measure):** Thời gian hoàn thành việc phân tách và đưa vào vận hành **< 2 tuần**; số dòng mã nguồn bị chỉnh sửa ở các phân hệ khác bằng **0**; thời gian dừng dịch vụ toàn hệ thống (downtime) trong quá trình chuyển đổi **< 30 phút**.

---

## Câu 9. Các ràng buộc hệ thống (System Constraints)

| Nhóm ràng buộc | Nội dung ràng buộc cụ thể |
| :--- | :--- |
| **Ràng buộc tiến hóa & nền tảng** | Triển khai bắt buộc theo 2 giai đoạn rõ rệt (1 Khoa $\rightarrow$ Toàn trường); hệ thống phải chạy được trên hạ tầng máy chủ/Docker phổ thông, kiến trúc ban đầu tinh gọn nhưng thiết lập ranh giới phân hệ rõ ràng để tránh đập đi xây lại. |
| **Ràng buộc công nghệ** | Sử dụng hệ sinh thái web chuẩn hóa (**TypeScript / Node.js / Express** ở Backend; **HTML5 / React / Tailwind CSS** ở Frontend; CSDL quan hệ **SQLite** cho prototype và **PostgreSQL** cho production) để tận dụng kỹ năng sẵn có của nhóm và dễ bảo trì lâu dài. |
| **Ràng buộc dữ liệu** | Nghiệp vụ giữa các phân hệ có tính liên kết chặt chẽ; bắt buộc duy trì tính toàn vẹn và nhất quán của các thực thể dữ liệu cốt lõi: **Người học, Lớp học phần và Học kỳ**. |
| **Ràng buộc tích hợp** | Thiết lập sẵn các giao diện/API chuẩn để tích hợp với hạ tầng CNTT của trường: Cổng quản lý tài khoản định danh sinh viên (SSO), Hệ thống quản lý đào tạo và Cổng quản lý điểm tập trung. |
| **Ràng buộc ngân sách, thời gian & nhân lực** | Ngân sách hạ tầng giai đoạn thí điểm bị giới hạn; đội ngũ phát triển gồm **4 thành viên** cần hoàn thành bản thử nghiệm trong khung thời gian **1 học kỳ**. |
| **Ràng buộc bảo mật & pháp lý** | Tuân thủ quy định bảo vệ dữ liệu cá nhân của người học và giảng viên; đáp ứng quy chế quản lý đào tạo đại học, quy định bảo mật đề thi và lưu trữ kết quả học tập của Bộ GD&ĐT và Nhà trường. |

---

# PHẦN II: BÀI KIỂM TRA THƯỜNG XUYÊN 2 — THIẾT KẾ KIẾN TRÚC 4+1 VIEWS

## Câu 1. Đề xuất các phong cách / mẫu kiến trúc phù hợp

Dựa trên bài toán tiến hóa từ **2.000 SV (500 CCU)** lên **30.000 SV (5.000 CCU)** với ràng buộc ngân sách và nhân lực 4 người trong 1 học kỳ, nhóm đề xuất **3 phương án kiến trúc ứng viên**:

1. **Phương án 1 — Monolith phân tầng cổ điển (Layered Monolith Architecture):**
   * Toàn bộ hệ thống tổ chức thành một khối thống nhất theo các tầng ngang (*Presentation $\rightarrow$ Business Logic $\rightarrow$ Data Access $\rightarrow$ Shared Database*). Các nghiệp vụ truy cập tự do vào các bảng trong cùng một CSDL.
2. **Phương án 2 — Microservices ngay từ ngày đầu (Microservices from Day 1):**
   * Tách ngay 7 phân hệ thành 7 dịch vụ độc lập (`Identity`, `Course`, `Assignment`, `Quiz`, `Grading`, `Forum`, `Notification`), mỗi dịch vụ có CSDL riêng (*Database-per-Service*), giao tiếp qua API Gateway và Message Broker (RabbitMQ/Kafka) kèm cơ chế Saga.
3. **Phương án 3 (Đề xuất) — Modular Monolith tiến hóa kết hợp Event-Driven nội bộ (Evolutionary Modular Monolith + Internal Event-Driven Architecture):**
   * Giai đoạn 1 đóng gói thành **một đơn vị triển khai duy nhất (Single Deployable Unit)** để tối ưu chi phí và tốc độ phát triển, nhưng bên trong chia chặt chẽ thành **7 Bounded Contexts** theo **Clean Architecture (Ports & Adapters)**.
   * Mỗi phân hệ sở hữu tập bảng/schema riêng, giao tiếp liên phân hệ qua **Contracts** hoặc **Domain Events bất đồng bộ** (`Event Bus`). Giai đoạn 2 sẵn sàng trích xuất phân hệ chịu tải cao (`Quiz`) thành Microservice độc lập.

---

## Câu 2. Phân tích ưu điểm và nhược điểm của từng phương án

| Khía cạnh đánh giá | Phương án 1: Layered Monolith | Phương án 2: Microservices (Day 1) | Phương án 3 (Đề xuất): Evolutionary Modular Monolith + Event-Driven |
| :--- | :--- | :--- | :--- |
| **Hiệu năng** | **Cao ở quy mô nhỏ** (gọi hàm in-process); dễ nghẽn cổ chai toàn hệ thống khi 5.000 CCU thi cùng lúc. | **Có độ trễ mạng (Network/Serialization)** cho các luồng gọi chéo; bù lại scale ngang từng dịch vụ tốt ở tải lớn. | **Rất cao ở GĐ1** (in-process); **Đáp ứng tốt ở GĐ2** nhờ tách riêng cụm `Quiz` để auto-scale độc lập. |
| **Chi phí** | **Rất thấp:** 1 app server, 1 DB, ít nhân lực Ops. | **Rất cao:** Nhiều container, API Gateway, Broker, hệ thống tracing phân tán và đội DevOps chuyên sâu. | **Tối ưu theo lộ trình:** GĐ1 chi phí thấp như Monolith; GĐ2 chỉ tăng chi phí cho cụm `Quiz` chịu tải cao. |
| **Khả năng mở rộng** | **Kém:** Chỉ scale cả khối (coarse-grained); khó tách riêng `Quiz`. | **Tốt nhất về lý thuyết**, nhưng dư thừa và quá tải ở GĐ1 (2.000 SV). | **Tối ưu nhất:** Đáp ứng NFR-01 & QAS-03 — gọn nhẹ ở GĐ1, tách `Quiz` trong < 2 tuần ở GĐ2. |
| **Độ phức tạp** | **Thấp ban đầu**, nhưng dễ thành *Big Ball of Mud* khi code đan xen. | **Rất cao ngay từ đầu:** Giao dịch phân tán (Saga), Eventual Consistency, lỗi mạng từng phần. | **Trung bình, có kiểm soát:** Không có độ phức tạp phân tán ở GĐ1; chỉ đòi hỏi kỷ luật giữ ranh giới module. |
| **Khả năng bảo trì** | **Khó về dài hạn:** Sửa 1 phân hệ dễ gây lỗi dây chuyền sang phân hệ khác. | **Tốt ở cấp dịch vụ**, nhưng kiểm thử tích hợp end-to-end phức tạp. | **Cao (đáp ứng NFR-04):** Ranh giới module cô lập lỗi; chạy test tích hợp đơn giản trên 1 tiến trình ở GĐ1. |

---

## Câu 3. Lựa chọn phương án kiến trúc cuối cùng và giải thích lý do

* **Quyết định cuối cùng:** Chọn **Phương án 3 — Evolutionary Modular Monolith kết hợp Event-Driven nội bộ**, áp dụng **Clean Architecture (Ports & Adapters)** cho từng phân hệ.
* **Giải thích lý do dựa trên FRs, NFRs và Ràng buộc:**
  * **Theo FR-01 $\rightarrow$ FR-07:** 7 phân hệ ánh xạ 1-1 thành 7 Bounded Contexts độc lập, cho phép nhóm 4 người chia module phát triển song song.
  * **Theo NFR-01 & QAS-03:** Đáp ứng mượt mà lộ trình tăng trưởng gấp 15 lần (2.000 $\rightarrow$ 30.000 SV) mà không phải viết lại hệ thống; tách `Quiz` mất < 2 tuần.
  * **Theo NFR-02 & NFR-03 (QAS-01, QAS-02):** Ở GĐ1 dùng ACID transaction + Optimistic Locking (`version`) trên 1 DB duy nhất; ở GĐ2 tách `Quiz` + Redis Draft Cache/Idempotency để đạt P95 < 2s và 0% mất dữ liệu.
  * **Theo NFR-04:** Clean Architecture tách biệt `domain/` và `application/` khỏi framework/DB, giúp sửa đổi 1 module không ảnh hưởng module khác và dễ đạt Test Coverage $\ge$ 80%.
  * **Theo Ràng buộc ngân sách, thời gian & dữ liệu:** Hoàn thành bản thí điểm trong 1 học kỳ với chi phí tối thiểu, đồng thời đảm bảo nhất quán chặt chẽ cho `Người học – Lớp học phần – Học kỳ`.

> *Đối chiếu Prototype:* Mã nguồn hiện tại (`backend/src/modules/`) đã triển khai cấu trúc Modular Monolith 7 phân hệ, `InMemoryEventBus` và cơ chế `version` OCC. Trong đó `identity/` đã tách đủ 4 tầng (`api/`, `application/`, `domain/`, `infrastructure/`); 6 module còn lại đang ở mức prototype controller gọi trực tiếp SQLite và có sẵn khung thư mục 4 tầng để chuẩn hóa dần lên sản phẩm hoàn chỉnh.

---

## Câu 4. Logical View (Khung nhìn logic)

Logical View phân rã U-LMS thành **7 Bounded Contexts nghiệp vụ**, **1 Shared Kernel** và **các hệ thống ngoài**:

| Thành phần | Trách nhiệm nghiệp vụ chính | Dữ liệu sở hữu | Quan hệ & Giao tiếp |
| :--- | :--- | :--- | :--- |
| **1. `identity`** | Đăng nhập, cấp/xác thực JWT, phân quyền RBAC (`STUDENT`, `LECTURER`, `ADMIN`). | `users` | Cung cấp AuthN/RBAC Guard qua `Shared Kernel`; tích hợp SSO trường. |
| **2. `course`** | Quản lý lớp học phần, ghi danh sinh viên, quản lý bài giảng/tài liệu. | `courses`, `enrollments`, `lectures` | Cung cấp ngữ cảnh lớp học phần & danh sách SV cho `Assignment`, `Quiz`, `Forum`, `Notification`. |
| **3. `assignment`** | Giao bài tập, nộp/cập nhật bài làm kèm kiểm soát phiên bản (`version`). | `assignments`, `submissions` | Phát sự kiện `AssignmentCreated`, `AssignmentSubmitted` lên Event Bus. |
| **4. `quiz`** | Quản lý đề thi, ngân hàng câu hỏi, phiên thi giới hạn giờ (ẩn đáp án), chấm tự động. | `quizzes`, `questions`, `quiz_attempts` | Phát sự kiện `QuizSubmitted` lên Event Bus; sẵn sàng tách microservice ở GĐ2. |
| **5. `grading`** | Tổng hợp bảng điểm lớp học phần (trắc nghiệm tự động + tự luận), tra cứu điểm. | `grades` | Lắng nghe `QuizSubmitted` để tự động ghi/cập nhật điểm. |
| **6. `forum`** | Quản lý bài viết thảo luận và bình luận hỏi đáp theo lớp học phần. | `forum_posts`, `forum_comments` | Tham chiếu `course_id` từ `Course` và tác giả từ `Identity`. |
| **7. `notification`** | Phát thông báo tự động theo sự kiện và thông báo điều hành hàng loạt. | `notifications` | Lắng nghe `AssignmentCreated`, `QuizSubmitted` từ Event Bus; gửi Email/Push. |
| **Shared Kernel** | Hạ tầng lõi: `authMiddleware`, `requireRole`, `InMemoryEventBus`, `DatabaseService`. | Không sở hữu bảng nghiệp vụ | Dùng chung qua interface chuẩn, không chứa logic nghiệp vụ riêng. |

```mermaid
graph TD
    Client["Web / Mobile Client"] --> Gateway["API Router / Auth & RBAC Middleware"]

    subgraph ULMS ["U-LMS Modular Monolith Core"]
        Gateway --> Identity["Identity & Access"]
        Gateway --> Course["Course & Lecture"]
        Gateway --> Assign["Assignment"]
        Gateway --> Quiz["Quiz & Exam"]
        Gateway --> Grade["Grading"]
        Gateway --> Forum["Forum"]
        Gateway --> Notif["Notification"]

        Quiz -.->|"Publish: QuizSubmitted"| Bus["Event Bus (In-Memory / Broker)"]
        Assign -.->|"Publish: AssignmentCreated / Submitted"| Bus
        Bus -.->|"Subscribe: Auto-record grade"| Grade
        Bus -.->|"Subscribe: Send alert"| Notif
    end

    subgraph DataSchemas ["Logical Data Schemas (Tách theo Bounded Context)"]
        Identity --> S_ID[("users")]
        Course --> S_CR[("courses, enrollments, lectures")]
        Assign --> S_AS[("assignments, submissions")]
        Quiz --> S_QZ[("quizzes, questions, quiz_attempts")]
        Grade --> S_GR[("grades")]
        Forum --> S_FR[("forum_posts, forum_comments")]
        Notif --> S_NT[("notifications")]
    end
```

---

## Câu 5. Development View (Khung nhìn phát triển)

Mã nguồn được tổ chức theo **Modular Monolith + Clean Architecture (4 tầng trong mỗi module)**:
* `domain/`: Entities, Value Objects, Domain Events, Repository Interfaces (Ports). Không phụ thuộc framework hay DB.
* `application/`: Use Cases / Services, DTOs, điều phối transaction và publish domain event. Chỉ phụ thuộc `domain/`.
* `infrastructure/`: Hiện thực Repository (SQLite/PostgreSQL), Redis Adapter, External APIs. Phụ thuộc `application/` và `domain/`.
* `api/`: Express REST Controllers, Validate đầu vào, `authMiddleware`, `requireRole`. Chỉ gọi vào `application/`.

```text
c:\doan4nguoi\
├── docs\
│   ├── KTKN1_BaoCao_DacTa_NFRs_QAS.md
│   ├── KTKN2_ThietKe_KienTruc_4cong1.md
│   └── BaoCao_TongHop_20_CauHoi.md
├── backend\
│   ├── src\
│   │   ├── main.ts                            # Composition Root (Express, mount 7 routers)
│   │   ├── shared\                            # database/, events/, kernel/, middleware/
│   │   └── modules\                           # identity/ (đủ 4 tầng), course/, assignment/, quiz/, grading/, forum/, notification/
│   └── tests\ulms.test.ts                     # Jest + Supertest integration tests
└── frontend\www\index.html                    # SPA Web Client Demo
```

---

## Câu 6. Process View (Khung nhìn tiến trình & Xử lý đồng thời)

1. **Luồng xử lý Request Runtime (Stateless Pipeline):** Request đi qua `CORS` $\rightarrow$ `JSON Parser` $\rightarrow$ `authMiddleware` (giải mã JWT stateless) $\rightarrow$ `requireRole` (RBAC) $\rightarrow$ `Module UseCase`.
2. **Xử lý tranh chấp đồng thời (Concurrency Control):**
   * **Optimistic Locking (Đã cài đặt trong Prototype):** Bảng `quiz_attempts` và `submissions` có cột `version INTEGER DEFAULT 1`. Khi nộp bài, câu lệnh SQL thực thi nguyên tử `WHERE id = ? AND version = ?` kèm `version = version + 1`. Nếu 2 request gửi đồng thời, request thứ hai nhận `changes === 0` và trả **HTTP 409 Conflict** (hoặc **HTTP 400** nếu đã `SUBMITTED`), chống ghi đè và chấm điểm trùng lặp.
   * **Idempotency Key & Draft Cache (Mục tiêu 5.000 CCU):** Dùng Redis kiểm tra `X-Idempotency-Key` để trả lại kết quả cũ (HTTP 200) khi client retry do rớt mạng, kết hợp auto-save nháp mỗi 15 giây.
3. **Xử lý bất đồng bộ (Asynchronous Event-Driven):**
   * GĐ1 dùng `InMemoryEventBus` (`QuizSubmitted`, `AssignmentCreated`, `AssignmentSubmitted`) giúp `Quiz` tách rời `Grading` và `Notification`.
   * GĐ2 nâng cấp lên **Transactional Outbox + RabbitMQ / Redis Streams** để đảm bảo không mất sự kiện (*at-least-once delivery*) khi tách service.
4. **Tiến trình nền (Background Workers - Mục tiêu):** `Quiz Auto-Submit Worker` (tự động thu bài quá giờ), `Notification Dispatcher Worker` (gửi email/push hàng loạt), `SIS Sync Cron Job` (đồng bộ danh sách từ Cổng đào tạo).

```mermaid
graph TB
    Req["HTTP Request (500 → 5.000 CCU)"] --> Pipeline["Stateless Auth & RBAC Pipeline (JWT)"]

    subgraph SyncPath ["Luồng đồng bộ"]
        Pipeline --> IdemGate["Idempotency & Rate Limit (Redis - Mục tiêu)"]
        IdemGate --> UseCase["Module Use Case (Quiz / Assignment)"]
        UseCase --> OCC["Optimistic Locking (WHERE id=? AND version=?)"]
        OCC --> PrimaryDB[("SQLite Prototype / PostgreSQL Prod")]
        UseCase -.->|"Auto-save Draft"| RedisCache[("Redis Draft Cache")]
    end

    subgraph AsyncPath ["Luồng bất đồng bộ & Tiến trình nền"]
        OCC -->|"Commit kèm Event / Outbox"| EventBus["Event Bus (In-Memory GĐ1 / RabbitMQ GĐ2)"]
        EventBus -->|"QuizSubmitted"| GradingWorker["Grading Consumer"]
        EventBus -->|"QuizSubmitted / AssignmentCreated"| NotifWorker["Notification Consumer"]
        Timer["Scheduler / Cron"] --> AutoSubmit["Auto-Submit & SIS Sync Worker"]
    end
```

---

## Câu 7. Physical / Deployment View (Khung nhìn triển khai)

* **Local Prototype hiện tại:** 1 máy trạm chạy Node.js/Express (`localhost:5000`), SQLite file (`ulms_database.sqlite`), mở trực tiếp `frontend/www/index.html`, có endpoint `/health`.
* **Giai đoạn 1 (1 Khoa — 2.000 SV / 500 CCU):**
  * **DMZ:** Nginx Reverse Proxy (HTTPS TLS 1.3, Rate Limiting, phục vụ Static UI).
  * **App Subnet:** 1–2 Docker containers chạy `U-LMS Modular Monolith`.
  * **Data Subnet (Cô lập):** PostgreSQL Primary (tách schema theo module) + Redis + MinIO/S3 (lưu slide, file nộp bài).
  * **Dự phòng:** Backup PostgreSQL hằng ngày + WAL Archiving (RTO < 15 phút).
* **Giai đoạn 2 (Toàn trường — 30.000 SV / 5.000 CCU):**
  * **DMZ:** Cloud Load Balancer / WAF + Nginx Ingress.
  * **App Subnet (Kubernetes):** Cụm `Core LMS` (2–3 pods) + Cụm **`Quiz/Exam Service` tách riêng** có Auto-scaling (HPA).
  * **Data Subnet:** PostgreSQL Primary + **Read Replica** (gánh tải đọc bài giảng/điểm) + Redis Cluster + RabbitMQ Cluster + S3/MinIO.
  * **Dự phòng & Giám sát:** Multi-node failover; cô lập lỗi cụm `Quiz` không làm sập `Core LMS` (Uptime $\ge$ 99,5%); giám sát tập trung qua Prometheus + Grafana.

```mermaid
graph TB
    Users["Sinh viên & Giảng viên"] -->|"HTTPS (TLS 1.3)"| LB["DMZ: Load Balancer & Nginx Proxy"]

    subgraph PrivateVPC ["Mạng nội bộ Trường / Cloud VPC"]
        subgraph AppSubnet ["Application Subnet (Docker / K8s)"]
            CorePods["Cụm Core U-LMS (6 Modules)"]
            QuizPods["Cụm Quiz & Exam (GĐ2: Tách riêng & Auto-scale)"]
        end

        subgraph DataSubnet ["Data Subnet (Cô lập Public Internet)"]
            PG_Master[("PostgreSQL Primary")]
            PG_Replica[("PostgreSQL Read Replica")]
            Redis[("Redis Cluster")]
            MQ["RabbitMQ / Redis Streams"]
            ObjStore[("MinIO / S3 Storage")]
        end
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
```

---

## Câu 8. Scenario View (+1 Scenarios)

| Mã | Kịch bản & Liên kết | Các thành phần tham gia | Luồng xử lý & Cơ chế đảm bảo chất lượng |
| :---: | :--- | :--- | :--- |
| **S-01** | **Nộp bài thi trắc nghiệm cao điểm**<br>*(FR-04, FR-05, QAS-01)* | Client $\rightarrow$ Auth $\rightarrow$ `Quiz` $\rightarrow$ Redis $\rightarrow$ DB (`version`) $\rightarrow$ Event Bus $\rightarrow$ `Grading` & `Notification` | SV lấy đề (ẩn đáp án). Khi 5.000 SV nộp bài, Idempotency chặn retry, Optimistic Locking (`version`) chặn ghi đè, trả xác nhận < 3s và phát `QuizSubmitted` để `Grading` vào điểm và `Notification` báo kết quả bất đồng bộ. |
| **S-02** | **Nộp & Cập nhật bài tập đa thiết bị**<br>*(FR-03, FR-07)* | Client $\rightarrow$ `Assignment` $\rightarrow$ S3/MinIO $\rightarrow$ DB (`submissions`) $\rightarrow$ Event Bus $\rightarrow$ `Notification` | GV giao bài phát `AssignmentCreated` $\rightarrow$ `Notification` gửi thông báo. SV nộp/cập nhật bài từ 2 tab cùng lúc bị kiểm tra `version` phát hiện xung đột và trả HTTP `409 Conflict`. |
| **S-03** | **Tự động lưu nháp & Khôi phục phiên thi**<br>*(NFR-02, QAS-02)* | Client (`localStorage`) $\leftrightarrow$ `Quiz` $\leftrightarrow$ Redis Draft Cache $\leftrightarrow$ DB | Client lưu nháp tại `localStorage` và đồng bộ lên Redis mỗi 15s. Nếu container `Quiz` restart (< 2 phút), LB chuyển sang container khác và SV khôi phục nguyên vẹn đáp án (**0% mất dữ liệu**). |
| **S-04** | **Tách phân hệ `Quiz` thành Microservice**<br>*(NFR-01, QAS-03)* | API Gateway $\rightarrow$ `Quiz Service` $\leftrightarrow$ RabbitMQ $\leftrightarrow$ `Core U-LMS` | Nhờ bảng dữ liệu tách biệt và giao tiếp qua `QuizSubmitted`, tách `modules/quiz` sang container riêng + Outbox/RabbitMQ, trỏ Nginx `/api/quizzes/*` sang cụm mới mà không sửa code các module khác. |

---

## Câu 9. Đề xuất giải pháp công nghệ toàn diện (Technology Stack)

| Hạng mục | Prototype hiện tại (Đã kiểm chứng) | Giải pháp công nghệ đề xuất (Production GĐ1 & GĐ2) | Lý do lựa chọn |
| :--- | :--- | :--- | :--- |
| **Giao diện (Frontend)** | HTML5, Tailwind CSS (CDN), Vanilla JS | **React + TypeScript + Vite + Tailwind CSS** (PWA) | Hỗ trợ state phức tạp (đếm ngược thi, lưu nháp offline-first), đáp ứng NFR-06 & QAS-02. |
| **Backend & API** | **Node.js + TypeScript + Express** | **Node.js (LTS) + TypeScript + Express** (Clean Architecture) | I/O bất đồng bộ chịu tải nhiều kết nối; giữ nguyên hệ sinh thái TypeScript từ Prototype. |
| **Cơ sở dữ liệu** | **SQLite** (`node:sqlite`, `DatabaseSync`) | **PostgreSQL 16+** (GĐ1: chia schema; GĐ2: Primary + Read Replica) | Khắc phục khóa ghi cấp file của SQLite; hỗ trợ ACID, row-level locking, Read Replica. |
| **Bộ nhớ đệm (Cache)** | Chưa có | **Redis 7+** (GĐ1: Standalone; GĐ2: Cluster) | Lưu nháp bài thi, **Idempotency Key**, cache tài liệu giúp P95 < 2s (NFR-03). |
| **Xác thực & Phân quyền** | **JWT (`jsonwebtoken`) + `bcryptjs`** + RBAC | **JWT (Access + Refresh Token) + OAuth2 / OIDC** | Stateless dễ mở rộng ngang; tương thích tích hợp SSO của trường. |
| **Lưu trữ tệp tin** | Đường dẫn chuỗi (`file_url`) | **MinIO / AWS S3** + Presigned URL | Tách file slide/PDF/bài nộp dung lượng lớn khỏi Backend server. |
| **Giao tiếp bất đồng bộ** | `InMemoryEventBus` | GĐ1: `InMemoryEventBus` + Outbox; GĐ2: **RabbitMQ / Redis Streams** | Ghép nối lỏng, không mất sự kiện khi tách service ở GĐ2. |
| **Tích hợp ngoài** | Dữ liệu mẫu (`seed.ts`) | **REST API / Webhook + Batch Sync Worker** + SMTP | Đồng bộ danh sách SV/lớp và trả điểm về Cổng đào tạo. |
| **Logging & Monitoring** | `console.log` + `/health` | **Pino/Winston + Prometheus + Grafana + OpenTelemetry + Sentry** | Theo dõi P95 latency, HTTP 5xx (< 0,1%), cảnh báo sớm để đạt Uptime $\ge$ 99,5%. |
| **Kiểm thử & Triển khai** | **Jest + Supertest** | **Jest/Supertest + k6 (Load Test 5.000 CCU) + Docker + Nginx + CI/CD (+ K8s)** | Đảm bảo coverage $\ge$ 80% (NFR-04), kiểm chứng tải cực đại trước khi mở rộng toàn trường. |

---

## Câu 10. Sơ đồ tuần tự cho nghiệp vụ trọng yếu (Nộp bài thi trắc nghiệm & Xử lý tranh chấp đồng thời)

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

    Note over SV,UI: Giai đoạn 1: Khởi tạo & Làm bài
    SV->>UI: Mở bài kiểm tra
    UI->>Auth: GET /api/quizzes/{id}/take (Bearer JWT)
    Auth->>API: Xác thực STUDENT hợp lệ
    API->>DB: Kiểm tra/Tạo quiz_attempts (status=IN_PROGRESS, version=1)
    API->>DB: Truy vấn câu hỏi (ẩn correct_option_index)
    DB-->>API: Danh sách câu hỏi
    API-->>UI: HTTP 200 (Đề thi + thời gian làm bài)

    Note over SV,UI: Giai đoạn 2: Nộp bài thi & Xử lý tranh chấp đồng thời
    SV->>UI: Nhấn nút "Nộp bài thi"
    UI->>Auth: POST /api/quizzes/{id}/submit (JWT, Answers, X-Idempotency-Key)
    Auth->>API: Xác thực quyền STUDENT thành công

    API->>Redis: Kiểm tra X-Idempotency-Key (Mục tiêu GĐ1-GĐ2)
    alt Trường hợp A: Request gửi lặp do rớt mạng (Idempotency Hit)
        Redis-->>API: Trả về kết quả đã lưu trước đó
        API-->>UI: HTTP 200 (Kết quả cũ — Không chấm lại)
    else Trường hợp B: Yêu cầu mới cần xử lý
        API->>DB: Lấy thông tin quiz_attempts hiện tại & đáp án đúng
        alt Bài thi đã ở trạng thái SUBMITTED
            DB-->>API: status == 'SUBMITTED'
            API-->>UI: HTTP 400 ("Bài thi đã được nộp trước đó")
        else Đang IN_PROGRESS -> Chấm điểm & Cập nhật nguyên tử
            API->>API: Tính điểm tự động (correctCount / totalQuestions * 10)
            API->>DB: UPDATE quiz_attempts SET status='SUBMITTED', score=?, version=version+1 WHERE id=? AND version=?
            alt Trường hợp C: Xung đột đồng thời (changes == 0)
                DB-->>API: 0 dòng cập nhật (Version đã bị luồng khác đổi)
                API-->>UI: HTTP 409 Conflict ("Xung đột phiên làm bài")
            else Ghi nhận thành công (changes == 1)
                DB-->>API: Commit thành công
                API->>Bus: Publish "QuizSubmitted" (quizId, studentId, score)
                par Xử lý bất đồng bộ qua Event Bus
                    Bus-->>Grade: Tự động INSERT/UPDATE bảng grades
                and
                    Bus-->>Notif: Tạo thông báo kết quả thi trong notifications
                end
                API-->>UI: HTTP 200 (score, correctCount, totalQuestions)
                UI-->>SV: Hiển thị điểm số & xác nhận nộp thành công
            end
        end
    end
```

---

## Tài liệu tham khảo (Câu 10 — Phần I)

1. Bass, L., Clements, P., & Kazman, R. (2021). *Software Architecture in Practice* (4th ed.). Addison-Wesley Professional.
2. Kruchten, P. (1995). *Architectural Blueprints — The "4+1" View Model of Software Architecture*. IEEE Software, 12(6), 42–50.
3. Richards, M., & Ford, N. (2020). *Fundamentals of Software Architecture: An Engineering Approach*. O'Reilly Media.
4. Newman, S. (2021). *Building Microservices: Designing Fine-Grained Systems* (2nd ed.). O'Reilly Media.
5. ISO/IEC/IEEE 25010:2011. *Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE)*.
