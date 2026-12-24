# -*- coding: utf-8 -*-
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT_DIR = Path(r"C:\doan4nguoi\scratch_report_build\imgs")
OUT_DIR.mkdir(parents=True, exist_ok=True)
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

BASE_CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: "Segoe UI", "Roboto", "Arial", sans-serif;
  background: #ffffff;
  color: #0f172a;
  display: inline-block;
  padding: 20px;
}
.canvas {
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
  border-radius: 12px;
  padding: 22px 26px 24px 26px;
}
.title {
  text-align: center;
  font-size: 20px;
  font-weight: 800;
  color: #0f294a;
  letter-spacing: 0.4px;
  margin-bottom: 4px;
}
.subtitle {
  text-align: center;
  font-size: 12.5px;
  color: #475569;
  margin-bottom: 16px;
}
"""

def wrap_html(inner, width=1280):
    return f"""<!DOCTYPE html>
<html lang="vi">
<head><meta charset="utf-8"><style>{BASE_CSS} .canvas {{ width: {width}px; }}</style></head>
<body><div class="canvas">{inner}</div></body>
</html>"""

def actor_svg(x, y, label, sub="", color="#1e3a8a"):
    sub_el = f'<text x="{x}" y="{y+67}" text-anchor="middle" font-size="10.5" fill="#475569">{sub}</text>' if sub else ""
    return f"""
    <g>
      <circle cx="{x}" cy="{y}" r="11" fill="#eff6ff" stroke="{color}" stroke-width="2.2"/>
      <line x1="{x}" y1="{y+11}" x2="{x}" y2="{y+33}" stroke="{color}" stroke-width="2.2"/>
      <line x1="{x-14}" y1="{y+19}" x2="{x+14}" y2="{y+19}" stroke="{color}" stroke-width="2.2"/>
      <line x1="{x}" y1="{y+33}" x2="{x-12}" y2="{y+48}" stroke="{color}" stroke-width="2.2"/>
      <line x1="{x}" y1="{y+33}" x2="{x+12}" y2="{y+48}" stroke="{color}" stroke-width="2.2"/>
      <text x="{x}" y="{y+55}" text-anchor="middle" font-size="12" font-weight="700" fill="#0f294a">{label}</text>
      {sub_el}
    </g>"""

def uc_ellipse(cx, cy, rx, ry, code, line1, line2="", fill="#eff6ff", stroke="#2563eb"):
    if line2:
        t = f"""
        <text x="{cx}" y="{cy-8}" text-anchor="middle" font-size="9.5" font-weight="800" fill="{stroke}">{code}</text>
        <text x="{cx}" y="{cy+4}" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">{line1}</text>
        <text x="{cx}" y="{cy+16}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0f172a">{line2}</text>"""
    else:
        t = f"""
        <text x="{cx}" y="{cy-3}" text-anchor="middle" font-size="9.5" font-weight="800" fill="{stroke}">{code}</text>
        <text x="{cx}" y="{cy+10}" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">{line1}</text>"""
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke}" stroke-width="1.8"/>{t}'

def html_gantt():
    rows = [
        ("T1", "Khảo sát bài toán, thiết kế bảng hỏi 30 câu & xác định Stakeholder", "Doanh (C), Cả nhóm", 0, 1, "#1d4ed8"),
        ("T2", "Tổng hợp khảo sát, đặc tả FR/NFR/QAS & hoàn thiện BKT 1", "Doanh, Tuấn (C)", 1, 1, "#1d4ed8"),
        ("T3", "Thiết kế kiến trúc 4+1 Views, Use Case, FHD & ERD 16 bảng", "Cả nhóm (Doanh điều phối)", 2, 1, "#0369a1"),
        ("T4", "Khởi tạo Repo, Shared Kernel (SQLite/JWT/EventBus) & Identity 4 tầng", "Doanh (C), Hồng", 3, 1, "#0f766e"),
        ("T5", "Hiện thực Course, Forum, Search & RBAC ghi danh lớp học phần", "Tuấn (C), Doanh", 4, 1, "#0f766e"),
        ("T6", "Hiện thực Assignment (OCC), Quiz (ẩn đáp án, /draft, Idempotency)", "Quang (C), Hồng", 5, 1, "#b45309"),
        ("T7", "Hiện thực Grading (Event Sync), Notification, Admin & AI Study Advisor", "Hồng (C), Quang", 6, 1, "#b45309"),
        ("T8", "Xây dựng SPA Frontend, chạy 16/16 test Jest/Supertest & Docker", "Quang, Hồng, Tuấn", 7, 1, "#7c3aed"),
        ("T9", "Kiểm chứng thực nghiệm, hoàn thiện báo cáo tổng hợp & chuẩn bị bảo vệ", "Cả nhóm (4 SV)", 8, 1, "#be123c"),
    ]
    trs = ""
    for code, task, owner, start, dur, color in rows:
        tds = ""
        for w in range(9):
            if start <= w < start + dur:
                tds += f'<td style="padding:3px;"><div style="height:26px;border-radius:6px;background:{color};color:#fff;font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:center;">W{w+1}</div></td>'
            elif w == start + 1 and code in ("T3", "T6"):
                tds += f'<td style="padding:3px;"><div style="height:26px;border-radius:6px;background:{color}22;border:1px dashed {color};color:{color};font-size:9.5px;font-weight:600;display:flex;align-items:center;justify-content:center;">Rà soát</div></td>'
            else:
                tds += '<td style="background:#f8fafc;border-left:1px solid #e2e8f0;"></td>'
        trs += f"""
        <tr style="border-bottom:1px solid #e2e8f0;">
          <td style="padding:7px 8px;font-weight:800;color:{color};text-align:center;font-size:12px;">{code}</td>
          <td style="padding:7px 10px;font-size:11.8px;color:#0f172a;font-weight:500;">{task}</td>
          <td style="padding:7px 8px;font-size:11px;color:#334155;text-align:center;font-weight:600;">{owner}</td>
          {tds}
        </tr>"""
    headers = "".join(f'<th style="padding:7px 4px;font-size:11px;background:#0f294a;color:#fff;width:54px;">Tuần {i+1}</th>' for i in range(9))
    inner = f"""
    <div class="title">BIỂU ĐỒ GANTT — KẾ HOẠCH THỰC HIỆN ĐỒ ÁN U-LMS (9 TUẦN • 4 THÀNH VIÊN)</div>
    <div class="subtitle">Phân bổ song song từ đặc tả yêu cầu (BKT 1), thiết kế 4+1 Views (BKT 2), hiện thực 10 phân hệ đến kiểm thử 16/16 PASS &amp; đóng gói Docker</div>
    <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;">
      <thead>
        <tr>
          <th style="padding:8px 6px;background:#0f294a;color:#fff;font-size:11.5px;width:44px;">Mã</th>
          <th style="padding:8px 10px;background:#0f294a;color:#fff;font-size:11.5px;text-align:left;width:390px;">Hạng mục công việc chính</th>
          <th style="padding:8px 8px;background:#0f294a;color:#fff;font-size:11.5px;width:165px;">Phụ trách chính (C)</th>
          {headers}
        </tr>
      </thead>
      <tbody>{trs}</tbody>
    </table>
    <div style="display:flex;gap:18px;justify-content:center;margin-top:14px;font-size:11px;color:#334155;">
      <span><b style="color:#1d4ed8;">■</b> Phân tích &amp; BKT 1</span>
      <span><b style="color:#0369a1;">■</b> Thiết kế Kiến trúc &amp; CSDL</span>
      <span><b style="color:#0f766e;">■</b> Core &amp; Course/Forum/Search</span>
      <span><b style="color:#b45309;">■</b> Quiz/Assignment/Grading/AI</span>
      <span><b style="color:#7c3aed;">■</b> Frontend, Test &amp; Docker</span>
      <span><b style="color:#be123c;">■</b> Nghiệm thu &amp; Báo cáo</span>
    </div>
    """
    return wrap_html(inner, 1180)

def html_system_context():
    inner = """
    <div class="title">SƠ ĐỒ NGỮ CẢNH HỆ THỐNG (SYSTEM CONTEXT DIAGRAM — U-LMS)</div>
    <div class="subtitle">Ranh giới hệ thống U-LMS với 3 nhóm người dùng nội bộ và 3 hệ thống tích hợp ngoài (Mục tiêu Production GĐ1–GĐ2)</div>
    <svg width="1100" height="470" viewBox="0 0 1100 470">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
        </marker>
        <marker id="arrBlue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb"/>
        </marker>
      </defs>
      <!-- Left Actors -->
      <rect x="28" y="42" width="230" height="92" rx="12" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/>
      <text x="143" y="72" text-anchor="middle" font-size="14" font-weight="800" fill="#1e3a8a">SINH VIÊN (STUDENT)</text>
      <text x="143" y="94" text-anchor="middle" font-size="11.2" fill="#334155">Xem bài giảng, nộp bài tập, thi Quiz,</text>
      <text x="143" y="111" text-anchor="middle" font-size="11.2" fill="#334155">xem điểm, diễn đàn, AI Study Plan</text>

      <rect x="28" y="188" width="230" height="92" rx="12" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/>
      <text x="143" y="218" text-anchor="middle" font-size="14" font-weight="800" fill="#14532d">GIẢNG VIÊN (LECTURER)</text>
      <text x="143" y="240" text-anchor="middle" font-size="11.2" fill="#334155">Quản lý lớp, đăng tài liệu, giao bài,</text>
      <text x="143" y="257" text-anchor="middle" font-size="11.2" fill="#334155">tạo đề thi, chấm tay &amp; broadcast</text>

      <rect x="28" y="334" width="230" height="92" rx="12" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
      <text x="143" y="364" text-anchor="middle" font-size="14" font-weight="800" fill="#78350f">QUẢN TRỊ VIÊN (ADMIN)</text>
      <text x="143" y="386" text-anchor="middle" font-size="11.2" fill="#334155">Quản lý tài khoản, xem audit_logs,</text>
      <text x="143" y="403" text-anchor="middle" font-size="11.2" fill="#334155">giám sát /health, sao lưu CSDL</text>

      <!-- Center System -->
      <rect x="380" y="95" width="340" height="280" rx="18" fill="#0f294a" stroke="#1e40af" stroke-width="3"/>
      <rect x="394" y="109" width="312" height="252" rx="12" fill="#173a66" stroke="#60a5fa" stroke-width="1.2" stroke-dasharray="5,4"/>
      <text x="550" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#93c5fd">HỆ THỐNG TRUNG TÂM</text>
      <text x="550" y="186" text-anchor="middle" font-size="24" font-weight="900" fill="#ffffff">U-LMS</text>
      <text x="550" y="210" text-anchor="middle" font-size="12.5" font-weight="600" fill="#dbeafe">University Learning Management System</text>
      <line x1="430" y1="228" x2="670" y2="228" stroke="#60a5fa" stroke-width="1"/>
      <text x="550" y="252" text-anchor="middle" font-size="11.5" fill="#e0f2fe">Evolutionary Modular Monolith</text>
      <text x="550" y="272" text-anchor="middle" font-size="11.2" fill="#bae6fd">10 Bounded Contexts • Event-Driven</text>
      <text x="550" y="292" text-anchor="middle" font-size="11.2" fill="#bae6fd">GĐ1: 2.000 SV (500 CCU)</text>
      <text x="550" y="311" text-anchor="middle" font-size="11.2" fill="#fde68a" font-weight="700">GĐ2: 30.000 SV (5.000 CCU)</text>
      <text x="550" y="338" text-anchor="middle" font-size="10.2" fill="#93c5fd">REST API JSON • JWT RBAC • OCC • Idempotency</text>

      <!-- Right External Systems -->
      <rect x="842" y="42" width="230" height="92" rx="12" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2" stroke-dasharray="6,3"/>
      <text x="957" y="70" text-anchor="middle" font-size="13.2" font-weight="800" fill="#4c1d95">SSO TRƯỜNG (OIDC)</text>
      <text x="957" y="92" text-anchor="middle" font-size="10.8" fill="#475569">OAuth2 / OpenID Connect</text>
      <text x="957" y="109" text-anchor="middle" font-size="10.5" fill="#6d28d9" font-weight="700">[Tích hợp mục tiêu GĐ1–GĐ2]</text>

      <rect x="842" y="188" width="230" height="92" rx="12" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2" stroke-dasharray="6,3"/>
      <text x="957" y="216" text-anchor="middle" font-size="13.2" font-weight="800" fill="#4c1d95">CỔNG ĐÀO TẠO (SIS)</text>
      <text x="957" y="238" text-anchor="middle" font-size="10.8" fill="#475569">Đồng bộ SV, Lớp học phần, Điểm</text>
      <text x="957" y="255" text-anchor="middle" font-size="10.5" fill="#6d28d9" font-weight="700">[REST / Webhook mục tiêu GĐ2]</text>

      <rect x="842" y="334" width="230" height="92" rx="12" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2" stroke-dasharray="6,3"/>
      <text x="957" y="362" text-anchor="middle" font-size="13.2" font-weight="800" fill="#4c1d95">SMTP / OBJECT STORAGE</text>
      <text x="957" y="384" text-anchor="middle" font-size="10.8" fill="#475569">Gửi email thông báo &amp; lưu tệp S3/MinIO</text>
      <text x="957" y="401" text-anchor="middle" font-size="10.5" fill="#6d28d9" font-weight="700">[Hạ tầng mở rộng Production]</text>

      <!-- Arrows Left -->
      <line x1="258" y1="88" x2="376" y2="165" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arrBlue)" marker-start="url(#arrBlue)"/>
      <text x="305" y="110" font-size="10.2" font-weight="600" fill="#1e40af">HTTPS / SPA</text>
      <line x1="258" y1="234" x2="376" y2="234" stroke="#15803d" stroke-width="2" marker-end="url(#arr)" marker-start="url(#arr)"/>
      <text x="317" y="225" text-anchor="middle" font-size="10.2" font-weight="600" fill="#166534">Quản lý lớp</text>
      <line x1="258" y1="380" x2="376" y2="305" stroke="#b45309" stroke-width="2" marker-end="url(#arr)" marker-start="url(#arr)"/>
      <text x="305" y="362" font-size="10.2" font-weight="600" fill="#92400e">Audit / Ops</text>

      <!-- Arrows Right -->
      <line x1="720" y1="165" x2="838" y2="88" stroke="#6d28d9" stroke-width="1.9" stroke-dasharray="5,3" marker-end="url(#arr)" marker-start="url(#arr)"/>
      <text x="790" y="112" text-anchor="middle" font-size="10.2" font-weight="600" fill="#5b21b6">Xác thực SSO</text>
      <line x1="720" y1="234" x2="838" y2="234" stroke="#6d28d9" stroke-width="1.9" stroke-dasharray="5,3" marker-end="url(#arr)" marker-start="url(#arr)"/>
      <text x="779" y="224" text-anchor="middle" font-size="10.2" font-weight="600" fill="#5b21b6">Sync REST</text>
      <line x1="720" y1="305" x2="838" y2="380" stroke="#6d28d9" stroke-width="1.9" stroke-dasharray="5,3" marker-end="url(#arr)"/>
      <text x="782" y="362" text-anchor="middle" font-size="10.2" font-weight="600" fill="#5b21b6">Email / Files</text>
    </svg>
    """
    return wrap_html(inner, 1150)

def html_fhd():
    mods = [
        ("1. identity", "Xác thực & Tài khoản", ["Đăng ký / Đăng nhập JWT", "Quên & đặt lại mật khẩu", "Cập nhật hồ sơ & MK", "RBAC & Quản lý Users"], "#1d4ed8"),
        ("2. course", "Lớp học & Bài giảng", ["Danh mục & CRUD lớp", "Ghi danh sinh viên", "Đăng/xóa bài giảng", "Kiểm tra quyền ghi danh"], "#0369a1"),
        ("3. assignment", "Quản lý Bài tập", ["Tạo bài tập & deadline", "Nộp/sửa bài (OCC)", "Idempotency chống lặp", "Xem danh sách bài nộp"], "#0f766e"),
        ("4. quiz ★", "Kiểm tra trắc nghiệm", ["Tạo đề & câu hỏi", "Lấy đề (ẩn đáp án)", "Lưu nháp PUT /draft", "Nộp bài & tự chấm"], "#b45309"),
        ("5. grading", "Quản lý Điểm số", ["Sync điểm từ Quiz", "Chấm tay validate 0–10", "Bảng điểm cá nhân SV", "Bảng điểm tổng hợp lớp"], "#4338ca"),
        ("6. forum", "Diễn đàn thảo luận", ["Tạo chủ đề theo lớp", "Bình luận hỏi đáp", "Xem chi tiết & đếm BL", "Xóa bài đúng quyền"], "#0e7490"),
        ("7. notification", "Thông báo sự kiện", ["Tự tạo khi có Event", "Xem & đánh dấu đã đọc", "Đánh dấu đọc tất cả", "Broadcast GV/Admin"], "#6d28d9"),
        ("8. admin", "Quản trị & Kiểm toán", ["Nhật ký audit_logs", "Thống kê hệ thống", "Sao lưu CSDL backup", "Giám sát /health"], "#be123c"),
        ("9. ai", "Study Advisor (Mở rộng)", ["Phân tích điểm trung bình", "Cảnh báo môn dưới 5đ", "Nhắc deadline sắp tới", "Rule-based bảo mật PII"], "#15803d"),
        ("10. search", "Tìm kiếm (Mở rộng)", ["Tìm khóa học", "Tìm bài giảng", "Tìm chủ đề diễn đàn", "Lọc theo quyền truy cập"], "#475569"),
    ]
    row1 = ""
    row2 = ""
    for i, (code, title, items, col) in enumerate(mods):
        lis = "".join(f'<li style="padding:3px 0;font-size:10.5px;color:#334155;">• {it}</li>' for it in items)
        card = f"""
        <div style="border:1.8px solid {col};border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
          <div style="background:{col};color:#fff;padding:6px 8px;text-align:center;">
            <div style="font-size:10px;opacity:.9;font-weight:700;">{code}</div>
            <div style="font-size:11.6px;font-weight:800;">{title}</div>
          </div>
          <ul style="list-style:none;padding:7px 9px;">{lis}</ul>
        </div>"""
        if i < 5: row1 += card
        else: row2 += card
    inner = f"""
    <div class="title">SƠ ĐỒ PHÂN CẤP CHỨC NĂNG HỆ THỐNG U-LMS (FHD — 10 PHÂN HỆ)</div>
    <div class="subtitle">Cấu trúc 3 cấp: Hệ thống U-LMS → 10 Phân hệ nghiệp vụ (7 cốt lõi + 3 mở rộng) → 40 chức năng chi tiết khớp mã nguồn</div>
    <div style="display:flex;justify-content:center;margin-bottom:10px;">
      <div style="background:#0f294a;color:#fff;padding:10px 44px;border-radius:10px;font-size:15px;font-weight:800;border:2px solid #1d4ed8;">
        HỆ THỐNG QUẢN LÝ HỌC TẬP ĐẠI HỌC (U-LMS)
      </div>
    </div>
    <div style="height:14px;border-left:2.5px solid #64748b;margin:0 auto;width:0;"></div>
    <div style="border-top:2.5px solid #64748b;margin:0 100px 10px 100px;height:10px;"></div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:14px;">{row1}</div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;">{row2}</div>
    """
    return wrap_html(inner, 1180)

def html_nfr_roadmap():
    inner = """
    <div class="title">LỘ TRÌNH TIẾN HÓA QUY MÔ &amp; ÁNH XẠ NFRs ↔ QAS (2.000 → 30.000 SV)</div>
    <div class="subtitle">Tăng trưởng quy mô gấp 15 lần sinh viên và 10 lần CCU mà không phải viết lại hệ thống cốt lõi</div>
    <svg width="1100" height="390" viewBox="0 0 1100 390">
      <!-- Scale Bars Background -->
      <rect x="30" y="20" width="320" height="340" rx="14" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      <rect x="390" y="20" width="320" height="340" rx="14" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>
      <rect x="750" y="20" width="320" height="340" rx="14" fill="#ecfdf5" stroke="#059669" stroke-width="2"/>

      <!-- Headers -->
      <rect x="30" y="20" width="320" height="44" rx="14" fill="#475569"/>
      <rect x="30" y="48" width="320" height="16" fill="#475569"/>
      <text x="190" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">PROTOTYPE HIỆN TẠI</text>

      <rect x="390" y="20" width="320" height="44" rx="14" fill="#1d4ed8"/>
      <rect x="390" y="48" width="320" height="16" fill="#1d4ed8"/>
      <text x="550" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">GIAI ĐOẠN 1: 1 KHOA</text>

      <rect x="750" y="20" width="320" height="44" rx="14" fill="#059669"/>
      <rect x="750" y="48" width="320" height="16" fill="#059669"/>
      <text x="910" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">GIAI ĐOẠN 2: TOÀN TRƯỜNG</text>

      <!-- Numbers -->
      <text x="190" y="102" text-anchor="middle" font-size="22" font-weight="900" fill="#334155">Demo &amp; Kiểm thử</text>
      <text x="190" y="124" text-anchor="middle" font-size="12" fill="#475569">16/16 Jest Tests PASS • SQLite</text>

      <text x="550" y="102" text-anchor="middle" font-size="24" font-weight="900" fill="#1d4ed8">2.000 SV • 500 CCU</text>
      <text x="550" y="124" text-anchor="middle" font-size="12" fill="#1e40af">Modular Monolith • PostgreSQL + Redis</text>

      <text x="910" y="102" text-anchor="middle" font-size="24" font-weight="900" fill="#059669">30.000 SV • 5.000 CCU</text>
      <text x="910" y="124" text-anchor="middle" font-size="12" fill="#065f46">Tách Quiz Microservice • K8s HPA</text>

      <!-- Metric Bars -->
      <rect x="60" y="152" width="260" height="12" rx="6" fill="#e2e8f0"/>
      <rect x="60" y="152" width="35" height="12" rx="6" fill="#475569"/>
      <text x="60" y="146" font-size="10.5" font-weight="700" fill="#334155">Quy mô tải CCU</text>

      <rect x="420" y="152" width="260" height="12" rx="6" fill="#dbeafe"/>
      <rect x="420" y="152" width="90" height="12" rx="6" fill="#2563eb"/>
      <text x="420" y="146" font-size="10.5" font-weight="700" fill="#1e40af">Tải CCU: 500 (1x)</text>

      <rect x="780" y="152" width="260" height="12" rx="6" fill="#d1fae5"/>
      <rect x="780" y="152" width="260" height="12" rx="6" fill="#059669"/>
      <text x="780" y="146" font-size="10.5" font-weight="700" fill="#065f46">Tải CCU: 5.000 (10x)</text>

      <!-- Mapping Boxes -->
      <text x="55" y="196" font-size="11.5" font-weight="800" fill="#0f294a">Cơ chế đã kiểm chứng:</text>
      <text x="55" y="218" font-size="11" fill="#334155">✓ 10 Bounded Contexts rõ ràng</text>
      <text x="55" y="238" font-size="11" fill="#334155">✓ OCC (version) + Idempotency Key</text>
      <text x="55" y="258" font-size="11" fill="#334155">✓ RBAC &amp; ẩn đáp án khi thi (NFR-05)</text>
      <text x="55" y="278" font-size="11" fill="#334155">✓ InMemoryEventBus sync điểm</text>
      <text x="55" y="298" font-size="11" fill="#334155">✓ Dockerfile + HEALTHCHECK 30s</text>
      <text x="55" y="332" font-size="10.5" font-weight="700" fill="#b45309">Lưu ý: Chưa load test k6 5.000 CCU</text>

      <text x="415" y="196" font-size="11.5" font-weight="800" fill="#1e3a8a">Mục tiêu NFR/QAS GĐ1:</text>
      <text x="415" y="218" font-size="11" fill="#1e293b">• NFR-02: Uptime ≥ 99,5%, RTO &lt; 15p</text>
      <text x="415" y="238" font-size="11" fill="#1e293b">• NFR-04: Cô lập module, sửa 0 dòng chéo</text>
      <text x="415" y="258" font-size="11" fill="#1e293b">• NFR-05: 100% HTTPS/TLS 1.3 + OIDC</text>
      <text x="415" y="278" font-size="11" fill="#1e293b">• Backup DB hằng ngày + WAL Archive</text>
      <text x="415" y="298" font-size="11" fill="#1e293b">• 1–2 Containers sau Nginx Proxy</text>
      <text x="415" y="332" font-size="10.5" font-weight="700" fill="#1d4ed8">Gắn: QAS-02, QAS-04</text>

      <text x="775" y="196" font-size="11.5" font-weight="800" fill="#064e3b">Mục tiêu NFR/QAS GĐ2:</text>
      <text x="775" y="218" font-size="11" fill="#1e293b">• NFR-01: Tách riêng Quiz &lt; 2 tuần</text>
      <text x="775" y="238" font-size="11" fill="#1e293b">• NFR-03: P95 đọc &lt; 2s, nộp &lt; 3s</text>
      <text x="775" y="258" font-size="11" fill="#1e293b">• Lỗi HTTP 5xx &lt; 0,1%, 0% mất bài</text>
      <text x="775" y="278" font-size="11" fill="#1e293b">• Transactional Outbox + RabbitMQ</text>
      <text x="775" y="298" font-size="11" fill="#1e293b">• Read Replica + Redis Cluster + HPA</text>
      <text x="775" y="332" font-size="10.5" font-weight="700" fill="#059669">Gắn: QAS-01, QAS-02, QAS-03</text>

      <!-- Progression Arrows -->
      <polygon points="354,180 384,180 384,172 396,190 384,208 384,200 354,200" fill="#2563eb"/>
      <polygon points="714,180 744,180 744,172 756,190 744,208 744,200 714,200" fill="#059669"/>
    </svg>
    """
    return wrap_html(inner, 1150)

def html_usecase_overall():
    ucs_left = [
        (370, 88, "UC001", "Đăng ký, Đăng nhập", "&amp; Đổi/Quên mật khẩu"),
        (370, 162, "UC002", "Quản lý hồ sơ cá nhân", "&amp; Xem thông tin"),
        (370, 236, "UC003", "Xem lớp học phần", "&amp; Tài liệu bài giảng"),
        (370, 310, "UC004", "Quản lý lớp, ghi danh", "&amp; Đăng bài giảng"),
        (370, 384, "UC005", "Giao bài tập &amp; Xem", "danh sách bài nộp"),
        (370, 458, "UC006", "Nộp / Cập nhật bài tập", "(Kiểm soát OCC)"),
        (370, 532, "UC007", "Tìm kiếm khóa học,", "bài giảng &amp; diễn đàn"),
    ]
    ucs_right = [
        (730, 88, "UC008", "Làm bài thi trắc nghiệm", "(Lưu nháp &amp; Nộp bài)"),
        (730, 162, "UC009", "Tạo đề thi &amp; Giám sát", "lượt làm bài Quiz"),
        (730, 236, "UC010", "Xem bảng điểm cá nhân", "&amp; Lịch sử học tập"),
        (730, 310, "UC011", "Tổng hợp bảng điểm lớp", "&amp; Chấm tay (0–10)"),
        (730, 384, "UC012", "Thảo luận diễn đàn lớp", "(Đăng, bình luận, xóa)"),
        (730, 458, "UC013", "Nhận thông báo sự kiện", "&amp; Gửi Broadcast"),
        (730, 532, "UC014", "Gợi ý kế hoạch ôn tập", "(AI Study Advisor)"),
        (730, 606, "UC015", "Quản trị Users, Audit", "Logs &amp; Sao lưu CSDL"),
    ]
    ellipses = ""
    for cx, cy, code, l1, l2 in ucs_left:
        ellipses += uc_ellipse(cx, cy, 130, 28, code, l1, l2, "#eff6ff", "#1d4ed8")
    for cx, cy, code, l1, l2 in ucs_right:
        col = "#b45309" if code == "UC008" else ("#15803d" if code == "UC014" else ("#be123c" if code == "UC015" else "#0f766e"))
        bg = "#fffbeb" if code == "UC008" else ("#f0fdf4" if code == "UC014" else ("#fff1f2" if code == "UC015" else "#f0fdfa"))
        ellipses += uc_ellipse(cx, cy, 134, 28, code, l1, l2, bg, col)

    # Actor lines
    lines = ""
    # Student (85, 190)
    for cy in [88, 162, 236, 458, 532]:
        lines += f'<line x1="115" y1="205" x2="240" y2="{cy}" stroke="#1d4ed8" stroke-width="1.3" opacity="0.8"/>'
    for cy in [88, 236, 384, 458, 532]:
        lines += f'<path d="M 115 215 Q 530 {cy-30 if cy<250 else cy+10} 596 {cy}" fill="none" stroke="#1d4ed8" stroke-width="1.05" stroke-dasharray="2,2" opacity="0.55"/>'
    # Lecturer (85, 450)
    for cy in [88, 162, 236, 310, 384, 532]:
        lines += f'<line x1="115" y1="455" x2="240" y2="{cy}" stroke="#15803d" stroke-width="1.3" opacity="0.8"/>'
    for cy in [162, 310, 384, 458]:
        lines += f'<path d="M 115 470 Q 540 {cy+48} 596 {cy}" fill="none" stroke="#15803d" stroke-width="1.05" stroke-dasharray="2,2" opacity="0.55"/>'
    # Admin (1015, 210)
    for cy in [88, 162, 310, 458, 606]:
        lines += f'<line x1="980" y1="220" x2="864" y2="{cy}" stroke="#be123c" stroke-width="1.3" opacity="0.85"/>'
    # External Systems (1015, 480)
    for cy in [88, 310, 458]:
        lines += f'<line x1="980" y1="485" x2="864" y2="{cy}" stroke="#6d28d9" stroke-width="1.25" stroke-dasharray="5,3" opacity="0.85"/>'

    inner = f"""
    <div class="title">SƠ ĐỒ USE CASE TỔNG QUÁT HỆ THỐNG U-LMS (UML 2.5 — 15 USE CASES)</div>
    <div class="subtitle">Tổng hợp 4 tác nhân (3 nội bộ + 1 nhóm hệ thống ngoài lộ trình GĐ2) và toàn bộ 15 trường hợp sử dụng ánh xạ 10 Bounded Contexts</div>
    <svg width="1100" height="670" viewBox="0 0 1100 670">
      <!-- System Boundary -->
      <rect x="200" y="20" width="700" height="632" rx="16" fill="#f8fafc" stroke="#0f294a" stroke-width="2.5"/>
      <text x="550" y="46" text-anchor="middle" font-size="14" font-weight="800" fill="#0f294a">«system» HỆ THỐNG QUẢN LÝ HỌC TẬP ĐẠI HỌC (U-LMS)</text>
      <line x1="200" y1="54" x2="900" y2="54" stroke="#cbd5e1" stroke-width="1.2"/>
      {lines}
      {ellipses}
      {actor_svg(85, 175, "Sinh viên", "(STUDENT)", "#1d4ed8")}
      {actor_svg(85, 425, "Giảng viên", "(LECTURER)", "#15803d")}
      {actor_svg(1015, 185, "Quản trị viên", "(ADMIN)", "#be123c")}
      {actor_svg(1015, 455, "Hệ thống ngoài", "(SSO / SIS / SMTP)", "#6d28d9")}
    </svg>
    <div style="text-align:center;font-size:11px;color:#475569;margin-top:6px;">
      <b>Ghi chú:</b> Nét đứt màu tím biểu diễn tích hợp mục tiêu GĐ1–GĐ2 (OAuth2/OIDC, SIS, SMTP); các Use Case UC001–UC015 đều đã có API thực nghiệm trong Prototype.
    </div>
    """
    return wrap_html(inner, 1150)

def html_usecase_core():
    inner = f"""
    <div class="title">SƠ ĐỒ USE CASE CHI TIẾT — NHÓM ĐỊNH DANH, KHÓA HỌC &amp; BÀI TẬP (UC001–UC007)</div>
    <div class="subtitle">Thể hiện rõ các quan hệ &lt;&lt;include&gt;&gt; (xác thực JWT/RBAC, kiểm tra ghi danh, kiểm soát OCC) và &lt;&lt;extend&gt;&gt; (quên mật khẩu, replay Idempotency)</div>
    <svg width="1100" height="490" viewBox="0 0 1100 490">
      <defs>
        <marker id="openArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#475569" stroke-width="1.6"/>
        </marker>
      </defs>
      <rect x="200" y="18" width="700" height="452" rx="14" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2.2"/>
      <text x="550" y="42" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">Phân hệ: Identity • Course • Assignment • Search</text>

      <!-- Associations -->
      <line x1="115" y1="125" x2="250" y2="95" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="115" y1="135" x2="250" y2="178" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="115" y1="145" x2="250" y2="262" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="115" y1="155" x2="250" y2="345" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="115" y1="165" x2="250" y2="420" stroke="#1d4ed8" stroke-width="1.5"/>

      <line x1="980" y1="175" x2="845" y2="95" stroke="#15803d" stroke-width="1.5"/>
      <line x1="980" y1="185" x2="845" y2="262" stroke="#15803d" stroke-width="1.5"/>
      <line x1="980" y1="195" x2="845" y2="345" stroke="#15803d" stroke-width="1.5"/>

      <!-- Main UCs -->
      {uc_ellipse(365, 95, 115, 29, "UC001", "Đăng ký / Đăng nhập", "JWT &amp; Đặt lại MK")}
      {uc_ellipse(365, 178, 115, 28, "UC002", "Cập nhật hồ sơ", "&amp; Đổi mật khẩu")}
      {uc_ellipse(365, 262, 115, 28, "UC003", "Xem lớp học phần", "&amp; Bài giảng")}
      {uc_ellipse(365, 345, 115, 29, "UC006", "Nộp / Cập nhật bài tập", "(X-Idempotency-Key)")}
      {uc_ellipse(365, 420, 115, 26, "UC007", "Tìm kiếm toàn hệ thống", "")}

      <!-- Included / Extended UCs -->
      {uc_ellipse(725, 95, 120, 28, "INC-01", "Xác thực JWT", "&amp; Kiểm tra RBAC", "#f0fdf4", "#15803d")}
      {uc_ellipse(725, 178, 120, 28, "EXT-01", "Quên MK &amp; Token", "khôi phục (1 lần)", "#fef3c7", "#b45309")}
      {uc_ellipse(725, 262, 120, 28, "UC004", "Quản lý lớp, ghi danh", "&amp; Đăng bài giảng", "#eff6ff", "#0369a1")}
      {uc_ellipse(725, 345, 120, 29, "UC005", "Giao bài tập &amp; Xem", "danh sách bài nộp", "#eff6ff", "#0369a1")}
      {uc_ellipse(725, 420, 120, 27, "INC-02", "Kiểm tra ghi danh", "&amp; Optimistic Lock", "#f0fdf4", "#15803d")}

      <!-- Include / Extend Arrows -->
      <line x1="480" y1="95" x2="603" y2="95" stroke="#475569" stroke-width="1.3" stroke-dasharray="5,3" marker-end="url(#openArr)"/>
      <text x="542" y="88" text-anchor="middle" font-size="9.5" font-weight="700" fill="#15803d">&lt;&lt;include&gt;&gt;</text>

      <line x1="605" y1="168" x2="480" y2="108" stroke="#b45309" stroke-width="1.3" stroke-dasharray="5,3" marker-end="url(#openArr)"/>
      <text x="556" y="132" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b45309">&lt;&lt;extend&gt;&gt;</text>

      <line x1="480" y1="262" x2="603" y2="412" stroke="#475569" stroke-width="1.2" stroke-dasharray="5,3" marker-end="url(#openArr)"/>
      <text x="524" y="318" font-size="9.3" font-weight="700" fill="#15803d">&lt;&lt;include&gt;&gt;</text>

      <line x1="480" y1="358" x2="603" y2="418" stroke="#475569" stroke-width="1.2" stroke-dasharray="5,3" marker-end="url(#openArr)"/>
      <text x="548" y="384" font-size="9.3" font-weight="700" fill="#15803d">&lt;&lt;include&gt;&gt;</text>

      <line x1="480" y1="420" x2="603" y2="95" stroke="#475569" stroke-width="1.0" stroke-dasharray="4,4" marker-end="url(#openArr)"/>

      {actor_svg(85, 118, "Sinh viên", "(STUDENT)", "#1d4ed8")}
      {actor_svg(1015, 160, "Giảng viên", "(LECTURER)", "#15803d")}
    </svg>
    """
    return wrap_html(inner, 1150)

def html_usecase_quiz_admin():
    inner = f"""
    <div class="title">SƠ ĐỒ USE CASE CHI TIẾT — NHÓM THI CỬ, ĐIỂM, DIỄN ĐÀN, QUẢN TRỊ &amp; AI (UC008–UC015)</div>
    <div class="subtitle">Làm nổi bật phân hệ Quiz (mục tiêu tách Microservice GĐ2), đồng bộ Event Bus sang Grading &amp; Notification và AI rule-based</div>
    <svg width="1100" height="500" viewBox="0 0 1100 500">
      <defs>
        <marker id="openArr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#475569" stroke-width="1.6"/>
        </marker>
      </defs>
      <rect x="200" y="18" width="700" height="462" rx="14" fill="#f8fafc" stroke="#0f766e" stroke-width="2.2"/>
      <text x="550" y="42" text-anchor="middle" font-size="13" font-weight="800" fill="#0f766e">Phân hệ: Quiz ★ • Grading • Forum • Notification • Admin • AI</text>

      <!-- Associations -->
      <line x1="115" y1="125" x2="250" y2="95" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="115" y1="140" x2="250" y2="180" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="115" y1="150" x2="250" y2="262" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="115" y1="160" x2="250" y2="345" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="115" y1="170" x2="250" y2="425" stroke="#1d4ed8" stroke-width="1.5"/>

      <line x1="980" y1="145" x2="848" y2="95" stroke="#15803d" stroke-width="1.5"/>
      <line x1="980" y1="155" x2="848" y2="180" stroke="#15803d" stroke-width="1.5"/>
      <line x1="980" y1="165" x2="848" y2="262" stroke="#15803d" stroke-width="1.5"/>
      <line x1="980" y1="365" x2="848" y2="345" stroke="#be123c" stroke-width="1.5"/>
      <line x1="980" y1="378" x2="848" y2="425" stroke="#be123c" stroke-width="1.5"/>

      <!-- Left UCs -->
      {uc_ellipse(368, 95, 118, 29, "UC008", "Làm &amp; Nộp bài thi", "(Ẩn đáp án, tự chấm)", "#fffbeb", "#b45309")}
      {uc_ellipse(368, 180, 118, 28, "UC010", "Xem bảng điểm cá nhân", "&amp; Kết quả bài thi", "#eff6ff", "#4338ca")}
      {uc_ellipse(368, 262, 118, 28, "UC012", "Thảo luận diễn đàn", "(Đăng, bình luận, xóa)", "#ecfeff", "#0e7490")}
      {uc_ellipse(368, 345, 118, 28, "UC013", "Xem thông báo &amp;", "Đánh dấu đã đọc", "#f5f3ff", "#6d28d9")}
      {uc_ellipse(368, 425, 118, 28, "UC014", "AI Study Advisor", "(Kế hoạch ôn tập)", "#f0fdf4", "#15803d")}

      <!-- Right UCs -->
      {uc_ellipse(728, 95, 120, 28, "UC009", "Tạo đề thi &amp; Xem", "lượt làm bài lớp", "#fffbeb", "#b45309")}
      {uc_ellipse(728, 180, 120, 28, "UC011", "Chấm điểm tay (0–10)", "&amp; Bảng điểm lớp", "#eff6ff", "#4338ca")}
      {uc_ellipse(728, 262, 120, 28, "EXT-02", "Gửi thông báo hàng loạt", "(Broadcast)", "#f5f3ff", "#6d28d9")}
      {uc_ellipse(728, 345, 120, 29, "INC-03", "Phát QuizSubmitted", "→ Sync điểm &amp; TB", "#f0fdf4", "#059669")}
      {uc_ellipse(728, 425, 120, 28, "UC015", "Quản trị Users, Audit", "Logs &amp; Backup DB", "#fff1f2", "#be123c")}

      <!-- Relationships -->
      <line x1="486" y1="108" x2="606" y2="336" stroke="#059669" stroke-width="1.4" stroke-dasharray="5,3" marker-end="url(#openArr2)"/>
      <text x="556" y="218" text-anchor="middle" font-size="9.5" font-weight="700" fill="#059669">&lt;&lt;include&gt;&gt;</text>

      <line x1="486" y1="345" x2="606" y2="270" stroke="#6d28d9" stroke-width="1.3" stroke-dasharray="5,3" marker-end="url(#openArr2)"/>
      <text x="546" y="298" text-anchor="middle" font-size="9.3" font-weight="700" fill="#6d28d9">&lt;&lt;extend&gt;&gt;</text>

      {actor_svg(85, 125, "Sinh viên", "(STUDENT)", "#1d4ed8")}
      {actor_svg(1015, 130, "Giảng viên", "(LECTURER)", "#15803d")}
      {actor_svg(1015, 340, "Quản trị viên", "(ADMIN)", "#be123c")}
    </svg>
    """
    return wrap_html(inner, 1150)

def html_activity_quiz():
    inner = """
    <div class="title">BIỂU ĐỒ HOẠT ĐỘNG (ACTIVITY DIAGRAM — SWIMLANE) — UC008: THI &amp; NỘP BÀI TRẮC NGHIỆM</div>
    <div class="subtitle">Phân làn 4 thành phần: Sinh viên • Giao diện Web SPA • Quiz Backend (OCC &amp; Idempotency) • Event Bus / Grading / Notification</div>
    <svg width="1100" height="530" viewBox="0 0 1100 530">
      <defs>
        <marker id="actArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
        </marker>
      </defs>
      <!-- Lanes -->
      <rect x="20" y="16" width="235" height="495" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
      <rect x="255" y="16" width="245" height="495" fill="#eff6ff" stroke="#94a3b8" stroke-width="1.5"/>
      <rect x="500" y="16" width="320" height="495" fill="#fffbeb" stroke="#94a3b8" stroke-width="1.5"/>
      <rect x="820" y="16" width="260" height="495" fill="#f0fdf4" stroke="#94a3b8" stroke-width="1.5"/>

      <rect x="20" y="16" width="235" height="36" fill="#1e3a8a"/>
      <text x="137" y="39" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">1. SINH VIÊN</text>
      <rect x="255" y="16" width="245" height="36" fill="#1d4ed8"/>
      <text x="377" y="39" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">2. GIAO DIỆN SPA</text>
      <rect x="500" y="16" width="320" height="36" fill="#b45309"/>
      <text x="660" y="39" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">3. QUIZ BACKEND &amp; DB</text>
      <rect x="820" y="16" width="260" height="36" fill="#059669"/>
      <text x="950" y="39" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">4. EVENT BUS &amp; SUBSCRIBER</text>

      <!-- Start Node -->
      <circle cx="137" cy="80" r="11" fill="#0f172a"/>
      <line x1="137" y1="91" x2="137" y2="112" stroke="#334155" stroke-width="1.8" marker-end="url(#actArr)"/>

      <!-- Nodes -->
      <rect x="52" y="114" width="170" height="42" rx="10" fill="#fff" stroke="#1e3a8a" stroke-width="1.8"/>
      <text x="137" y="139" text-anchor="middle" font-size="11.2" font-weight="700">Mở bài kiểm tra Quiz</text>

      <line x1="222" y1="135" x2="290" y2="135" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr)"/>
      <rect x="292" y="114" width="170" height="42" rx="10" fill="#fff" stroke="#1d4ed8" stroke-width="1.8"/>
      <text x="377" y="132" text-anchor="middle" font-size="10.8" font-weight="700">GET /quizzes/:id/take</text>
      <text x="377" y="147" text-anchor="middle" font-size="10" fill="#475569">(Kèm Bearer JWT)</text>

      <line x1="462" y1="135" x2="540" y2="135" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr)"/>
      <rect x="542" y="110" width="236" height="50" rx="10" fill="#fff" stroke="#b45309" stroke-width="1.8"/>
      <text x="660" y="131" text-anchor="middle" font-size="10.8" font-weight="700">Xác thực STUDENT &amp; Ghi danh</text>
      <text x="660" y="147" text-anchor="middle" font-size="10" fill="#475569">Tạo attempt (v=1), ẩn correct_option_index</text>

      <!-- Draft loop -->
      <line x1="542" y1="150" x2="220" y2="210" stroke="#334155" stroke-width="1.5" marker-end="url(#actArr)"/>
      <rect x="52" y="196" width="170" height="46" rx="10" fill="#fff" stroke="#1e3a8a" stroke-width="1.8"/>
      <text x="137" y="216" text-anchor="middle" font-size="10.8" font-weight="700">Chọn đáp án từng câu</text>
      <text x="137" y="232" text-anchor="middle" font-size="10" fill="#475569">Tự động lưu nháp định kỳ</text>

      <line x1="222" y1="219" x2="290" y2="219" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr)"/>
      <rect x="292" y="196" width="170" height="46" rx="10" fill="#fff" stroke="#1d4ed8" stroke-width="1.8"/>
      <text x="377" y="215" text-anchor="middle" font-size="10.5" font-weight="700">Lưu localStorage +</text>
      <text x="377" y="231" text-anchor="middle" font-size="10.5" fill="#1d4ed8" font-weight="600">PUT /quizzes/:id/draft</text>

      <!-- Submit -->
      <line x1="137" y1="242" x2="137" y2="282" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr)"/>
      <rect x="52" y="284" width="170" height="42" rx="10" fill="#dbeafe" stroke="#1e3a8a" stroke-width="1.8"/>
      <text x="137" y="309" text-anchor="middle" font-size="11.2" font-weight="700">Nhấn "Nộp bài thi"</text>

      <line x1="222" y1="305" x2="290" y2="305" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr)"/>
      <rect x="292" y="282" width="170" height="46" rx="10" fill="#fff" stroke="#1d4ed8" stroke-width="1.8"/>
      <text x="377" y="301" text-anchor="middle" font-size="10.5" font-weight="700">POST /quizzes/:id/submit</text>
      <text x="377" y="317" text-anchor="middle" font-size="9.8" fill="#475569">+ X-Idempotency-Key</text>

      <!-- Decision Idempotency -->
      <line x1="462" y1="305" x2="565" y2="305" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr)"/>
      <polygon points="660,266 742,305 660,344 578,305" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
      <text x="660" y="301" text-anchor="middle" font-size="10" font-weight="800">Key đã có?</text>
      <text x="660" y="314" text-anchor="middle" font-size="9.5" fill="#78350f">(Replay?)</text>

      <!-- Yes Replay -->
      <line x1="590" y1="322" x2="462" y2="375" stroke="#15803d" stroke-width="1.5" marker-end="url(#actArr)"/>
      <text x="524" y="340" font-size="9.5" font-weight="700" fill="#15803d">Có → 200 cũ</text>

      <!-- No -> OCC Update -->
      <line x1="660" y1="344" x2="660" y2="376" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr)"/>
      <text x="688" y="363" font-size="9.5" font-weight="700" fill="#b45309">Chưa</text>

      <rect x="530" y="378" width="260" height="50" rx="10" fill="#fff" stroke="#b45309" stroke-width="1.8"/>
      <text x="660" y="398" text-anchor="middle" font-size="10.5" font-weight="700">Tự chấm điểm &amp; UPDATE nguyên tử</text>
      <text x="660" y="414" text-anchor="middle" font-size="9.8" fill="#475569">WHERE id=? AND version=? (OCC)</text>

      <!-- Conflict Branch -->
      <line x1="530" y1="403" x2="462" y2="455" stroke="#dc2626" stroke-width="1.5" marker-end="url(#actArr)"/>
      <text x="480" y="446" font-size="9.2" font-weight="700" fill="#dc2626">0 dòng → 409</text>

      <!-- Success -> UI & Event Bus -->
      <rect x="292" y="378" width="170" height="44" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="1.8"/>
      <text x="377" y="397" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14532d">Nhận HTTP 200 &amp; điểm</text>
      <text x="377" y="412" text-anchor="middle" font-size="9.6" fill="#166534">(hoặc hiện cảnh báo 409/400)</text>

      <rect x="292" y="440" width="170" height="36" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
      <text x="377" y="462" text-anchor="middle" font-size="10" font-weight="700" fill="#991b1b">Báo lỗi 409 / 400 cho SV</text>

      <line x1="790" y1="403" x2="848" y2="403" stroke="#059669" stroke-width="1.8" marker-end="url(#actArr)"/>
      <text x="819" y="394" text-anchor="middle" font-size="9.3" font-weight="700" fill="#059669">1 dòng</text>

      <rect x="850" y="370" width="205" height="58" rx="10" fill="#fff" stroke="#059669" stroke-width="1.8"/>
      <text x="952" y="392" text-anchor="middle" font-size="10.8" font-weight="800" fill="#065f46">Publish: QuizSubmitted</text>
      <text x="952" y="408" text-anchor="middle" font-size="10" fill="#334155">1) Grading → ghi bảng grades</text>
      <text x="952" y="421" text-anchor="middle" font-size="10" fill="#334155">2) Notification → tạo TB</text>

      <!-- End Node -->
      <line x1="292" y1="400" x2="152" y2="400" stroke="#334155" stroke-width="1.5" marker-end="url(#actArr)"/>
      <rect x="52" y="382" width="100" height="36" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="1.8"/>
      <text x="102" y="404" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14532d">Xem kết quả</text>
      <line x1="102" y1="418" x2="102" y2="452" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr)"/>
      <circle cx="102" cy="468" r="12" fill="none" stroke="#0f172a" stroke-width="2.2"/>
      <circle cx="102" cy="468" r="7" fill="#0f172a"/>
    </svg>
    """
    return wrap_html(inner, 1150)

def html_activity_assignment():
    inner = """
    <div class="title">BIỂU ĐỒ HOẠT ĐỘNG (ACTIVITY DIAGRAM — SWIMLANE) — UC006: NỘP BÀI TẬP VỚI OCC</div>
    <div class="subtitle">Cơ chế phát hiện xung đột ghi đè khi sinh viên nộp/chỉnh sửa bài tập đồng thời từ nhiều tab hoặc nhiều thiết bị</div>
    <svg width="1100" height="380" viewBox="0 0 1100 380">
      <defs>
        <marker id="actArr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
        </marker>
      </defs>
      <rect x="20" y="16" width="245" height="344" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
      <rect x="265" y="16" width="265" height="344" fill="#eff6ff" stroke="#94a3b8" stroke-width="1.5"/>
      <rect x="530" y="16" width="320" height="344" fill="#f0fdfa" stroke="#94a3b8" stroke-width="1.5"/>
      <rect x="850" y="16" width="230" height="344" fill="#f5f3ff" stroke="#94a3b8" stroke-width="1.5"/>

      <rect x="20" y="16" width="245" height="36" fill="#1e3a8a"/>
      <text x="142" y="39" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">1. SINH VIÊN (2 TABS)</text>
      <rect x="265" y="16" width="265" height="36" fill="#1d4ed8"/>
      <text x="397" y="39" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">2. GIAO DIỆN WEB SPA</text>
      <rect x="530" y="16" width="320" height="36" fill="#0f766e"/>
      <text x="690" y="39" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">3. ASSIGNMENT BACKEND &amp; DB</text>
      <rect x="850" y="16" width="230" height="36" fill="#6d28d9"/>
      <text x="965" y="39" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">4. EVENT BUS &amp; NOTI</text>

      <circle cx="142" cy="86" r="10" fill="#0f172a"/>
      <line x1="142" y1="96" x2="142" y2="118" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr2)"/>

      <rect x="54" y="120" width="176" height="48" rx="10" fill="#fff" stroke="#1e3a8a" stroke-width="1.8"/>
      <text x="142" y="141" text-anchor="middle" font-size="10.8" font-weight="700">Nhập nội dung / file_url</text>
      <text x="142" y="156" text-anchor="middle" font-size="9.8" fill="#475569">Nhấn "Nộp / Cập nhật bài"</text>

      <line x1="230" y1="144" x2="296" y2="144" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr2)"/>
      <rect x="298" y="118" width="198" height="52" rx="10" fill="#fff" stroke="#1d4ed8" stroke-width="1.8"/>
      <text x="397" y="139" text-anchor="middle" font-size="10.5" font-weight="700">POST /assignments/:id/submit</text>
      <text x="397" y="155" text-anchor="middle" font-size="9.8" fill="#475569">Gửi expectedVersion + Idempotency</text>

      <line x1="496" y1="144" x2="556" y2="144" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr2)"/>
      <rect x="558" y="116" width="264" height="56" rx="10" fill="#fff" stroke="#0f766e" stroke-width="1.8"/>
      <text x="690" y="136" text-anchor="middle" font-size="10.6" font-weight="700">Kiểm tra JWT, ghi danh &amp; key</text>
      <text x="690" y="152" text-anchor="middle" font-size="9.8" fill="#475569">UPDATE submissions SET version=version+1</text>
      <text x="690" y="164" text-anchor="middle" font-size="9.8" fill="#0f766e" font-weight="700">WHERE id=? AND version=expectedVersion</text>

      <line x1="690" y1="172" x2="690" y2="205" stroke="#334155" stroke-width="1.6" marker-end="url(#actArr2)"/>
      <polygon points="690,207 770,242 690,277 610,242" fill="#ccfbf1" stroke="#0f766e" stroke-width="2"/>
      <text x="690" y="246" text-anchor="middle" font-size="10.5" font-weight="800">changes === 1?</text>

      <!-- Conflict -->
      <line x1="610" y1="242" x2="496" y2="242" stroke="#dc2626" stroke-width="1.6" marker-end="url(#actArr2)"/>
      <text x="555" y="233" text-anchor="middle" font-size="9.5" font-weight="700" fill="#dc2626">Không (0)</text>
      <rect x="298" y="218" width="198" height="48" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="1.7"/>
      <text x="397" y="239" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991b1b">HTTP 409 Conflict</text>
      <text x="397" y="254" text-anchor="middle" font-size="9.6" fill="#7f1d1d">Yêu cầu tải lại bản mới nhất</text>

      <!-- Success -->
      <line x1="770" y1="242" x2="872" y2="242" stroke="#6d28d9" stroke-width="1.6" marker-end="url(#actArr2)"/>
      <text x="820" y="233" text-anchor="middle" font-size="9.5" font-weight="700" fill="#6d28d9">Có (1)</text>
      <rect x="874" y="216" width="182" height="52" rx="10" fill="#fff" stroke="#6d28d9" stroke-width="1.8"/>
      <text x="965" y="237" text-anchor="middle" font-size="10.5" font-weight="800" fill="#4c1d95">AssignmentSubmitted</text>
      <text x="965" y="254" text-anchor="middle" font-size="9.8" fill="#334155">Lưu thông báo GV/SV</text>

      <line x1="690" y1="277" x2="690" y2="306" stroke="#15803d" stroke-width="1.5"/>
      <line x1="690" y1="306" x2="496" y2="306" stroke="#15803d" stroke-width="1.5" marker-end="url(#actArr2)"/>
      <rect x="298" y="286" width="198" height="40" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="1.7"/>
      <text x="397" y="310" text-anchor="middle" font-size="10.6" font-weight="700" fill="#14532d">HTTP 200 (version mới)</text>

      <line x1="298" y1="306" x2="180" y2="306" stroke="#334155" stroke-width="1.5" marker-end="url(#actArr2)"/>
      <circle cx="142" cy="306" r="12" fill="none" stroke="#0f172a" stroke-width="2.2"/>
      <circle cx="142" cy="306" r="7" fill="#0f172a"/>
    </svg>
    """
    return wrap_html(inner, 1150)

def html_clean_arch():
    inner = """
    <div class="title">DEVELOPMENT VIEW — CLEAN ARCHITECTURE 4 TẦNG &amp; QUY TẮC PHỤ THUỘC</div>
    <div class="subtitle">Đã chuẩn hóa đủ 4 tầng tại backend/src/modules/identity/ — Các module còn lại sẵn thư mục khung để nâng cấp đồng bộ ở Production</div>
    <svg width="1100" height="390" viewBox="0 0 1100 390">
      <defs>
        <marker id="caArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f294a"/>
        </marker>
      </defs>
      <!-- Concentric Circles -->
      <circle cx="290" cy="198" r="168" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
      <text x="290" y="56" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">4. INFRASTRUCTURE (SQLite / PG / JWT)</text>

      <circle cx="290" cy="206" r="126" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>
      <text x="290" y="106" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1d4ed8">3. API / INTERFACE (Controllers)</text>

      <circle cx="290" cy="214" r="88" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/>
      <text x="290" y="152" text-anchor="middle" font-size="11.2" font-weight="800" fill="#15803d">2. APPLICATION (Use Cases)</text>

      <circle cx="290" cy="222" r="50" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>
      <text x="290" y="218" text-anchor="middle" font-size="11.5" font-weight="900" fill="#78350f">1. DOMAIN</text>
      <text x="290" y="233" text-anchor="middle" font-size="9.5" font-weight="700" fill="#92400e">Entities / Ports</text>

      <!-- Inward Arrows -->
      <line x1="126" y1="222" x2="236" y2="222" stroke="#0f294a" stroke-width="2" marker-end="url(#caArr)"/>
      <line x1="454" y1="222" x2="344" y2="222" stroke="#0f294a" stroke-width="2" marker-end="url(#caArr)"/>
      <text x="290" y="346" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f294a">Quy tắc phụ thuộc: Tầng ngoài chỉ phụ thuộc vào tầng trong</text>

      <!-- Right Status Table -->
      <rect x="520" y="32" width="540" height="325" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8"/>
      <rect x="520" y="32" width="540" height="38" rx="12" fill="#0f294a"/>
      <rect x="520" y="54" width="540" height="16" fill="#0f294a"/>
      <text x="790" y="56" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">ĐỐI CHIẾU TRẠNG THÁI 10 BOUNDED CONTEXTS THỰC TẾ</text>

      <rect x="540" y="86" width="500" height="58" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="1.6"/>
      <text x="556" y="109" font-size="12" font-weight="800" fill="#14532d">✓ Đã tách đầy đủ 4 tầng Clean Architecture (1 / 10 module)</text>
      <text x="556" y="129" font-size="11" fill="#166534">identity/ → api/identity.controller.ts • application/identity.service.ts • domain/user.entity.ts • infrastructure/identity.repository.ts</text>

      <rect x="540" y="158" width="500" height="82" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/>
      <text x="556" y="181" font-size="12" font-weight="800" fill="#78350f">⚠ Có sẵn 4 thư mục khung, controller gọi SQLite trực tiếp (6 / 10)</text>
      <text x="556" y="201" font-size="11" fill="#78350f">course/ • assignment/ • quiz/ • grading/ • forum/ • notification/</text>
      <text x="556" y="220" font-size="10.5" fill="#92400e">Mục đích: rút ngắn thời gian Prototype 9 tuần; dễ tách Repository/UseCase khi lên GĐ1.</text>

      <rect x="540" y="254" width="500" height="52" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.6"/>
      <text x="556" y="276" font-size="12" font-weight="800" fill="#1e3a8a">● Module mở rộng tinh gọn 1 tầng api/ (3 / 10 module)</text>
      <text x="556" y="294" font-size="11" fill="#1e40af">admin/ • ai/ (Study Advisor rule-based) • search/</text>

      <text x="540" y="334" font-size="11" font-weight="700" fill="#334155">Shared Kernel: shared/database • shared/events • shared/middleware • shared/audit</text>
    </svg>
    """
    return wrap_html(inner, 1150)

def html_screen_flow():
    inner = """
    <div class="title">SƠ ĐỒ LUỒNG MÀN HÌNH (SCREEN FLOW) — GIAO DIỆN SPA U-LMS</div>
    <div class="subtitle">Điều hướng trực quan từ màn hình Đăng nhập/Chuyển đổi vai trò demo nhanh tới các phân hệ Sinh viên, Giảng viên &amp; Quản trị viên</div>
    <svg width="1100" height="430" viewBox="0 0 1100 430">
      <defs>
        <marker id="sfArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
        </marker>
      </defs>
      <!-- Entry -->
      <rect x="30" y="162" width="175" height="96" rx="12" fill="#0f294a" stroke="#1d4ed8" stroke-width="2.2"/>
      <text x="117" y="196" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">TRANG CHỦ SPA</text>
      <text x="117" y="216" text-anchor="middle" font-size="10.8" fill="#bfdbfe">Đăng nhập / Đăng ký</text>
      <text x="117" y="233" text-anchor="middle" font-size="10.2" fill="#93c5fd">Quên MK • Demo nhanh</text>

      <!-- Role Hubs -->
      <rect x="275" y="34" width="180" height="62" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
      <text x="365" y="61" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e3a8a">KHÔNG GIAN SINH VIÊN</text>
      <text x="365" y="79" text-anchor="middle" font-size="10.2" fill="#1e40af">Role: STUDENT</text>

      <rect x="275" y="179" width="180" height="62" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
      <text x="365" y="206" text-anchor="middle" font-size="12.5" font-weight="800" fill="#14532d">KHÔNG GIAN GIẢNG VIÊN</text>
      <text x="365" y="224" text-anchor="middle" font-size="10.2" fill="#166534">Role: LECTURER</text>

      <rect x="275" y="324" width="180" height="62" rx="10" fill="#fee2e2" stroke="#be123c" stroke-width="2"/>
      <text x="365" y="351" text-anchor="middle" font-size="12.5" font-weight="800" fill="#881337">KHÔNG GIAN QUẢN TRỊ</text>
      <text x="365" y="369" text-anchor="middle" font-size="10.2" fill="#9f1239">Role: ADMIN</text>

      <!-- Lines Entry -> Hubs -->
      <line x1="205" y1="190" x2="273" y2="65" stroke="#1d4ed8" stroke-width="2" marker-end="url(#sfArr)"/>
      <line x1="205" y1="210" x2="273" y2="210" stroke="#15803d" stroke-width="2" marker-end="url(#sfArr)"/>
      <line x1="205" y1="230" x2="273" y2="355" stroke="#be123c" stroke-width="2" marker-end="url(#sfArr)"/>

      <!-- Student Screens -->
      <g transform="translate(520,22)">
        <rect x="0" y="0" width="128" height="44" rx="8" fill="#fff" stroke="#1d4ed8" stroke-width="1.5"/><text x="64" y="26" text-anchor="middle" font-size="10.5" font-weight="700">Lớp &amp; Bài giảng</text>
        <rect x="142" y="0" width="128" height="44" rx="8" fill="#fff" stroke="#1d4ed8" stroke-width="1.5"/><text x="206" y="26" text-anchor="middle" font-size="10.5" font-weight="700">Nộp bài tập (OCC)</text>
        <rect x="284" y="0" width="128" height="44" rx="8" fill="#fffbeb" stroke="#b45309" stroke-width="1.7"/><text x="348" y="26" text-anchor="middle" font-size="10.5" font-weight="700">Thi Quiz &amp; Nháp</text>
        <rect x="426" y="0" width="128" height="44" rx="8" fill="#fff" stroke="#1d4ed8" stroke-width="1.5"/><text x="490" y="26" text-anchor="middle" font-size="10.5" font-weight="700">Bảng điểm cá nhân</text>

        <rect x="0" y="56" width="128" height="44" rx="8" fill="#fff" stroke="#0e7490" stroke-width="1.5"/><text x="64" y="82" text-anchor="middle" font-size="10.5" font-weight="700">Diễn đàn lớp</text>
        <rect x="142" y="56" width="128" height="44" rx="8" fill="#f0fdf4" stroke="#15803d" stroke-width="1.5"/><text x="206" y="82" text-anchor="middle" font-size="10.5" font-weight="700">AI Study Plan</text>
        <rect x="284" y="56" width="128" height="44" rx="8" fill="#fff" stroke="#6d28d9" stroke-width="1.5"/><text x="348" y="82" text-anchor="middle" font-size="10.5" font-weight="700">Tìm kiếm / Thông báo</text>
        <rect x="426" y="56" width="128" height="44" rx="8" fill="#fff" stroke="#475569" stroke-width="1.5"/><text x="490" y="82" text-anchor="middle" font-size="10.5" font-weight="700">Hồ sơ &amp; Đổi MK</text>
      </g>
      <line x1="455" y1="65" x2="518" y2="65" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#sfArr)"/>

      <!-- Lecturer Screens -->
      <g transform="translate(520,165)">
        <rect x="0" y="0" width="128" height="44" rx="8" fill="#fff" stroke="#15803d" stroke-width="1.5"/><text x="64" y="26" text-anchor="middle" font-size="10.5" font-weight="700">Quản lý lớp &amp; Ghi danh</text>
        <rect x="142" y="0" width="128" height="44" rx="8" fill="#fff" stroke="#15803d" stroke-width="1.5"/><text x="206" y="26" text-anchor="middle" font-size="10.5" font-weight="700">Đăng bài giảng</text>
        <rect x="284" y="0" width="128" height="44" rx="8" fill="#fff" stroke="#15803d" stroke-width="1.5"/><text x="348" y="26" text-anchor="middle" font-size="10.5" font-weight="700">Giao bài &amp; Chấm tay</text>
        <rect x="426" y="0" width="128" height="44" rx="8" fill="#fffbeb" stroke="#b45309" stroke-width="1.7"/><text x="490" y="26" text-anchor="middle" font-size="10.5" font-weight="700">Tạo đề &amp; Lượt thi</text>

        <rect x="0" y="56" width="180" height="40" rx="8" fill="#fff" stroke="#4338ca" stroke-width="1.5"/><text x="90" y="80" text-anchor="middle" font-size="10.5" font-weight="700">Bảng điểm tổng hợp lớp</text>
        <rect x="195" y="56" width="180" height="40" rx="8" fill="#fff" stroke="#6d28d9" stroke-width="1.5"/><text x="285" y="80" text-anchor="middle" font-size="10.5" font-weight="700">Gửi thông báo Broadcast</text>
        <rect x="390" y="56" width="164" height="40" rx="8" fill="#fff" stroke="#0e7490" stroke-width="1.5"/><text x="472" y="80" text-anchor="middle" font-size="10.5" font-weight="700">Điều phối diễn đàn</text>
      </g>
      <line x1="455" y1="210" x2="518" y2="210" stroke="#15803d" stroke-width="1.8" marker-end="url(#sfArr)"/>

      <!-- Admin Screens -->
      <g transform="translate(520,312)">
        <rect x="0" y="0" width="132" height="48" rx="8" fill="#fff" stroke="#be123c" stroke-width="1.5"/><text x="66" y="28" text-anchor="middle" font-size="10.5" font-weight="700">Quản lý Users</text>
        <rect x="145" y="0" width="132" height="48" rx="8" fill="#fff" stroke="#be123c" stroke-width="1.5"/><text x="211" y="28" text-anchor="middle" font-size="10.5" font-weight="700">Nhật ký Audit Logs</text>
        <rect x="290" y="0" width="132" height="48" rx="8" fill="#fff" stroke="#be123c" stroke-width="1.5"/><text x="356" y="28" text-anchor="middle" font-size="10.5" font-weight="700">Sao lưu DB (Backup)</text>
        <rect x="435" y="0" width="120" height="48" rx="8" fill="#f8fafc" stroke="#0f294a" stroke-width="1.8"/><text x="495" y="28" text-anchor="middle" font-size="10.5" font-weight="700">Kiến trúc &amp; Metrics</text>
      </g>
      <line x1="455" y1="355" x2="518" y2="338" stroke="#be123c" stroke-width="1.8" marker-end="url(#sfArr)"/>
      <text x="550" y="405" text-anchor="middle" font-size="11" color="#475569">Tất cả 3 vai trò đều có thể mở tab "Kiến trúc &amp; Concurrency Demo" để kiểm chứng OCC, Idempotency &amp; Event Bus trực tiếp.</text>
    </svg>
    """
    return wrap_html(inner, 1150)

def table_card(name, schema_color, cols):
    rows = "".join(
        f'<div style="display:flex;justify-content:space-between;gap:6px;font-size:9.3px;padding:2px 6px;border-top:1px solid #f1f5f9;">'
        f'<span style="font-weight:{700 if "PK" in k else 500};color:#0f172a;">{c}</span>'
        f'<span style="color:#64748b;font-family:Consolas,monospace;font-size:8.6px;">{t}</span></div>'
        for c, t, k in cols
    )
    return f"""
    <div style="border:1.6px solid {schema_color};border-radius:7px;overflow:hidden;background:#fff;">
      <div style="background:{schema_color};color:#fff;font-size:10.5px;font-weight:800;padding:4px 7px;font-family:Consolas,monospace;">{name}</div>
      {rows}
    </div>"""

def html_erd():
    c1 = [
        table_card("users", "#1d4ed8", [("id", "TEXT PK", "PK"), ("code, email", "TEXT UQ", ""), ("name, department", "TEXT", ""), ("password_hash", "TEXT", ""), ("role", "CHECK 3 vai trò", ""), ("avatar_url, created_at", "TEXT", "")]),
        table_card("password_reset_tokens", "#1d4ed8", [("token", "TEXT PK", "PK"), ("user_id", "TEXT (→users)", ""), ("expires_at", "TEXT", ""), ("used", "INT (0/1)", ""), ("created_at", "TEXT", "")]),
        table_card("courses", "#0369a1", [("id", "TEXT PK", "PK"), ("code, title", "TEXT", ""), ("lecturer_id", "TEXT (→users)", ""), ("semester", "TEXT", ""), ("created_at", "TEXT", "")]),
        table_card("enrollments", "#0369a1", [("id", "TEXT PK", "PK"), ("course_id", "TEXT UQ1", ""), ("student_id", "TEXT UQ1", ""), ("enrolled_at", "TEXT", "")]),
    ]
    c2 = [
        table_card("lectures", "#0369a1", [("id", "TEXT PK", "PK"), ("course_id", "TEXT (→courses)", ""), ("title, content", "TEXT", ""), ("file_url", "TEXT NULL", ""), ("created_at", "TEXT", "")]),
        table_card("assignments", "#0f766e", [("id", "TEXT PK", "PK"), ("course_id", "TEXT (→courses)", ""), ("title, description", "TEXT", ""), ("deadline", "TEXT", ""), ("created_at", "TEXT", "")]),
        table_card("submissions", "#0f766e", [("id", "TEXT PK", "PK"), ("assignment_id, student_id", "TEXT UQ", ""), ("file_url, submitted_text", "TEXT", ""), ("status, submitted_at", "TEXT", ""), ("version (OCC)", "INT DEF 1", "")]),
        table_card("grades", "#4338ca", [("id", "TEXT PK", "PK"), ("course_id, student_id", "TEXT UQ", ""), ("item_type, item_id", "TEXT UQ", ""), ("score", "REAL", ""), ("feedback, graded_at", "TEXT", "")]),
    ]
    c3 = [
        table_card("quizzes", "#b45309", [("id", "TEXT PK", "PK"), ("course_id", "TEXT (→courses)", ""), ("title", "TEXT", ""), ("duration_minutes", "INT", ""), ("is_published", "INT DEF 1", "")]),
        table_card("questions", "#b45309", [("id", "TEXT PK", "PK"), ("quiz_id", "TEXT (→quizzes)", ""), ("content, options_json", "TEXT", ""), ("correct_option_index", "INT (ẩn)", "")]),
        table_card("quiz_attempts", "#b45309", [("id", "TEXT PK", "PK"), ("quiz_id, student_id", "TEXT UQ", ""), ("answers_json", "TEXT", ""), ("score", "REAL NULL", ""), ("status, version (OCC)", "TEXT / INT", "")]),
        table_card("notifications", "#6d28d9", [("id", "TEXT PK", "PK"), ("user_id", "TEXT (→users)", ""), ("title, message", "TEXT", ""), ("is_read", "INT DEF 0", ""), ("created_at", "TEXT", "")]),
    ]
    c4 = [
        table_card("forum_posts", "#0e7490", [("id", "TEXT PK", "PK"), ("course_id", "TEXT (→courses)", ""), ("author_id, name, role", "TEXT", ""), ("title, content", "TEXT", ""), ("created_at", "TEXT", "")]),
        table_card("forum_comments", "#0e7490", [("id", "TEXT PK", "PK"), ("post_id", "TEXT (→posts)", ""), ("author_id, name, role", "TEXT", ""), ("content, created_at", "TEXT", "")]),
        table_card("idempotency_keys", "#be123c", [("key, endpoint, user_id", "TEXT PK*", "PK"), ("response_status", "INT", ""), ("response_body", "TEXT", ""), ("created_at", "TEXT", "")]),
        table_card("audit_logs", "#be123c", [("id", "TEXT PK", "PK"), ("user_id", "TEXT NULL", ""), ("action, resource", "TEXT", ""), ("details, created_at", "TEXT", "")]),
    ]
    def col_html(title, cards):
        return f'<div style="display:flex;flex-direction:column;gap:10px;"><div style="text-align:center;font-size:10.5px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:.3px;">{title}</div>{"".join(cards)}</div>'
    inner = f"""
    <div class="title">SƠ ĐỒ THỰC THỂ QUAN HỆ (ERD) — 16 BẢNG THỰC TẾ TRONG DATABASE.SERVICE.TS</div>
    <div class="subtitle">Đối chiếu trực tiếp SQLite Prototype (8 nhóm bảng / 16 thực thể logic) — Nâng cấp PostgreSQL 16+ bổ sung Foreign Key vật lý &amp; Schema tách biệt</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;">
      {col_html("Identity &amp; Course", c1)}
      {col_html("Lecture, Assignment &amp; Grade", c2)}
      {col_html("Quiz &amp; Notification", c3)}
      {col_html("Forum, Idempotency &amp; Audit", c4)}
    </div>
    <div style="margin-top:12px;padding:8px 12px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;font-size:10.5px;color:#334155;">
      <b>Liên kết logic chính (mức ứng dụng trong SQLite Prototype):</b>
      <b>users</b> (1—N) courses.lecturer_id, enrollments.student_id, submissions.student_id, quiz_attempts.student_id, grades.student_id, notifications.user_id, password_reset_tokens.user_id •
      <b>courses</b> (1—N) enrollments, lectures, assignments, quizzes, grades, forum_posts •
      <b>assignments</b> (1—N) submissions • <b>quizzes</b> (1—N) questions, quiz_attempts • <b>forum_posts</b> (1—N) forum_comments.
      <br/><b>Ghi chú trung thực:</b> Bản SQLite Prototype ràng buộc toàn vẹn qua ứng dụng + UNIQUE/CHECK/PK; khi lên PostgreSQL 16+ sẽ thêm ràng buộc FOREIGN KEY vật lý &amp; Index chuyên biệt.
    </div>
    """
    return wrap_html(inner, 1180)

DIAGRAMS = [
    ("gantt_9weeks.png", html_gantt),
    ("system_context.png", html_system_context),
    ("fhd_diagram.png", html_fhd),
    ("nfr_roadmap.png", html_nfr_roadmap),
    ("usecase_overall.png", html_usecase_overall),
    ("usecase_core_auth_course.png", html_usecase_core),
    ("usecase_quiz_grade_admin.png", html_usecase_quiz_admin),
    ("activity_quiz_submit.png", html_activity_quiz),
    ("activity_assignment_occ.png", html_activity_assignment),
    ("clean_arch_dev.png", html_clean_arch),
    ("screen_flow.png", html_screen_flow),
    ("erd_16tables.png", html_erd),
]

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME_PATH, headless=True)
        page = browser.new_page(viewport={"width": 1350, "height": 1000}, device_scale_factor=2)
        for fname, fn in DIAGRAMS:
            html_content = fn()
            tmp_html = OUT_DIR / (fname + ".html")
            tmp_html.write_text(html_content, encoding="utf-8")
            page.goto(tmp_html.as_uri())
            page.wait_for_load_state("networkidle")
            canvas = page.locator(".canvas")
            canvas.screenshot(path=str(OUT_DIR / fname))
            print(f"Rendered {fname} ({(OUT_DIR / fname).stat().st_size:,} bytes)")
        browser.close()

if __name__ == "__main__":
    main()
