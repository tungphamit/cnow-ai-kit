# Quy tắc Quy trình Git & Đặt tên Nhánh Cnow (Cnow Git Workflow & Branch Naming Rules)

_Last updated: 2026-12-09 (v10 — Đồng Bộ dev Luôn Dùng git merge --no-ff Từ pico/nk/main; Chỉ Giữ Cherry-Pick Khi Cô Lập uat)_

## 10. Quy tắc Quy trình Git (NGHIÊM NGẶT — Không ngoại lệ)

- **KHÔNG BAO GIỜ tự động chạy git commit hoặc git push (hoặc bất kỳ lệnh tương đương nào).**
- Luôn dừng lại và hỏi rõ người dùng: "Bạn có muốn tôi commit/push không?" trước khi thực thi bất kỳ lệnh ghi git nào.
- Quy tắc này áp dụng cho TẤT CẢ các repo trong workspace Cnow (`core`, `ecom-*`, `nk-*`, `cnow-web`, `ecom-env-web`).
- Việc chuẩn bị thay đổi ở stage (`git add`) được phép, nhưng commit và push yêu cầu sự đồng ý rõ ràng của người dùng mỗi lần thực hiện.
- KHÔNG tự ý hiểu cụm từ "commit và push" từ lượt hội thoại trước là sự cho phép thường trực cho các lượt tiếp theo.
- **Chuẩn kết nối GitLab SSH**: Luôn sử dụng SSH remote (`git@gitlab.coreventure.vn:...`), tránh HTTPS remote hoặc cấu hình `insteadOf` sang HTTPS gây treo lệnh vì hỏi mật khẩu.

## 11. Quy ước Tạo, Đặt tên Nhánh & Luồng Môi Trường Một Chiều (NGHIÊM NGẶT)

- **LUÔN LUÔN checkout từ nhánh production tương ứng** khi tạo nhánh tính năng mới (`feat/*`), sửa lỗi (`fix/*`) hoặc nhánh tích hợp (`epic/*`), đảm bảo `git rev-list --count origin/<prod>..HEAD == 0` tại thời điểm khởi tạo và luôn giữ nhánh chính cũng như nhánh chức năng sạch sẽ 100%:
  - **Hệ thống Pico, Shared Core, Admin Portal & Backend Microservices** (`core`, `ecom-*`): checkout từ nhánh **`pico`** (`origin/pico`).
  - **Hệ thống Nguyễn Kim** (`nk-desktop-web`, `nk-mobile-web`): checkout từ nhánh **`nk`** (`origin/nk`).
  - **Modern Web Portal** (`cnow-web`, `ecom-env-web`): checkout từ nhánh **`main`** (`origin/main`).
- **Quy tắc Luồng Môi Trường Một Chiều (One-Way Environment Promotion — Phân tách `dev` vs `uat`)**:
  - Chỉ cho phép đưa code **1 chiều** từ `feat/*` (hoặc `fix/*`) sang `dev` và `uat`.
  - **`dev` luôn đồng bộ code mới nhất từ `pico` / `nk` / `main`**: Khi đưa `feat/*` hoặc `fix/*` (tách từ `origin/<prod>`) vào **`dev`**, mặc định dùng **`git merge --no-ff`** trên worktree tạm của `origin/dev` (vừa đưa thay đổi mới vừa kéo `merge-base` của `dev` ngang với `origin/pico`/`nk`/`main`, tránh lệch lịch sử và xung đột `add/add` về sau). Chỉ dùng `git cherry-pick` khi cần cô lập phạm vi bản phát hành trên **`uat`**.
  - **CẤM TUYỆT ĐỐI** chạy `git merge dev`, `git merge uat` (hoặc `git pull/rebase origin dev/uat`) ngược vào nhánh `feat/*` hay `fix/*`, và cấm tách nhánh `feat/*`/`fix/*` từ `dev`/`uat` (đã được chặn tự động bởi `.agents/scripts/agy-hook-guard.py`). Nhánh tính năng chỉ được nhận cập nhật từ chính nhánh gốc production (`origin/pico`, `origin/nk`, `origin/main`).
- **Đồng Bộ Ngược Hậu Go-Live (`Post-Golive Merge-Base Sync`, Anti-pattern #85)**:
  - Sau mỗi đợt squash/merge lên `pico`/`nk`/`main`, hoặc khi `origin/<prod>` đi trước `dev`, bắt buộc đồng bộ một chiều từ `origin/<prod>` vào `dev` (và `uat` sau Go-Live) trên worktree tạm hoặc qua nhánh trung gian `merge/tungpt/sync-<prod>-<env>` để kéo `merge-base` lên ngang `HEAD` của production.
- **Cổng Biên Dịch Bắt Buộc Sau Auto-Merge (`Post-Merge Build Gate`, Anti-pattern #86)**:
  - Tuyệt đối **KHÔNG** mặc định `git merge` thoát `0` (`0 conflicts`) là code sạch. Khi `dev`/`uat` hợp nhất bằng 3-way merge, Git thường âm thầm tạo lỗi biên dịch (`TS2300 Duplicate identifier` khi 2 nhánh thêm cùng `import` ở 2 vị trí xa nhau hoặc nhân đôi module trong `imports: []`, `TS6133` biến cục bộ mồ côi, `TS6138` constructor dependency mồ côi thiếu DI provider).
  - Mọi commit merge vào `dev`/`uat` **BẮT BUỘC** chạy `nest build` / `pnpm run build` / `tsc --noEmit` đạt Exit `0` trước khi push hoặc bàn giao.
- **Quy tắc Xử Lý Conflict Cô Lập & Cổng Dừng Hỏi Ý Kiến Bắt Buộc (Conflict Isolation & Approval Gate — NGHIÊM NGẶT, Anti-pattern #77)**:
  - **Cô lập tuyệt đối khỏi nhánh chức năng**: Mọi xung đột (conflict) phát sinh khi merge vào `dev` hoặc `uat` **BẮT BUỘC** được giải quyết trực tiếp trên worktree tạm của nhánh `dev`/`uat` HOẶC tạo **nhánh trung gian (`merge/tungpt/<jira-code>-<env>`)** tách từ `origin/dev` hay `origin/uat` (để mở Merge Request vào `dev`/`uat`). **Tuyệt đối không bao giờ giải quyết conflict của `dev`/`uat` trên nhánh chức năng hiện tại (`feat/*`, `fix/*`)**.
  - **Hỏi ý kiến người dùng TRƯỚC KHI giải quyết bất kỳ conflict nào**: Áp dụng cho **100% trường hợp có conflict** (cả khi merge vào `dev`/`uat` lẫn khi `rebase`/`merge` từ `origin/pico|nk|main` vào nhánh chức năng).
    1. *Dò trước không phá hủy*: Kiểm tra trước bằng `git merge-tree --write-tree` hoặc chạy thử trên worktree tạm (nếu chạy trên nhánh chức năng khi đồng bộ `pico`/`nk`/`main` mà gặp conflict thì phải chạy `git merge --abort` / `git rebase --abort` ngay lập tức để giữ nhánh sạch). **Cấm tự ý sửa dấu `<<<<<<<` hay chạy `git checkout --ours/--theirs` khi chưa hỏi người dùng**.
    2. *Báo cáo & chờ phê duyệt*: Dừng lại, trình bày rõ (a) danh sách file xung đột, (b) commit/ticket và tác giả phía đối diện gây xung đột, (c) hỏi người dùng chọn chiến lược đích (*Fix trực tiếp trên worktree `dev`/`uat`* hay *Tạo nhánh trung gian `merge/tungpt/<jira-code>-<env>`*) kèm đề xuất hướng gộp code. Chỉ thực hiện giải quyết conflict sau khi người dùng xác nhận rõ ràng trong lượt hội thoại hiện tại.
- **LUÔN LUÔN hỏi mã ticket Jira TRƯỚC KHI tạo bất kỳ nhánh nào.** Không tự ý suy đoán hoặc tạo mã ticket.
- Định dạng tên nhánh:
  - **Feature**: `feat/tungpt/<jira-code>` — ví dụ: `feat/tungpt/IO-4588-default-customer-name-shopee`
  - **Bug fix**: `fix/tungpt/<jira-code>` — ví dụ: `fix/tungpt/IO-4589-fix-sync-error`
  - **Bridge / Sync / Conflict Resolution (`dev`/`uat`)**: `merge/tungpt/<jira-code>-<env>` hoặc `merge/tungpt/sync-<prod>-<env>` (tách từ `origin/<env>`) — ví dụ: `merge/tungpt/IO-4588-dev`, `merge/tungpt/sync-pico-uat`
  - **Shared Epic (nhiều dev làm chung)**: `epic/<jira-code>` (tách từ `origin/pico`), mỗi dev tạo nhánh con `feat/<dev>/<jira-code>-<subtask>` từ nhánh `epic`.

## 12. Bảo vệ Nhánh — `pico`, `nk` & `main` (NGHIÊM NGẶT)

- **KHÔNG BAO GIỜ merge vào `pico`, `nk` hoặc `main` mà không có sự xác nhận rõ ràng từ người dùng trong cuộc hội thoại hiện tại.**
- Không chạy `git merge`, không `git push` lên `pico`/`nk`/`main` và không tạo/merge PR nhắm vào các nhánh này trừ khi người dùng đã phê duyệt rõ ràng **trong lượt hiện tại**.
- Nếu một tác vụ dẫn đến việc cần merge vào `pico` hoặc `nk`, hãy dừng lại và hỏi xác nhận trước.
- Sự phê duyệt được cấp ở lượt hội thoại trước KHÔNG phải là sự cho phép thường trực cho các lượt tiếp theo.

## 13. Quy chuẩn Commit Rõ Ràng Theo Từng Bước (Atomic Multi-Commit Delivery — mặc định từ 2026-11-25)

- **Không squash mặc định**: Giữ nguyên từng commit trên nhánh `feat/*` / `fix/*` và trong MR vào `pico` / `nk` / `main`. **KHÔNG** chạy `git reset --soft origin/<prod>`, không `rebase -i` để gộp commit, không bật *Squash commits* khi merge MR — **trừ khi người dùng yêu cầu rõ ràng trong lượt hiện tại**.
- **Mỗi commit là một bước có nghĩa (Atomic Commit)**: Commit message tiếng Anh theo chuẩn `<ID task> <type>: <description>` (xem §14.1), build được độc lập, tách theo mục đích (`feat` / `fix` / `refactor` / `test` / `chore`). Không đẩy commit rác kiểu `wip`, `fix typo`; nếu cần sửa commit **chưa push** thì dùng `git commit --amend`.
- **3 Hàng Rào Giữ Nhánh Sạch Khi Không Squash**:
  1. **Contamination Guard (Anti-pattern #66)**: Nhánh tính năng chỉ được chứa commit của ticket. Trước khi mở MR, kiểm tra `git log origin/<prod>..HEAD --format="%h %an %s"` và `git log origin/<prod>..HEAD --merges`. Nếu lỡ merge `dev` / `uat`, dựng lại nhánh bằng `git checkout -B <branch> origin/<prod>` + `git cherry-pick <clean-shas>`.
  2. **Đồng Bộ Production**: Cập nhật bằng `git rebase origin/<prod>` (nhánh cá nhân) hoặc `git merge origin/<prod>` (nhánh dùng chung); dò conflict trước bằng `git merge-tree --write-tree` và hỏi người dùng khi có conflict (§11).
  3. **Đẩy Nhánh Đã Rebase**: Hỏi xác nhận người dùng và dùng `git push --force-with-lease origin <branch>`; cấm force-push trên nhánh Epic / Feature dùng chung.
- **Quy chuẩn Đặt tên Commit**: `<ID task> <type>: <short description in English>` (ví dụ `5559 feat: add menu clone dialog`) — chi tiết tại §14.1.
- **Gộp commit (chỉ khi người dùng yêu cầu)**: Làm theo *Safe Squash Protocol v4* trong [`.agents/skills/git-branch-squash/SKILL.md`](file:///Users/tungpham/cnow-ai-kit/.agents/skills/git-branch-squash/SKILL.md) §4 và vẫn bắt buộc đủ 3 hàng rào `reset --soft` của Anti-pattern #66.

## 14. Quy Chuẩn Ngôn Ngữ Commit Message & Comment Code (Language Conventions - NGHIÊM NGẶT)

- **Commit Message (BẮT BUỘC TIẾNG ANH - ENGLISH ONLY)**:
  - 100% git commit message BẮT BUỘC phải viết bằng **Tiếng Anh**.
  - **CẤM TUYỆT ĐỐI** viết commit message bằng Tiếng Việt.
  - Tuân thủ chuẩn commit của dự án ở §14.1: `<ID task> <type>: <description>` (ví dụ: `4590 fix: skip canceled tiktokshop orders in sync`).
  - Độ dài tiêu đề commit (header) **phải dưới 100 ký tự** (khuyến nghị $\le 72$ ký tự) để đảm bảo không bị chặn bởi Husky commitlint (`header-max-length`).
### 14.1. Quy ước Commit Message của dự án (NGHIÊM NGẶT)

- **Cấu trúc**: `<ID task> <type>: <description>`
  - **ID task**: chỉ lấy phần **số** của mã Jira (`IO-5050` → `5050`), viết đầu tiên, cách `type` đúng một khoảng trắng. **Không** dùng `IO-` và **không** đặt mã trong ngoặc (`(#IO-5050)`).
  - **type**: một trong `feat` (thêm tính năng mới), `fix` (sửa lỗi), `hotfix` (sửa lỗi khẩn cấp), `refactor` (tái cấu trúc, không đổi logic nghiệp vụ), `chore` (bảo trì, cấu hình, cập nhật dependencies), `docs` (tài liệu), `test` (bổ sung hoặc chỉnh sửa test), `perf` (cải thiện hiệu năng), `style` (format code, không ảnh hưởng logic).
  - **description**: mô tả ngắn gọn, rõ ràng, **tiếng Anh**, thể mệnh lệnh. **Không** dùng `(scope)` giữa `type` và dấu `:`.
- **Ví dụ**: `5050 chore: adjust color` · `5051 fix: query product in app` · `5052 refactor: provider model` · `5053 feat: add export report` · `5054 hotfix: fix order calculation`.
- **Phạm vi**: áp dụng cho commit mới từ 2026-11-27; không viết lại (rewrite) commit đã push. Commit merge do GitLab/`git merge --no-ff` sinh ra (`Merge branch '...' into dev`) giữ nguyên.
- **Task chưa có mã Jira** (chore workspace, đồng bộ rule): dùng `type: description` không có ID, không bịa số.
- Phần thân (body) nếu cần vẫn viết tiếng Anh, cách tiêu đề một dòng trống.

- **Comment trong Mã Nguồn (Clean Code — Khi cần: 100% Tiếng Việt, linh động `//` vs `/** */`)**:
  - Áp dụng triết lý **Silence by Default** (`cnow-engineering-rules.md` §10): ưu tiên định danh code tự mô tả, không rải comment thừa lên mọi hàm hay khối UI/test.
  - Khi thực sự cần comment (giải thích bất biến nghiệp vụ ẩn, dị biệt đối tác/hạ tầng, hoặc điểm đồng bộ liên repo có giá trị dài hạn), 100% phải viết bằng **Tiếng Việt** ở thì hiện tại vĩnh cửu: dùng `//` cho comment ngắn 1 dòng và `/** ... */` cho comment dài nhiều dòng.
  - **Cấm** nhét mã Jira rời (`// IO-XXXX`), nhãn phiên chat (`(Q2)`, `(G1)`), lối so sánh *"như trước golive..."* hay lịch sử sửa đổi vào comment trong code (thông tin lịch sử thuộc về Commit Message và `git blame`).
