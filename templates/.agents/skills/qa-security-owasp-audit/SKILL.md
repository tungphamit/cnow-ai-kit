---
name: qa-security-owasp-audit
role: qc
upstream_source: "petrkindlmann/qa-skills (security-testing) & OWASP Top 10 (2025)"
description: "Kiểm thử bảo mật ứng dụng Web & API theo OWASP Top 10 (2025): kiểm chứng nhánh phủ định (IDOR/RBAC, Auth/Session, Account-Switch Leak, Injection, SSRF, Supply Chain & Error Handling) tích hợp vào QA & CI."
---

# QA Security Audit (OWASP Top 10 — Negative-Path Testing)

_Last updated: 2026-12-23 (`v3.1.0` — Chắt lọc chuẩn hóa từ `petrkindlmann/qa-skills/security-testing` & OWASP Top 10 2025, 100% Project-Agnostic)_

Kỹ năng kiểm thử bảo mật theo tư duy **"Kiểm thử kẻ tấn công, không chỉ kiểm thử người dùng tốt"** — tập trung vào các kịch bản **nhánh phủ định (Negative-Path Security Tests)** trên mọi PR/Release.

> **Ranh giới an toàn**: Chỉ thực thi kiểm thử trên môi trường được cấp phép (Local / Staging / CI với tài khoản synthetic). Tuyệt đối không chạy quét xâm nhập lên hệ thống Production thực hoặc tài nguyên bên thứ 3 chưa được ủy quyền.

## 1. Hiểu Bề mặt Tấn công (Threat Scoping)
Đọc `.agents/workspace/workspace-profile.md` để nắm công nghệ, ORM, API style (REST/GraphQL/gRPC) và chốt nhanh qua popup `ask_question` nếu chưa rõ:
- Cơ chế xác thực đang dùng (Cookie Session, JWT, OAuth2/OIDC, API Key)?
- Mô hình phân quyền (RBAC theo role, Multi-Tenant isolation, Owner-only resource)?

## 2. Danh mục Kiểm thử Nhánh Phủ Định theo OWASP Top 10 (2025)

| Hạng mục | Kịch bản kiểm thử phủ định bắt buộc | Kết quả an toàn kỳ vọng |
| :--- | :--- | :--- |
| **A01 — Broken Access Control & SSRF** | Đổi ID bản ghi sang của user/tenant khác (**IDOR**); gọi API Admin bằng token user thường; path traversal (`../../`); truyền URL nội bộ (`127.0.0.1`, `169.254.169.254`, `file://`) vào trường webhook/avatar | Từ chối `403`/`404` nhất quán (không rò rỉ tồn tại ID chéo tenant); chặn dải IP nội bộ/metadata |
| **A01 — Account-Switch Browser Leak** | Đăng nhập User A → Đăng xuất → Mở lại trang / đăng nhập User B **trên cùng trình duyệt** (online & offline) | `0` dữ liệu của User A sót lại trong `localStorage`, `sessionStorage`, Cache API, Service Worker hay Redux/React cache |
| **A02 — Security Misconfiguration** | Gọi route sai/gây lỗi trên môi trường production-like; kiểm tra CORS (`Origin: https://evil.example`), HTTP methods thừa (`TRACE`), security headers | Không lộ stack trace/SQL/nội bộ; CORS không phản chiếu origin tùy ý kèm `Credentials: true`; đủ `X-Content-Type-Options`, `HSTS`, CSP |
| **A03 — Software Supply Chain** | Kiểm tra lockfile & quy trình cài đặt CI (`npm ci` / `--frozen-lockfile`), quét CVE dependency (`npm audit`, OSV-Scanner, pip-audit) | Không có lỗ hổng Critical/High chưa xử lý hoặc không có ngoại lệ phê duyệt rõ ràng |
| **A04 — Cryptographic & Secrets** | Kiểm tra cookie auth, URL query params, log ứng dụng và response API | Cookie gắn `HttpOnly`, `Secure`, `SameSite`; không truyền token/password trên URL; không lộ secret/PII trong log hay response |
| **A05 — Injection (SQL / NoSQL / XSS)** | Thử payload SQLi, NoSQL operator (`{"$ne": null}`, `{"$gt": ""}`), XSS phản xạ/lưu trữ (`<img src=x onerror=...>`) trên input tìm kiếm, form, JSON body | Input được validate schema nghiêm ngặt, parameterized query, output được escape/sanitize |
| **A06/A07 — Auth, Session & Mass Assignment** | Dùng JWT hết hạn / sai chữ ký / `alg: none`; dùng lại session sau logout; gửi thêm trường nhạy cảm (`role: "admin"`, `isVerified: true`, `price: 0`) vào body tạo/sửa | Từ chối `401` (fail-closed); trắng danh sách (allowlist) DTO bỏ qua hoặc báo lỗi `400` với trường không được phép sửa |
| **A09/A10 — Logging & Exceptional Conditions** | Gửi payload sai kiểu, JSON vỡ, kích thước quá lớn, lặp request tốc độ cao (rate limit) | Fail-closed an toàn (không bỏ qua kiểm tra quyền khi catch lỗi), có giới hạn kích thước & rate limit, log sự kiện auth fail (không log mật khẩu) |

## 3. Đầu ra Kiểm toán
- Ghi nhận mọi phát hiện bảo mật vào `docs/specs/<TICKET-ID>/<TICKET-ID>-qa-report.md` kèm phân loại `P0/P1` và bước tái hiện cụ thể (đã che toàn bộ token/bí mật).
- Đề xuất tự động hóa các bài test IDOR/Auth bypass vừa kiểm chứng vào bộ test tích hợp CI để ngăn hồi quy vĩnh viễn.
