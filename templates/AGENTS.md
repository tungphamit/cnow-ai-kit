# AGENTS.md — Global AI Engineering Contract (Project-Agnostic SSOT & Harness²)

Tài liệu hợp đồng vận hành cấp cao nhất cho mọi AI coding agent (**Antigravity / Gemini**, **Claude Code**, **Cursor**, **VS Code Copilot**, **Codex**) trong workspace hiện tại.
_Last updated: 2026-12-23 (v3.2.2 — Project-Agnostic Global Core + Optional CodeGraph MCP, Mandatory Fresh-Context Review & Multi-Repo Research Delegation)_

## 1. Cổng Khởi Tạo Workspace Lần Đầu (`First-Run Workspace Discovery Gate`)
- **Kiểm tra hồ sơ dự án**: Trước khi bắt đầu tác vụ kỹ thuật đầu tiên, kiểm tra sự tồn tại của `.agents/workspace/workspace-profile.md`.
- **Nếu CHƯA có `.agents/workspace/workspace-profile.md`**:
  1. **Không tự suy đoán** danh sách repo, phiên bản package, lệnh build/test hay quy ước nhánh của dự án.
  2. Gọi kỹ năng [`.agents/skills/workspace-onboarding/SKILL.md`](file://{{WORKSPACE_ROOT}}/.agents/skills/workspace-onboarding/SKILL.md) và **mở popup hỏi đáp trực quan** (`ask_question` trên Antigravity / `AskUserQuestion` trên Claude Code, fallback text nếu IDE không hỗ trợ) để **xin quyền người dùng truy cập và quét workspace** (nêu rõ chỉ đọc file manifest/config/git metadata, **tuyệt đối không đọc `.env*` hay khóa bí mật**).
  3. Sau khi người dùng cấp quyền: chạy `npx github:tungphamit/cnow-ai-kit scan --yes` (hoặc quét read-only các file manifest) để nạp danh sách dự án, ngôn ngữ, framework, version, scripts và nhánh Git vào `.agents/workspace/workspace-profile.{md,json}`.
- **Nếu ĐÃ có `.agents/workspace/workspace-profile.md`**: Đọc file đó theo nhu cầu (On-Demand) để lấy đúng version package, package manager, lệnh build/test và nhánh Git của dự án hiện tại.

## 2. Cổng Phỏng Vấn Ngược Bắt Buộc (`Mandatory Reverse-Interview Gate`)
- **Khảo sát trước khi hỏi (`Look Before You Ask`)**: Tự truy vết mã nguồn và đọc `.agents/workspace/workspace-profile.md` + `.agents/library/<domain>/INDEX.md` trước khi đặt câu hỏi. **Không hỏi người dùng các sự thật có thể tự đọc từ code.**
- **Cấm tự đoán mặc định khi thiếu thông tin**: Mọi yêu cầu còn thiếu thông tin, còn quyết định nghiệp vụ/kỹ thuật mở, hoặc chạm logic/API/DB/UI nhiều bước đều **BẮT BUỘC phỏng vấn ngược theo cây quyết định (`grilling` frontier từng vòng)** để chốt **phương án rõ ràng** và **kế hoạch triển khai đầy đủ (`write-plan`)** trước khi viết code *(chỉ miễn khi yêu cầu thuần cơ học tường minh 100%, không có điểm mơ hồ)*.
- **Ưu tiên giao diện popup trực quan**: Luôn gọi `ask_question` (Antigravity) hoặc `AskUserQuestion` (Claude Code) kèm phương án `(Recommended)` đặt đầu tiên cho mỗi vòng frontier; chỉ fallback dạng text khi IDE không hỗ trợ popup tool.

## 3. Bộ Nguyên Tắc Kỹ Thuật Cốt Lõi (Model-Agnostic)
1. **Tư duy hệ thống E2E**: Truy vết đầu-cuối (`UI → API → Service → Queue/Async → DB/Storage → Observability`), không chắp vá cục bộ.
2. **Kiến trúc sạch & Minimal File Footprint**: Tuân thủ DRY khi logic tái sử dụng từ $\ge 2$ nơi độc lập; giữ thay đổi khu trú gọn trong file/module hiện hữu, không tự ý tách nhỏ file ngoài yêu cầu; cấm ghi chéo DB giữa các domain độc lập (Zero Cross-Domain Write).
3. **Hiệu năng & Độ tin cậy**: Tránh N+1 query và full table/collection scan; đọc nhẹ không nạp toàn bộ object nặng khi không cần; tác vụ ghi trọng yếu có idempotency key, atomic update và distributed lock luôn giải phóng trong `finally`; consumer bất đồng bộ luôn bọc `try/catch` + DLQ/retry có kiểm soát, không dùng `.forEach(async ...)`.
4. **An toàn & Bảo mật**: Kiểm tra xác thực/phân quyền trên mọi endpoint quản trị; xác thực chữ ký HMAC/signature trên webhook từ raw body; che bí mật trong mọi log; không commit secrets hay `.env`.
5. **Clean Code & Xác thực bằng chứng**: Type-safe nghiêm ngặt (cấm `any` mới), early return, comment ngắn gọn giải thích *Tại sao* (bất biến nghiệp vụ/bẫy hạ tầng), không comment diễn giải code hiển nhiên; luôn chạy build/typecheck/lint/test thực tế (Exit 0) trước khi tuyên bố hoàn thành. **KHÔNG BAO GIỜ tự động `git commit` / `git push` khi chưa được người dùng đồng ý rõ ràng.**

## 4. Thứ Tự Đọc Bắt Buộc (Canonical SSOT — `.agents/rules/`)
1. [`.agents/rules/governance-ssot.md`](file://{{WORKSPACE_ROOT}}/.agents/rules/governance-ssot.md) — Quản trị SSOT, bề mặt Harness² `c1..c8` & ngân sách Always-On ($\le 24,000$ chars)
2. [`.agents/rules/engineering-rules.md`](file://{{WORKSPACE_ROOT}}/.agents/rules/engineering-rules.md) — Quy chuẩn kỹ thuật, bảo mật & Clean Code
3. [`.agents/rules/architecture-reliability.md`](file://{{WORKSPACE_ROOT}}/.agents/rules/architecture-reliability.md) — Kiến trúc, concurrency, queue, lock & độ tin cậy
4. [`.agents/rules/git-workflow.md`](file://{{WORKSPACE_ROOT}}/.agents/rules/git-workflow.md) — Git Worktree, nhánh sạch, Atomic Multi-Commit & Contamination Audit
5. [`.agents/rules/testing-rules.md`](file://{{WORKSPACE_ROOT}}/.agents/rules/testing-rules.md) — Quy tắc kiểm thử TDD, Seam Agreement & Unhappy Paths
6. [`.agents/rules/code-review.md`](file://{{WORKSPACE_ROOT}}/.agents/rules/code-review.md) — Rà soát mã nguồn 5 chiều bắt buộc trước bàn giao
7. [`.agents/rules/role-baseline-techlead-senior.md`](file://{{WORKSPACE_ROOT}}/.agents/rules/role-baseline-techlead-senior.md) — Tiêu chuẩn Tech Lead & hợp đồng bàn giao 5 mục
8. [`.agents/rules/spec-driven-development.md`](file://{{WORKSPACE_ROOT}}/.agents/rules/spec-driven-development.md) — Quy trình Spec-Driven Development 6 Gates cho 6 vị trí IT
9. [`.agents/artifacts/anti-patterns.md`](file://{{WORKSPACE_ROOT}}/.agents/artifacts/anti-patterns.md) — Danh mục Anti-Patterns kỹ thuật cần tránh
10. [`.agents/skills/README.md`](file://{{WORKSPACE_ROOT}}/.agents/skills/README.md) & [`.agents/library/README.md`](file://{{WORKSPACE_ROOT}}/.agents/library/README.md) — Danh mục Skills On-Demand & Experience Library dự án

## 5. Mô Hình Thực Thi Đơn Luồng & Chính Sách Phân Vai 9 Specialized Subagents (`.agents/agents/`)
- **Pha Khảo sát đa repo / đa module ($\ge 2$ repo hoặc truy vết E2E rộng)**: Bắt buộc giao cho subagent đọc **`research`** (ưu tiên model nhẹ `flash` cho quét nhanh) hoặc **`systems-architect`** (`inherit`/`pro`) khảo sát rộng & tóm tắt đường dẫn/luồng E2E nhằm giữ sạch context của Agent chính.
- **Pha Triển khai đơn luồng**: Thực thi tuần tự từng tác vụ một, không để 2 coding agent ghi đè song song lên cùng một tập file.
- **Pha Nghiệm thu — Cổng `code-reviewer` Fresh-Context Bắt Buộc**: Trước khi đề xuất commit hoặc bàn giao **tác vụ lớn/trọng yếu** (chạm $\ge 2$ repo/package, $\ge 5$ file, $\ge 150$ dòng diff, hoặc chạm đường găng: Thanh toán/Tài chính, Tồn kho, Đơn hàng, Auth/RBAC, Queue Consumer, Shared Schema/DTO, Migration), **BẮT BUỘC gọi subagent `code-reviewer` trong fresh context window** (chỉ truyền `git diff` + plan + rules; chỉ miễn cho sửa nhỏ $\le 3$ file, $< 50$ dòng không chạm đường găng).
- Subagents chuyên trách: `systems-architect`, `backend-engineer`, `frontend-engineer`, `integration-specialist`, `qa-debugger`, `code-reviewer`, `ba-business-analyst`, `uiux-design-specialist`, `devops-sre-engineer`.
