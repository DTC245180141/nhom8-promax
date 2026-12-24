# -*- coding: utf-8 -*-
"""Dữ liệu cấu trúc cho Báo cáo Tổng hợp U-LMS — Nhóm 8 (9 tuần, 4 thành viên)."""

# ==============================================================================
# 1. KẾ HOẠCH CHI TIẾT 9 TUẦN (WBS — 4 THÀNH VIÊN)
# ==============================================================================
WBS_9_WEEKS = [
    (
        "Tuần 01\n(19/10 – 25/10/2026)",
        "- Khảo sát hiện trạng quy trình dạy – học – kiểm tra trực tuyến tại Khoa CNTT (ICTU).\n"
        "- Xác định bối cảnh tiến hóa quy mô 2.000 SV (500 CCU) → 30.000 SV (5.000 CCU).\n"
        "- Thiết kế bảng hỏi thu thập yêu cầu 30 câu bao phủ 5 nhóm khía cạnh nghiệp vụ.\n"
        "- Liệt kê các nhóm Stakeholder chính và mối quan tâm (Concerns).",
        "Lã Quý Doanh (Chính)\nDương Văn Tuấn, Nguyễn Minh Quang, Nguyễn Xuân Hồng (Hỗ trợ)",
        "- Bản khảo sát hiện trạng & bối cảnh.\n- Phiếu khảo sát chuẩn 30 câu hỏi.\n- Danh sách Stakeholder sơ bộ."
    ),
    (
        "Tuần 02\n(26/10 – 01/11/2026)",
        "- Tổng hợp và phân tích kết quả khảo sát (n = 150 phiếu tham khảo gồm SV, GV, Admin).\n"
        "- Đặc tả yêu cầu chức năng (FR-01 → FR-10) và yêu cầu phi chức năng định lượng (NFR-01 → NFR-06).\n"
        "- Phân loại ưu tiên NFR và xây dựng 4 kịch bản chất lượng QAS theo chuẩn 6 thành phần SEI.\n"
        "- Xác định các ràng buộc hệ thống và hoàn thiện nội dung BKT Thường xuyên 1 (Câu 1–10).",
        "Dương Văn Tuấn (Chính)\nLã Quý Doanh (Rà soát)",
        "- Báo cáo phân tích bảng hỏi 30 câu.\n- Đặc tả FR/NFR/QAS & Ràng buộc.\n- Bản nháp BKT 1 (KTKN1)."
    ),
    (
        "Tuần 03\n(02/11 – 08/11/2026)",
        "- Đề xuất và phân tích đánh đổi 3 phương án kiến trúc (Layered Monolith, Day-1 Microservices, Evolutionary Modular Monolith).\n"
        "- Lập quyết định kiến trúc ADR-001 chọn Evolutionary Modular Monolith + Event-Driven.\n"
        "- Vẽ Sơ đồ phân cấp chức năng (FHD), Sơ đồ Use Case tổng quát & chi tiết (15 Use Cases), Screen Flow.\n"
        "- Thiết kế mô hình 4+1 Views và sơ đồ ERD 16 bảng theo 8 nhóm phân hệ.",
        "Lã Quý Doanh (Điều phối)\nCả nhóm cùng tham gia",
        "- Bản thiết kế kiến trúc 4+1 Views (KTKN2).\n- Bộ sơ đồ FHD, Use Case, ERD 16 bảng.\n- Đặc tả chi tiết 15 Use Cases."
    ),
    (
        "Tuần 04\n(09/11 – 15/11/2026)",
        "- Khởi tạo repository c:\\doan4nguoi (Node.js 22, TypeScript, Express, node:sqlite).\n"
        "- Xây dựng Shared Kernel: database.service.ts (16 bảng), seed.ts, event-bus.ts, auth.middleware.ts, audit.service.ts.\n"
        "- Hiện thực chuẩn Clean Architecture 4 tầng cho phân hệ identity/ (api, application, domain, infrastructure).\n"
        "- Tích hợp JWT, bcryptjs, RBAC (chặn tự đăng ký ADMIN) và luồng quên/đặt lại mật khẩu.",
        "Lã Quý Doanh (Chính)\nNguyễn Xuân Hồng (Hỗ trợ)",
        "- Khung backend Modular Monolith.\n- Shared Kernel & DB SQLite 16 bảng.\n- Module identity/ đủ 4 tầng CA."
    ),
    (
        "Tuần 05\n(16/11 – 22/11/2026)",
        "- Hiện thực phân hệ course/ (CRUD lớp học phần, ghi danh, bài giảng, kiểm tra quyền ghi danh SV).\n"
        "- Hiện thực phân hệ forum/ (đăng chủ đề, bình luận, xóa bài theo lớp đã ghi danh).\n"
        "- Hiện thực phân hệ search/ (tìm kiếm nhanh khóa học, bài giảng, thảo luận lọc theo quyền).\n"
        "- Kiểm tra bảo mật truy cập chéo (NFR-05) giữa các lớp học phần.",
        "Dương Văn Tuấn (Chính)\nLã Quý Doanh (Hỗ trợ)",
        "- Các API /api/courses, /api/forum, /api/search.\n- Cơ chế chặn SV chưa ghi danh xem nội dung lớp."
    ),
    (
        "Tuần 06\n(23/11 – 29/11/2026)",
        "- Hiện thực phân hệ assignment/ (tạo bài tập, nộp/cập nhật bài có kiểm soát phiên bản OCC version).\n"
        "- Hiện thực phân hệ quiz/ (tạo đề, lấy đề ẩn hoàn toàn correct_option_index, lưu nháp PUT /draft).\n"
        "- Triển khai cơ chế Idempotency Key (X-Idempotency-Key) chống chấm lặp khi client retry.\n"
        "- Phát Domain Events: AssignmentCreated, AssignmentSubmitted, QuizSubmitted.",
        "Nguyễn Minh Quang (Chính)\nNguyễn Xuân Hồng (Hỗ trợ)",
        "- Các API /api/assignments, /api/quizzes.\n- Cơ chế OCC (HTTP 409) & Idempotency replay (HTTP 200)."
    ),
    (
        "Tuần 07\n(30/11 – 06/12/2026)",
        "- Hiện thực phân hệ grading/ (lắng nghe QuizSubmitted tự ghi bảng grades, chấm tay validate 0–10).\n"
        "- Hiện thực phân hệ notification/ (tự sinh thông báo theo sự kiện, đánh dấu đọc, Broadcast GV/Admin).\n"
        "- Hiện thực phân hệ admin/ (audit_logs, thống kê hoạt động, sao lưu backup DB).\n"
        "- Hiện thực phân hệ ai/ (Study Advisor rule-based phân tích điểm & deadline, không rò rỉ PII).",
        "Nguyễn Xuân Hồng (Chính)\nNguyễn Minh Quang (Hỗ trợ)",
        "- Các API /api/grades, /api/notifications, /api/admin, /api/ai.\n- Đồng bộ điểm & thông báo tự động qua Event Bus."
    ),
    (
        "Tuần 08\n(07/12 – 13/12/2026)",
        "- Hoàn thiện giao diện Web SPA (frontend/www/index.html, app.js, Tailwind CSS) đủ 3 vai trò SV/GV/Admin.\n"
        "- Tích hợp tự lưu nháp localStorage & tab Demo Concurrency/Kiến trúc/Metrics.\n"
        "- Xây dựng & thực thi 16 test cases tích hợp Jest + Supertest (tests/ulms.test.ts).\n"
        "- Viết Dockerfile, docker-compose.yml (HEALTHCHECK 30s) và kiểm tra /health thực tế.",
        "Nguyễn Minh Quang, Nguyễn Xuân Hồng (Chính)\nDương Văn Tuấn (Kiểm thử UI)",
        "- Giao diện Web SPA hoàn chỉnh.\n- Kết quả npm test: 16/16 PASS.\n- Dockerfile & docker-compose.yml."
    ),
    (
        "Tuần 09\n(14/12 – 20/12/2026)",
        "- Rà soát đối chiếu toàn bộ 20 tiêu chí BKT Thường xuyên 1 & 2 với mã nguồn thực tế.\n"
        "- Ghi nhận trung thực các hạn chế hiện tại (chưa load test k6 5.000 CCU, 9 module chưa tách đủ 4 tầng).\n"
        "- Hoàn thiện báo cáo tổng hợp Bao_cao_Nhom8_.docx đầy đủ bảng hỏi, WBS, Use Case, 4+1 Views, ERD.\n"
        "- Chuẩn bị kịch bản demo trực tiếp và tài liệu bảo vệ trước giảng viên.",
        "Cả nhóm (4 thành viên)\nLã Quý Doanh (Tổng hợp cuối)",
        "- Báo cáo tổng hợp hoàn chỉnh (.docx).\n- Mã nguồn sạch & hồ sơ bằng chứng /health, Jest, UI.\n- Sẵn sàng demo & bảo vệ."
    ),
]

MEMBER_CONTRIBUTIONS = [
    (
        "Lã Quý Doanh",
        "Trưởng nhóm • Kiến trúc tổng thể & Identity",
        "25%",
        [
            "Thiết kế kiến trúc tổng thể Evolutionary Modular Monolith + Event-Driven, chủ trì ADR-001.",
            "Xây dựng Shared Kernel (database.service.ts 16 bảng, event-bus.ts, auth.middleware.ts, audit.service.ts).",
            "Hiện thực đầy đủ 4 tầng Clean Architecture cho phân hệ identity/ (JWT, bcryptjs, RBAC, Reset Password).",
            "Điều phối tiến độ 9 tuần, tổng hợp và chuẩn hóa báo cáo Bao_cao_Nhom8_.docx theo 20 tiêu chí đề bài."
        ]
    ),
    (
        "Dương Văn Tuấn",
        "Phân tích yêu cầu • Course, Forum & Search",
        "25%",
        [
            "Chủ trì tổng hợp khảo sát 30 câu, đặc tả yêu cầu chức năng (FR-01→FR-10), NFR-01→NFR-06 và QAS-01→QAS-04.",
            "Hiện thực phân hệ course/ (lớp học phần, danh mục mở, ghi danh sinh viên, đăng/xóa bài giảng).",
            "Hiện thực phân hệ forum/ (chủ đề, bình luận, xóa bài theo lớp) và search/ (tìm kiếm lọc theo quyền).",
            "Kiểm thử luồng bảo mật RBAC chặn sinh viên chưa ghi danh truy cập chéo nội dung lớp (Tests #4, #12, #13)."
        ]
    ),
    (
        "Nguyễn Minh Quang",
        "Trưởng phân hệ Quiz, Assignment & Concurrency",
        "25%",
        [
            "Hiện thực phân hệ assignment/ (giao bài tập, nộp/cập nhật bài kiểm soát phiên bản Optimistic Locking).",
            "Hiện thực phân hệ quiz/ (tạo đề, ẩn đáp án đúng khi thi, tự động lưu nháp PUT /draft, tự chấm điểm).",
            "Thiết kế và lập trình cơ chế X-Idempotency-Key chống nộp lặp và phát sự kiện QuizSubmitted/AssignmentSubmitted.",
            "Xây dựng giao diện SPA phần thi trắc nghiệm, lưu nháp localStorage và Demo Concurrency trực quan."
        ]
    ),
    (
        "Nguyễn Xuân Hồng",
        "Grading, Notification, Admin, AI & Kiểm thử",
        "25%",
        [
            "Hiện thực phân hệ grading/ (lắng nghe QuizSubmitted tự đồng bộ điểm, chấm tay 0–10, bảng điểm lớp/cá nhân).",
            "Hiện thực notification/ (thông báo tự động, đánh dấu đọc, Broadcast), admin/ (audit_logs, backup) và ai/ (rule-based Study Advisor).",
            "Xây dựng bộ kiểm thử tích hợp tự động Jest + Supertest (16/16 PASS trong tests/ulms.test.ts).",
            "Đóng gói container với Dockerfile, docker-compose.yml (HEALTHCHECK 30s) và kiểm tra thực tế endpoint /health."
        ]
    ),
]

# ==============================================================================
# 2. BẢNG HỎI KHẢO SÁT 30 CÂU (N = 150 PHIẾU THAM KHẢO PHÂN TÍCH YÊU CẦU)
# ==============================================================================
SURVEY_30_QUESTIONS = [
    # Nhóm 1: Thói quen dạy & học trực tuyến (Câu 1-6)
    ("01", "Tần suất truy cập hệ thống LMS mỗi tuần", "Hằng ngày: 62,0% (93)\n3–5 lần/tuần: 28,7% (43)\n1–2 lần/tuần: 7,3% (11)\nHiếm khi: 2,0% (3)", "Nhu cầu truy cập thường xuyên cao, đòi hỏi giao diện tải nhanh và ổn định xuyên suốt học kỳ (NFR-03, NFR-06)."),
    ("02", "Thiết bị chính sử dụng để học & nộp bài", "Laptop/PC: 56,0% (84)\nĐiện thoại thông minh: 38,0% (57)\nMáy tính bảng: 6,0% (9)", "Giao diện Web SPA cần thiết kế Responsive (Tailwind CSS) hoạt động mượt trên cả máy tính và di động (NFR-06)."),
    ("03", "Hoạt động thường xuyên nhất trên LMS", "Tải bài giảng/tài liệu: 44,0% (66)\nNộp bài tập: 26,0% (39)\nThi trắc nghiệm: 19,3% (29)\nDiễn đàn & xem điểm: 10,7% (16)", "Tỉ trọng đọc cao hơn ghi ở ngày thường → ưu tiên Redis Cache & Read Replica ở GĐ2 (FR-02, NFR-03)."),
    ("04", "Khung giờ truy cập cao điểm nhất", "20:00 – 23:00 (sát hạn nộp): 68,7% (103)\n13:30 – 17:00 (giờ học/thi): 21,3% (32)\nKhác: 10,0% (15)", "Tải dồn đột biến trước deadline đòi hỏi kiến trúc chịu tải đỉnh tốt (QAS-01, NFR-01)."),
    ("05", "Số lượng khóa học theo học trung bình/kỳ", "5–7 môn: 58,0% (87)\n3–4 môn: 28,0% (42)\nTrên 7 môn: 14,0% (21)", "Cần lọc rõ theo học kỳ (semester) và danh sách lớp học phần đã ghi danh (FR-02)."),
    ("06", "Kênh nhận thông báo lớp học hiện nay", "Nhóm Zalo/Messenger: 54,7% (82)\nEmail trường: 24,0% (36)\nThông báo trên LMS: 16,0% (24)\nBạn bè truyền miệng: 5,3% (8)", "Cần phân hệ notification tự động theo sự kiện và Broadcast từ GV/Admin, tiến tới gửi SMTP/Push (FR-07)."),
    # Nhóm 2: Khó khăn giờ cao điểm, thi cử & nộp bài (Câu 7-12)
    ("07", "Từng gặp lỗi rớt mạng/đơ khi nộp bài sát giờ", "Thường xuyên: 29,3% (44)\nĐã gặp 1–2 lần: 49,3% (74)\nChưa gặp: 21,4% (32)", "78,6% từng gặp sự cố mạng sát deadline → bắt buộc hỗ trợ Idempotency Key và tự lưu nháp (FR-04, NFR-02)."),
    ("08", "Lo lắng lớn nhất khi làm bài thi trắc nghiệm online", "Mất toàn bộ đáp án đã chọn: 52,0% (78)\nNộp lặp bị ghi nhận sai/lỗi: 24,0% (36)\nWeb tải chậm/500: 18,7% (28)\nKhác: 5,3% (8)", "Củng cố yêu cầu lưu nháp localStorage + PUT /draft và mục tiêu 0% mất bài thi (QAS-02, NFR-02)."),
    ("09", "Từng mở nhiều tab/thiết bị để sửa bài tập cùng lúc", "Thường xuyên: 22,0% (33)\nThỉnh thoảng: 42,7% (64)\nHiếm khi/Không: 35,3% (53)", "64,7% có nguy cơ ghi đè bài cũ → áp dụng Optimistic Locking (cột version) trả HTTP 409 (FR-03, QAS-01)."),
    ("10", "Thời gian chờ chấp nhận được khi mở tài liệu", "Dưới 2 giây: 76,0% (114)\nTừ 2–5 giây: 20,0% (30)\nTrên 5 giây: 4,0% (6)", "Khẳng định ngưỡng định lượng NFR-03: P95 xem bài giảng < 2 giây tại 5.000 CCU."),
    ("11", "Thời gian chờ chấp nhận được khi bấm Nộp bài", "Dưới 3 giây: 81,3% (122)\nTừ 3–5 giây: 15,3% (23)\nTrên 5 giây: 3,4% (5)", "Định hướng tách việc ghi điểm & thông báo sang Event Bus bất đồng bộ để phản hồi nộp bài < 3s (NFR-03)."),
    ("12", "Khó khăn của GV khi chấm điểm trắc nghiệm đông SV", "Tổng hợp bảng điểm thủ công: 48,0% (72)\nSai sót nhập liệu giữa công cụ: 32,7% (49)\nKhó theo dõi lịch sử nộp: 19,3% (29)", "Động lực cho cơ chế tự chấm Quiz và tự động đồng bộ sang bảng điểm grades qua QuizSubmitted (FR-05)."),
    # Nhóm 3: Bảo mật, phân quyền & độ tin cậy (Câu 13-18)
    ("13", "Mức quan trọng của việc chặn xem chéo lớp/điểm", "Rất quan trọng (5): 78,7% (118)\nQuan trọng (4): 16,7% (25)\nTrung bình trở xuống: 4,6% (7)", "Điểm TB: 4,73/5,0 → Bắt buộc kiểm tra RBAC và quyền ghi danh (enrollments) trên mọi API (NFR-05)."),
    ("14", "Mức quan trọng của việc ẩn đáp án đúng khi thi", "Rất quan trọng (5): 88,0% (132)\nQuan trọng (4): 9,3% (14)\nTrung bình trở xuống: 2,7% (4)", "Điểm TB: 4,85/5,0 → API /take phải loại bỏ hoàn toàn trường correct_option_index (FR-04, NFR-05)."),
    ("15", "Mối quan ngại về tự đăng ký chiếm quyền ADMIN", "Rất lo ngại: 74,0% (111)\nLo ngại: 20,0% (30)\nÍt quan ngại: 6,0% (9)", "API /register phải ép cứng vai trò STUDENT, chặn leo thang đặc quyền (Test #14, NFR-05)."),
    ("16", "Kỳ vọng về chức năng quên & đặt lại mật khẩu", "Bắt buộc phải có: 82,0% (123)\nNên có: 15,3% (23)\nKhông cần thiết: 2,7% (4)", "Hiện thực bảng password_reset_tokens có thời hạn và cờ used=0/1 dùng 1 lần (FR-01, Test #16)."),
    ("17", "Nhu cầu ghi nhật ký kiểm toán thao tác nhạy cảm", "Rất cần (Admin/GV): 71,3% (107)\nCần thiết: 22,7% (34)\nÍt quan tâm: 6,0% (9)", "Bổ sung phân hệ admin & bảng audit_logs phục vụ truy vết bảo mật và quy chế đào tạo (FR-08)."),
    ("18", "Lo ngại gửi dữ liệu điểm/SV ra API AI bên thứ ba", "Rất lo ngại quyền riêng tư: 69,3% (104)\nHơi lo ngại: 22,0% (33)\nKhông lo ngại: 8,7% (13)", "Xác lập thiết kế AI Study Advisor chạy rule-based nội bộ, không gửi PII ra ngoài (FR-09, NFR-05)."),
    # Nhóm 4: Kỳ vọng tính năng & trải nghiệm người dùng (Câu 19-24)
    ("19", "Nhu cầu có diễn đàn hỏi đáp gắn riêng từng lớp", "Rất cần thiết: 56,7% (85)\nCần thiết: 32,0% (48)\nBình thường: 11,3% (17)", "Đưa vào phân hệ forum (đăng bài, bình luận, xóa) cô lập theo lớp đã ghi danh (FR-06)."),
    ("20", "Mức độ hữu ích của gợi ý kế hoạch ôn tập (AI)", "Mức 5 (Rất hữu ích): 52,0% (78)\nMức 4 (Hữu ích): 31,3% (47)\nMức 1–3: 16,7% (25)", "Điểm TB: 4,29/5,0 → Triển khai /api/ai/study-plan phân tích điểm yếu & hạn nộp sắp tới (FR-09)."),
    ("21", "Yêu cầu về tính giải thích được của gợi ý AI", "Cần nêu rõ lý do gợi ý: 78,0% (117)\nChỉ cần kết quả: 15,3% (23)\nKhông ý kiến: 6,7% (10)", "Rule-based trả về lý do cụ thể (môn < 5đ, bài sắp đến hạn) đảm bảo minh bạch học thuật (FR-09)."),
    ("22", "Nhu cầu tìm kiếm nhanh khóa học/bài giảng/forum", "Rất cần: 64,0% (96)\nCần: 28,7% (43)\nÍt cần: 7,3% (11)", "Bổ sung phân hệ search có lọc theo phạm vi quyền truy cập của từng người dùng (FR-10)."),
    ("23", "Thời gian tối đa để SV mới tự làm quen & nộp bài", "Dưới 5 phút: 74,7% (112)\n5–10 phút: 20,0% (30)\nTrên 10 phút: 5,3% (8)", "Cơ sở định lượng cho NFR-06: SV thao tác nộp bài đầu tiên thành công < 5 phút không cần đào tạo."),
    ("24", "Mong muốn chuyển nhanh vai trò khi trình diễn/kiểm thử", "Rất tiện (đồ án/demo): 61,3% (92)\nHữu ích: 27,3% (41)\nKhông cần: 11,4% (17)", "Hỗ trợ thanh chuyển đổi Demo nhanh (SV/GV/Admin) trên bản Prototype; khóa lại ở môi trường Production."),
    # Nhóm 5: Mở rộng quy mô, bảo trì & tích hợp (Câu 25-30)
    ("25", "Kỳ vọng vận hành ổn định trong cả học kỳ", "Uptime ≥ 99,5%: 84,0% (126)\n99% là đủ: 13,3% (20)\nKhông rõ: 2,7% (4)", "Xác lập SLA mục tiêu NFR-02: Uptime ≥ 99,5% (gián đoạn ngoài kế hoạch ≤ 3,6 giờ/tháng)."),
    ("26", "Thời gian khôi phục tối đa sau sự cố máy chủ", "Dưới 15 phút: 66,0% (99)\n15–60 phút: 28,0% (42)\nTrên 1 giờ: 6,0% (9)", "Đặt mục tiêu RTO < 15 phút nhờ Health Check, auto-restart container và bản sao lưu DB (NFR-02, QAS-02)."),
    ("27", "Nhu cầu mở rộng 1 khoa → toàn trường không viết lại", "Bắt buộc: 79,3% (119)\nNên có: 16,7% (25)\nÍt quan trọng: 4,0% (6)", "Khẳng định vai trò NFR-01 & lựa chọn kiến trúc Evolutionary Modular Monolith (tách Quiz < 2 tuần)."),
    ("28", "Nhu cầu tích hợp đăng nhập một lần SSO trường", "Rất cần ở GĐ2: 72,7% (109)\nCần sớm: 19,3% (29)\nChưa cần: 8,0% (12)", "Chuẩn bị sẵn lớp xác thực JWT stateless để chuyển đổi sang OAuth2/OIDC mà không đổi lõi nghiệp vụ."),
    ("29", "Nhu cầu đồng bộ lớp học & điểm với cổng đào tạo SIS", "Rất cần ở GĐ2: 68,0% (102)\nCần một phần: 24,0% (36)\nChưa cần: 8,0% (12)", "Thiết kế ranh giới users, courses, semester nhất quán và hợp đồng REST/Webhook cho SIS."),
    ("30", "Đánh giá tính phù hợp của mô hình làm song song 4 người", "Rất phù hợp (module rõ): 80,0% (120)\nTạm ổn: 16,7% (25)\nKhó khăn: 3,3% (5)", "Đáp ứng NFR-04 (cô lập module, 0 dòng code sửa chéo), phù hợp trực tiếp đội hình 4 SV trong 9 tuần."),
]

# ==============================================================================
# 3. BẢNG PHÂN CẤP CHỨC NĂNG CHI TIẾT (FHD TABLE)
# ==============================================================================
FHD_TABLE = [
    ("1. identity", "1.1 Đăng ký & Đăng nhập JWT", "Đăng ký tài khoản (ép cứng STUDENT), đăng nhập cấp JWT Token, mã hóa bcryptjs.", "SV, GV, Admin"),
    ("1. identity", "1.2 Quên & Đặt lại mật khẩu", "Tạo token có hạn trong password_reset_tokens, đặt lại MK dùng 1 lần.", "SV, GV, Admin"),
    ("1. identity", "1.3 Hồ sơ & Quản lý Users", "Xem/cập nhật hồ sơ, đổi MK; Admin sửa/xóa người dùng.", "Tất cả / Admin"),
    ("2. course", "2.1 Danh mục & CRUD lớp học", "Xem danh mục mở, tạo/sửa/xóa lớp học phần theo học kỳ.", "GV, Admin, SV"),
    ("2. course", "2.2 Ghi danh sinh viên", "Ghi danh theo lớp; chặn SV chưa ghi danh truy cập chi tiết lớp.", "SV, GV, Admin"),
    ("2. course", "2.3 Quản lý bài giảng", "Đăng tải và xóa bài giảng/tài liệu thuộc lớp học phần phụ trách.", "GV, Admin"),
    ("3. assignment", "3.1 Giao bài tập & deadline", "GV tạo bài tập gắn hạn nộp, phát sự kiện AssignmentCreated.", "GV, Admin"),
    ("3. assignment", "3.2 Nộp/Cập nhật bài (OCC)", "SV nộp hoặc sửa bài kiểm soát version OCC + X-Idempotency-Key.", "Sinh viên"),
    ("3. assignment", "3.3 Xem danh sách bài nộp", "GV xem toàn bộ bài đã nộp của sinh viên thuộc lớp mình dạy.", "GV, Admin"),
    ("4. quiz ★", "4.1 Tạo đề & câu hỏi", "GV tạo đề thi giới hạn thời gian và ngân hàng câu hỏi trắc nghiệm.", "GV, Admin"),
    ("4. quiz ★", "4.2 Lấy đề & lưu nháp", "SV lấy đề (ẩn correct_option_index) và tự lưu nháp PUT /draft.", "Sinh viên"),
    ("4. quiz ★", "4.3 Nộp bài, tự chấm & kết quả", "Chống retry (Idempotency), OCC, tự chấm, phát QuizSubmitted; GV xem lượt thi.", "SV, GV"),
    ("5. grading", "5.1 Tự động đồng bộ điểm Quiz", "Lắng nghe QuizSubmitted trên Event Bus để INSERT/UPDATE bảng grades.", "Hệ thống"),
    ("5. grading", "5.2 Chấm điểm tay (0–10)", "GV chấm điểm bài tập/cập nhật phản hồi có validate điểm từ 0 đến 10.", "GV, Admin"),
    ("5. grading", "5.3 Bảng điểm cá nhân & lớp", "SV xem điểm của mình; GV/Admin xem bảng điểm tổng hợp theo lớp.", "SV, GV, Admin"),
    ("6. forum", "6.1 Tạo bài & bình luận", "Tạo chủ đề và phản hồi hỏi đáp trong phạm vi lớp học đã ghi danh.", "SV, GV, Admin"),
    ("6. forum", "6.2 Xem & xóa bài viết", "Xem chi tiết bài thảo luận kèm số bình luận; xóa đúng quyền tác giả/GV.", "SV, GV, Admin"),
    ("7. notification", "7.1 Thông báo sự kiện & đọc", "Tự sinh thông báo từ Event Bus; xem, đánh dấu đọc 1/tất cả.", "Tất cả"),
    ("7. notification", "7.2 Gửi Broadcast", "GV/Admin gửi thông báo điều hành hàng loạt đến người học.", "GV, Admin"),
    ("8. admin", "8.1 Nhật ký kiểm toán", "Xem danh sách audit_logs và thống kê hoạt động hệ thống.", "Admin"),
    ("8. admin", "8.2 Sao lưu & sức khỏe", "Thực hiện sao lưu DB (POST /backup) và theo dõi /health, /metrics.", "Admin / Ops"),
    ("9. ai", "9.1 Kế hoạch ôn tập rule-based", "Phân tích điểm yếu (<5đ) & bài sắp đến hạn; không gửi PII ra ngoài.", "Sinh viên"),
    ("10. search", "10.1 Tìm kiếm lọc theo quyền", "Tìm khóa học, bài giảng, diễn đàn chỉ trong phạm vi được phép truy cập.", "Tất cả"),
]

# ==============================================================================
# 4. ĐẶC TẢ CHI TIẾT 15 USE CASES (ÁNH XẠ API THỰC TẾ)
# ==============================================================================
USE_CASES_MATRIX = [
    ("UC001", "Đăng ký, Đăng nhập & Đặt lại MK", "identity", "SV, GV, Admin", "POST /api/auth/register, /login, /forgot-password, /reset-password"),
    ("UC002", "Quản lý hồ sơ cá nhân & đổi MK", "identity", "SV, GV, Admin", "GET/PATCH /api/auth/profile, PATCH /profile/password, GET /me"),
    ("UC003", "Xem lớp học phần & bài giảng", "course", "SV, GV, Admin", "GET /api/courses, /catalog/all, /:id"),
    ("UC004", "Quản lý lớp, ghi danh & đăng bài giảng", "course", "GV, Admin, SV", "POST/PATCH/DELETE /api/courses, /:id/lectures, /:id/enroll"),
    ("UC005", "Giao bài tập & xem bài đã nộp", "assignment", "GV, Admin", "POST /api/assignments, GET /:id/submissions"),
    ("UC006", "Nộp / cập nhật bài tập (OCC)", "assignment", "Sinh viên", "POST /api/assignments/:id/submit (X-Idempotency-Key)"),
    ("UC007", "Tìm kiếm toàn hệ thống", "search", "SV, GV, Admin", "GET /api/search?q=..."),
    ("UC008", "Làm & nộp bài thi trắc nghiệm ★", "quiz", "Sinh viên", "GET /:id/take, PUT /:id/draft, POST /:id/submit, GET /:id/result"),
    ("UC009", "Tạo đề thi & xem lượt làm bài", "quiz", "GV, Admin", "POST /api/quizzes, GET /:id/attempts"),
    ("UC010", "Xem bảng điểm cá nhân", "grading", "Sinh viên", "GET /api/grades/my-grades"),
    ("UC011", "Tổng hợp bảng điểm lớp & chấm tay", "grading", "GV, Admin", "GET /api/grades/course/:courseId, POST /api/grades/manual"),
    ("UC012", "Thảo luận diễn đàn lớp học", "forum", "SV, GV, Admin", "GET/POST /api/forum/posts, /:id/comments, DELETE /posts/:id"),
    ("UC013", "Nhận thông báo & gửi Broadcast", "notification", "Tất cả / GV, Admin", "GET /api/notifications, PUT /read-all, /:id/read, POST /broadcast"),
    ("UC014", "Gợi ý kế hoạch ôn tập (AI Advisor)", "ai", "Sinh viên", "GET /api/ai/study-plan"),
    ("UC015", "Quản trị Users, Audit & Backup DB", "admin + identity", "Admin", "GET/PATCH/DELETE /api/auth/users, GET /api/admin/activity, POST /backup"),
]

USE_CASES_DETAIL = [
    ("UC001", "Đăng ký, Đăng nhập & Đặt lại mật khẩu", "Sinh viên, Giảng viên, Admin",
     "Cấp tài khoản mới (ép cứng quyền STUDENT), xác thực mật khẩu bcryptjs cấp JWT Token và hỗ trợ quên/đặt lại mật khẩu bằng token dùng 1 lần.",
     "Thiết bị kết nối tới U-LMS API; bảng users sẵn sàng.",
     "Phát hành JWT Bearer Token (hoặc cập nhật password_hash mới và đánh dấu used=1 trong password_reset_tokens).",
     "1) Người dùng gửi email/mật khẩu đăng nhập hoặc thông tin đăng ký. 2) Backend băm/so khớp bcryptjs. 3) Nếu hợp lệ, cấp JWT ký bí mật kèm role & id. 4) Nếu quên MK: phát hành token có hạn → xác thực token chưa dùng → đổi MK mới.",
     "• Tự gửi role='ADMIN' khi đăng ký → bị ép cứng STUDENT.\n• Sai mật khẩu → HTTP 401.\n• Token reset hết hạn/đã dùng → HTTP 400."),
    ("UC002", "Quản lý hồ sơ cá nhân & đổi mật khẩu", "Sinh viên, Giảng viên, Admin",
     "Cho phép người dùng xem thông tin cá nhân (/me, /profile), cập nhật họ tên/khoa/avatar_url và đổi mật khẩu an toàn.",
     "Đã đăng nhập với JWT hợp lệ.",
     "Thông tin hồ sơ hoặc password_hash trong bảng users được cập nhật.",
     "1) Client gửi JWT tới GET/PATCH /api/auth/profile. 2) Middleware xác thực token. 3) Repository cập nhật trường cho phép (không cho tự đổi role). 4) Đổi MK yêu cầu kiểm tra mật khẩu cũ.",
     "• Token thiếu/hết hạn → HTTP 401.\n• Mật khẩu cũ không khớp → HTTP 400."),
    ("UC003", "Xem lớp học phần & tài liệu bài giảng", "Sinh viên, Giảng viên, Admin",
     "Liệt kê các lớp học phần đã ghi danh/phụ trách, danh mục lớp mở và chi tiết bài giảng.",
     "Người dùng đã đăng nhập hợp lệ.",
     "Hiển thị danh sách lớp và tài liệu thuộc phạm vi quyền.",
     "1) Gọi GET /api/courses hoặc /catalog/all. 2) Khi vào lớp /:id, hệ thống kiểm tra quyền ghi danh trong bảng enrollments (nếu là SV). 3) Trả danh sách bài giảng (lectures).",
     "• SV chưa ghi danh xem chi tiết lớp → HTTP 403 Forbidden (Test #13)."),
    ("UC004", "Quản lý lớp học phần, ghi danh & bài giảng", "Giảng viên, Admin, Sinh viên",
     "GV/Admin tạo/sửa/xóa lớp, đăng/xóa bài giảng; ghi danh SV vào lớp theo email hoặc mã SV.",
     "JWT hợp lệ; quyền LECTURER/ADMIN với thao tác quản trị lớp.",
     "Bản ghi courses, enrollments, lectures được lưu/cập nhật trong CSDL.",
     "1) GV tạo lớp (POST /api/courses) gắn học kỳ. 2) Ghi danh SV (POST /:id/enroll). 3) Đăng tài liệu/bài giảng (POST /:id/lectures) kèm tiêu đề, nội dung, file_url.",
     "• SV gọi API tạo/sửa/xóa lớp hoặc đăng bài giảng → HTTP 403.\n• Trùng cặp (course_id, student_id) → xử lý UNIQUE constraint."),
    ("UC005", "Giao bài tập & xem danh sách bài nộp", "Giảng viên, Admin",
     "GV tạo bài tập gắn hạn nộp (deadline), phát sự kiện AssignmentCreated và theo dõi danh sách bài nộp.",
     "GV phụ trách lớp học phần hợp lệ.",
     "Lưu assignments, phát sự kiện AssignmentCreated → Notification tạo thông báo cho SV.",
     "1) GV điền tiêu đề, mô tả, deadline gửi POST /api/assignments. 2) Kiểm tra quyền sở hữu lớp. 3) Lưu DB & publish AssignmentCreated. 4) Xem bài nộp qua GET /:id/submissions.",
     "• GV không phụ trách lớp → HTTP 403.\n• Thiếu tiêu đề/deadline → HTTP 400."),
    ("UC006", "Nộp / cập nhật bài tập (OCC & Idempotency)", "Sinh viên",
     "SV nộp hoặc chỉnh sửa bài tập với kiểm soát phiên bản lạc quan (Optimistic Locking) và khóa chống gửi lặp.",
     "SV đã ghi danh lớp học phần; bài tập tồn tại.",
     "Lưu/cập nhật submissions tăng version = version + 1; phát AssignmentSubmitted.",
     "1) Client gửi POST /api/assignments/:id/submit kèm X-Idempotency-Key và expectedVersion. 2) Kiểm tra idempotency_keys. 3) Nếu cập nhật, chạy UPDATE nguyên tử WHERE id=? AND version=?. 4) Thành công (changes===1) → lưu key, phát event, trả HTTP 200.",
     "• Retry cùng key → HTTP 200 replay kết quả cũ.\n• Xung đột version từ 2 tab (changes===0) → HTTP 409 Conflict (Test #8)."),
    ("UC007", "Tìm kiếm toàn hệ thống", "Sinh viên, Giảng viên, Admin",
     "Tra cứu nhanh khóa học, bài giảng và bài thảo luận diễn đàn bằng từ khóa.",
     "Đã đăng nhập với JWT hợp lệ.",
     "Trả về kết quả khớp từ khóa nằm trong phạm vi quyền truy cập.",
     "1) Gửi GET /api/search?q=tu_khoa. 2) Truy vấn courses, lectures, forum_posts lọc theo enrollments của SV hoặc lecturer_id của GV.",
     "• Không trả về bài giảng/bài đăng của lớp SV chưa ghi danh."),
    ("UC008", "Làm bài & nộp bài thi trắc nghiệm ★", "Sinh viên",
     "Nghiệp vụ trọng yếu nhất: lấy đề ẩn đáp án đúng, tự lưu nháp, nộp bài chống retry/tranh chấp đồng thời và tự chấm điểm.",
     "SV đã ghi danh lớp chứa bài Quiz; đề thi is_published = 1.",
     "quiz_attempts chuyển SUBMITTED kèm điểm; phát QuizSubmitted đồng bộ grading & notification.",
     "1) GET /:id/take tạo attempt (IN_PROGRESS, version=1) và loại bỏ hoàn toàn correct_option_index. 2) SV lưu nháp liên tục vào localStorage + PUT /:id/draft. 3) POST /:id/submit kèm X-Idempotency-Key: kiểm tra replay → kiểm tra chưa SUBMITTED → chấm điểm tự động → UPDATE nguyên tử OCC → publish QuizSubmitted.",
     "• Idempotency hit → HTTP 200 cũ.\n• Bài đã SUBMITTED → HTTP 400.\n• Tranh chấp version (changes===0) → HTTP 409 Conflict (Tests #5, #7)."),
    ("UC009", "Tạo đề thi & xem lượt làm bài lớp", "Giảng viên, Admin",
     "Tạo đề thi trắc nghiệm có giới hạn thời gian, danh sách câu hỏi/đáp án đúng và giám sát kết quả làm bài của SV.",
     "Quyền LECTURER/ADMIN phụ trách lớp học phần.",
     "Lưu quizzes và questions (bảo vệ correct_option_index ở phía server).",
     "1) GV gửi POST /api/quizzes kèm courseId, title, durationMinutes, questions[]. 2) Validate dữ liệu đầu vào. 3) Xem danh sách attempts qua GET /:id/attempts.",
     "• Câu hỏi thiếu đáp án/chỉ số đáp án sai → HTTP 400 (Test #11).\n• SV gọi API tạo đề → HTTP 403 (Test #10)."),
    ("UC010", "Xem bảng điểm cá nhân", "Sinh viên",
     "Tra cứu toàn bộ điểm thi trắc nghiệm (tự đồng bộ) và điểm bài tập (GV chấm tay) của chính mình.",
     "Đăng nhập với quyền STUDENT.",
     "Hiển thị danh sách điểm kèm loại (QUIZ/ASSIGNMENT), phản hồi và tên bài.",
     "1) Client gọi GET /api/grades/my-grades. 2) Server lọc chặt theo req.user.id. 3) Trả điểm kèm metadata.",
     "• SV không thể xem điểm của SV khác (NFR-05)."),
    ("UC011", "Tổng hợp bảng điểm lớp & chấm tay", "Giảng viên, Admin",
     "Xem bảng điểm toàn bộ lớp học phần và thực hiện chấm điểm/nhận xét bài tập thủ công (0–10).",
     "Quyền LECTURER (chủ lớp) hoặc ADMIN.",
     "Ghi/cập nhật bảng grades với ràng buộc UNIQUE(student_id, item_type, item_id).",
     "1) GV mở GET /api/grades/course/:courseId. 2) Nhập điểm & feedback gửi POST /api/grades/manual. 3) Server validate điểm trong đoạn [0, 10].",
     "• Điểm < 0 hoặc > 10 → HTTP 400.\n• SV gọi API chấm điểm → HTTP 403."),
    ("UC012", "Thảo luận diễn đàn lớp học", "Sinh viên, Giảng viên, Admin",
     "Tạo chủ đề trao đổi, bình luận hỏi đáp và xóa bài viết đúng thẩm quyền trong lớp học phần.",
     "Đã ghi danh lớp (nếu là SV) hoặc phụ trách lớp (GV).",
     "Lưu/xóa bản ghi trong forum_posts và forum_comments.",
     "1) Xem bài qua GET /api/forum/course/:courseId hoặc /posts/:id. 2) Đăng bài (POST /posts) và bình luận (POST /posts/:id/comments). 3) Tác giả hoặc GV/Admin xóa bài (DELETE /posts/:id).",
     "• SV chưa ghi danh truy cập forum lớp → HTTP 403.\n• SV xóa bài của người khác → HTTP 403."),
    ("UC013", "Nhận thông báo sự kiện & Broadcast", "Tất cả / GV, Admin",
     "Nhận thông báo tự động phát sinh từ Event Bus, đánh dấu đã đọc và cho phép GV/Admin gửi thông báo hàng loạt.",
     "JWT hợp lệ; quyền LECTURER/ADMIN cho Broadcast.",
     "Cập nhật is_read=1 trong notifications hoặc chèn hàng loạt thông báo mới.",
     "1) Subscriber lắng nghe QuizSubmitted / AssignmentCreated → chèn notifications (chống trùng). 2) Người dùng xem GET /api/notifications, gọi PUT /:id/read hoặc /read-all. 3) GV/Admin gửi POST /broadcast.",
     "• SV gọi /broadcast → HTTP 403."),
    ("UC014", "Gợi ý kế hoạch ôn tập (AI Study Advisor)", "Sinh viên",
     "Phân tích điểm trung bình, phát hiện môn yếu (< 5 điểm) và nhắc bài tập sắp đến hạn bằng luật nội bộ giải thích được.",
     "Đăng nhập quyền STUDENT.",
     "Trả kế hoạch ôn tập cá nhân hóa kèm lý do giải thích rõ ràng; không gọi API bên ngoài.",
     "1) Gửi GET /api/ai/study-plan. 2) Đọc grades & assignments của SV. 3) Áp dụng luật ưu tiên sinh khuyến nghị theo môn & deadline.",
     "• Bảo đảm 100% quyền riêng tư dữ liệu PII (không rò rỉ ra LLM bên ngoài)."),
    ("UC015", "Quản trị Users, Audit Logs & Backup DB", "Admin",
     "Theo dõi nhật ký hoạt động nhạy cảm, thống kê hệ thống, quản lý tài khoản và kích hoạt sao lưu CSDL.",
     "Đăng nhập quyền ADMIN.",
     "Xuất nhật ký audit_logs, cập nhật users hoặc tạo tệp backup SQLite.",
     "1) Xem GET /api/admin/activity. 2) Quản trị tài khoản qua /api/auth/users (PATCH/DELETE). 3) Gọi POST /api/admin/backup để sao lưu CSDL.",
     "• SV/GV gọi API /api/admin/* → HTTP 403 Forbidden (Test #15)."),
]

# ==============================================================================
# 5. TỪ ĐIỂN DỮ LIỆU ĐỦ 16 BẢNG (KHỚP 100% database.service.ts)
# ==============================================================================
DATA_DICTIONARY_16 = [
    ("1. users", "identity", [
        ("id", "TEXT", "PK NOT NULL", "Định danh duy nhất người dùng (UUID)"),
        ("code", "TEXT", "UNIQUE NOT NULL", "Mã SV/GV/Admin (vd: SV001)"),
        ("name", "TEXT", "NOT NULL", "Họ và tên đầy đủ"),
        ("email", "TEXT", "UNIQUE NOT NULL", "Email đăng nhập"),
        ("password_hash", "TEXT", "NOT NULL", "Mật khẩu băm bcryptjs"),
        ("role", "TEXT", "CHECK IN ('STUDENT','LECTURER','ADMIN')", "Vai trò phân quyền RBAC"),
        ("department", "TEXT", "NOT NULL", "Khoa / Bộ môn trực thuộc"),
        ("avatar_url", "TEXT", "NULL", "Đường dẫn ảnh đại diện (ALTER TABLE)"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm tạo (ISO-8601)"),
    ]),
    ("2. password_reset_tokens", "identity", [
        ("token", "TEXT", "PK NOT NULL", "Mã token đặt lại mật khẩu"),
        ("user_id", "TEXT", "NOT NULL (→ users.id)", "Người dùng yêu cầu đặt lại"),
        ("expires_at", "TEXT", "NOT NULL", "Thời điểm hết hạn token"),
        ("used", "INTEGER", "NOT NULL DEFAULT 0", "0: chưa dùng, 1: đã dùng"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm khởi tạo token"),
    ]),
    ("3. courses", "course", [
        ("id", "TEXT", "PK NOT NULL", "Định danh lớp học phần"),
        ("code", "TEXT", "NOT NULL", "Mã học phần (vd: IT401)"),
        ("title", "TEXT", "NOT NULL", "Tên lớp học phần"),
        ("lecturer_id", "TEXT", "NOT NULL (→ users.id)", "Giảng viên phụ trách"),
        ("semester", "TEXT", "NOT NULL", "Học kỳ (vd: HK1-2026)"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm tạo lớp"),
    ]),
    ("4. enrollments", "course", [
        ("id", "TEXT", "PK NOT NULL", "Định danh bản ghi ghi danh"),
        ("course_id", "TEXT", "NOT NULL, UQ(course_id, student_id)", "Mã lớp học phần"),
        ("student_id", "TEXT", "NOT NULL, UQ(course_id, student_id)", "Mã sinh viên ghi danh"),
        ("enrolled_at", "TEXT", "NOT NULL", "Thời điểm ghi danh"),
    ]),
    ("5. lectures", "course", [
        ("id", "TEXT", "PK NOT NULL", "Định danh bài giảng"),
        ("course_id", "TEXT", "NOT NULL (→ courses.id)", "Lớp học phần chứa bài giảng"),
        ("title", "TEXT", "NOT NULL", "Tiêu đề bài giảng"),
        ("content", "TEXT", "NOT NULL", "Nội dung mô tả/bài học"),
        ("file_url", "TEXT", "NULL", "Liên kết tệp PDF/Slide (S3/MinIO ở GĐ2)"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm đăng tải"),
    ]),
    ("6. assignments", "assignment", [
        ("id", "TEXT", "PK NOT NULL", "Định danh bài tập"),
        ("course_id", "TEXT", "NOT NULL (→ courses.id)", "Lớp học phần giao bài"),
        ("title", "TEXT", "NOT NULL", "Tiêu đề bài tập"),
        ("description", "TEXT", "NOT NULL", "Yêu cầu chi tiết bài tập"),
        ("deadline", "TEXT", "NOT NULL", "Hạn nộp bài (ISO-8601)"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm giao bài"),
    ]),
    ("7. submissions", "assignment", [
        ("id", "TEXT", "PK NOT NULL", "Định danh bài nộp"),
        ("assignment_id", "TEXT", "NOT NULL, UQ(assignment_id, student_id)", "Bài tập liên kết"),
        ("student_id", "TEXT", "NOT NULL, UQ(assignment_id, student_id)", "Sinh viên nộp bài"),
        ("file_url", "TEXT", "NULL", "Đường dẫn tệp nộp bài"),
        ("submitted_text", "TEXT", "NULL", "Nội dung bài làm trực tiếp"),
        ("submitted_at", "TEXT", "NOT NULL", "Thời điểm nộp gần nhất"),
        ("status", "TEXT", "NOT NULL", "Trạng thái bài nộp"),
        ("version", "INTEGER", "NOT NULL DEFAULT 1", "Phiên bản phục vụ Optimistic Locking (OCC)"),
    ]),
    ("8. quizzes", "quiz", [
        ("id", "TEXT", "PK NOT NULL", "Định danh đề kiểm tra"),
        ("course_id", "TEXT", "NOT NULL (→ courses.id)", "Lớp học phần"),
        ("title", "TEXT", "NOT NULL", "Tên bài kiểm tra"),
        ("duration_minutes", "INTEGER", "NOT NULL", "Thời gian làm bài (phút)"),
        ("is_published", "INTEGER", "NOT NULL DEFAULT 1", "1: mở thi, 0: nháp"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm tạo đề"),
    ]),
    ("9. questions", "quiz", [
        ("id", "TEXT", "PK NOT NULL", "Định danh câu hỏi"),
        ("quiz_id", "TEXT", "NOT NULL (→ quizzes.id)", "Đề kiểm tra chứa câu hỏi"),
        ("content", "TEXT", "NOT NULL", "Nội dung câu hỏi"),
        ("options_json", "TEXT", "NOT NULL", "Mảng lựa chọn dạng JSON"),
        ("correct_option_index", "INTEGER", "NOT NULL", "Chỉ số đáp án đúng (ẨN khi gọi /take)"),
    ]),
    ("10. quiz_attempts", "quiz", [
        ("id", "TEXT", "PK NOT NULL", "Định danh lượt làm bài"),
        ("quiz_id", "TEXT", "NOT NULL, UQ(quiz_id, student_id)", "Đề kiểm tra"),
        ("student_id", "TEXT", "NOT NULL, UQ(quiz_id, student_id)", "Sinh viên dự thi"),
        ("answers_json", "TEXT", "NOT NULL", "Đáp án nháp/đã nộp dạng JSON"),
        ("score", "REAL", "NULL", "Điểm số tự động chấm (thang 10)"),
        ("started_at", "TEXT", "NOT NULL", "Thời điểm bắt đầu làm"),
        ("submitted_at", "TEXT", "NULL", "Thời điểm nộp bài"),
        ("status", "TEXT", "NOT NULL", "IN_PROGRESS | SUBMITTED"),
        ("version", "INTEGER", "NOT NULL DEFAULT 1", "Phiên bản phục vụ Optimistic Locking (OCC)"),
    ]),
    ("11. grades", "grading", [
        ("id", "TEXT", "PK NOT NULL", "Định danh bản ghi điểm"),
        ("course_id", "TEXT", "NOT NULL (→ courses.id)", "Lớp học phần"),
        ("student_id", "TEXT", "NOT NULL, UQ(student,type,item)", "Sinh viên nhận điểm"),
        ("item_type", "TEXT", "NOT NULL, UQ(student,type,item)", "'QUIZ' hoặc 'ASSIGNMENT'"),
        ("item_id", "TEXT", "NOT NULL, UQ(student,type,item)", "Mã bài kiểm tra / bài tập"),
        ("score", "REAL", "NOT NULL", "Điểm số (validate 0–10 ở API)"),
        ("feedback", "TEXT", "NULL", "Nhận xét của giảng viên"),
        ("graded_at", "TEXT", "NOT NULL", "Thời điểm chấm / đồng bộ"),
    ]),
    ("12. forum_posts", "forum", [
        ("id", "TEXT", "PK NOT NULL", "Định danh bài thảo luận"),
        ("course_id", "TEXT", "NOT NULL (→ courses.id)", "Lớp học phần"),
        ("author_id / name / role", "TEXT", "NOT NULL", "Thông tin tác giả snapshot"),
        ("title", "TEXT", "NOT NULL", "Tiêu đề chủ đề"),
        ("content", "TEXT", "NOT NULL", "Nội dung thảo luận"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm đăng"),
    ]),
    ("13. forum_comments", "forum", [
        ("id", "TEXT", "PK NOT NULL", "Định danh bình luận"),
        ("post_id", "TEXT", "NOT NULL (→ forum_posts.id)", "Chủ đề cha"),
        ("author_id / name / role", "TEXT", "NOT NULL", "Thông tin người bình luận"),
        ("content", "TEXT", "NOT NULL", "Nội dung bình luận"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm bình luận"),
    ]),
    ("14. notifications", "notification", [
        ("id", "TEXT", "PK NOT NULL", "Định danh thông báo"),
        ("user_id", "TEXT", "NOT NULL (→ users.id)", "Người nhận thông báo"),
        ("title", "TEXT", "NOT NULL", "Tiêu đề thông báo"),
        ("message", "TEXT", "NOT NULL", "Nội dung chi tiết"),
        ("is_read", "INTEGER", "NOT NULL DEFAULT 0", "0: chưa đọc, 1: đã đọc"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm tạo thông báo"),
    ]),
    ("15. idempotency_keys", "shared", [
        ("key", "TEXT", "PK*(key, endpoint, user_id)", "Khóa X-Idempotency-Key từ client"),
        ("endpoint", "TEXT", "PK*(key, endpoint, user_id)", "Đường dẫn API được bảo vệ"),
        ("user_id", "TEXT", "PK*(key, endpoint, user_id)", "Người gửi yêu cầu"),
        ("response_status", "INTEGER", "NOT NULL", "Mã HTTP đã lưu để replay"),
        ("response_body", "TEXT", "NOT NULL", "Body JSON đã lưu để replay"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm ghi nhận (TTL ở Redis GĐ2)"),
    ]),
    ("16. audit_logs", "admin / shared", [
        ("id", "TEXT", "PK NOT NULL", "Định danh dòng nhật ký"),
        ("user_id", "TEXT", "NULL", "Người thực hiện thao tác"),
        ("action", "TEXT", "NOT NULL", "Tên hành động (vd: LOGIN, BACKUP...)"),
        ("resource", "TEXT", "NOT NULL", "Tài nguyên bị tác động"),
        ("details", "TEXT", "NULL", "Chi tiết bổ sung"),
        ("created_at", "TEXT", "NOT NULL", "Thời điểm ghi log"),
    ]),
]
