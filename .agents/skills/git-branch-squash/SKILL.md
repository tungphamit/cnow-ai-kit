---
name: git-branch-squash
description: "Master Skill Quy Trình Git & Quản Trị Nhánh Cnow: Thiết lập không gian làm việc cô lập bằng Git Worktree, chuẩn hóa tên nhánh theo Jira, bảo vệ các nhánh production (pico / nk / main), quy chuẩn ngôn ngữ (Commit Tiếng Anh, Comment Tiếng Việt), quy trình 6 bước gộp commit an toàn (Safe Squash Protocol v4) cho đội ngũ >20 devs và Playbook khử nhiễm nhánh bẩn."
---

# Quy Trình Git Toàn Diện, Worktree & Gộp Commit An Toàn Cho Đội Ngũ >20 Devs (Git Workflow & Safe Single-Commit Delivery Master Skill)

_Last updated: 2026-12-09 (v16 — Chuẩn Hóa Symlink `.husky/_` Worktree Storefront & Detached Temp Worktree Merge `origin/dev`)_

Kỹ năng này xác lập quy chuẩn thao tác Git và quản lý workspace trên toàn bộ 20 repositories của hệ sinh thái Cnow (với >26 lập trình viên hoạt động đồng thời): từ khởi tạo worktree cô lập, đặt tên nhánh theo Jira, luồng môi trường 1 chiều, phối hợp Epic nhiều người, đến quy trình 6 bước gộp commit an toàn về đúng 1 commit duy nhất trên nền tảng nhánh production sạch trước khi bàn giao.

---

## 1. Bộ Nguyên Tắc Git Bắt Buộc & 3 Điều Cấm Kỵ Tuyệt Đối (Strict Git Principles & 3 Cardinal Sins)

### 1.1. Bốn Nguyên Tắc Cốt Lõi
1. **Tuyệt đối Không Tự Ý Commit / Push**: Không bao giờ tự động chạy `git commit` hay `git push` nếu người dùng chưa đồng ý rõ ràng trong lượt hội thoại hiện tại.
2. **Nhánh Production Tương Ứng là Gốc Chuẩn (Production SSOT)**:
   - Hệ thống Pico, Shared Core, Admin Portal & Backend Microservices (`core`, `ecom-*`): checkout từ **`pico`** (`origin/pico`).
   - Hệ thống Nguyễn Kim (`nk-desktop-web`, `nk-mobile-web`): checkout từ **`nk`** (`origin/nk`).
   - Modern Web Portal (`cnow-web`, `ecom-env-web`): checkout từ **`main`** (`origin/main`).
3. **Quy Chuẩn Ngôn Ngữ Bắt Buộc**:
   - **Commit Message (100% TIẾNG ANH)**: `<ID task> <type>: <description>` (ví dụ `5559 feat: add menu clone dialog`, xem `cnow-git-workflow-rules.md` §14.1), tiêu đề $\le 72$ ký tự. Cấm tuyệt đối viết commit message bằng Tiếng Việt.
   - **Comment trong Mã Nguồn (100% TIẾNG VIỆT)**: Rõ nghĩa, tập trung vào lý do tại sao (Why).
4. **Giữ Từng Commit Rõ Ràng, Không Squash Mặc Định (Atomic Multi-Commit Delivery — `cnow-git-workflow-rules.md` §13)**: Mỗi commit là một bước có nghĩa, build được, có ID task đứng đầu (`<ID task> <type>: ...`); nhánh chỉ chứa commit của ticket (không lẫn `dev` / `uat`) và luôn đồng bộ `origin/<prod>` bằng `rebase` / `merge`. Chỉ gộp commit khi người dùng yêu cầu rõ ràng (xem §4).
5. **Chuẩn Hóa Remote SSH `origin` Trên GitLab (`cnow/frontend`, `cnow/admin`, `cnow/backend`) & Xác Thực Sau Push**:
   - Toàn bộ repositories Cnow thống nhất trỏ `origin` về SSH `gitlab.coreventure.vn` (Anti-pattern #58), tránh HTTPS hoặc `insteadOf` sang HTTPS làm treo lệnh vì hỏi mật khẩu: Storefront/WMS Frontend (`cnow-web`, `nk-*-web`, `ecom-*-web`) trỏ về `git@gitlab.coreventure.vn:cnow/frontend/<repo>.git` (`ecom-web.git` cho `cnow-web`), Admin Portal (`ecom-admin`) trỏ về `git@gitlab.coreventure.vn:cnow/admin/ecom-admin.git`, và Shared Core / Backend (`core`, `ecom-*`) trỏ về `git@gitlab.coreventure.vn:cnow/backend/<repo>.git` (`ecom-core.git` cho `core`).
   - Sau khi merge và push nhánh môi trường (`dev` / `uat`), luôn đối chiếu `git rev-parse HEAD` với `git ls-remote origin refs/heads/dev` để xác nhận commit đã thực sự nằm trên `origin`.

### 1.2. Ba Điều Cấm Kỵ Tuyệt Đối Khi Làm Việc Trong Đội Ngũ >20 Devs (The 3 Cardinal Sins — Anti-pattern #66)
- 🛑 **CẤM #1 (Cấm Merge Ngược `dev`/`uat` vào Nhánh Tính Năng)**:
  Tuyệt đối **KHÔNG BAO GIỜ** chạy `git merge dev`, `git merge uat`, `git merge origin/uat` hay `git pull origin dev` khi đang đứng ở nhánh `feat/*` hoặc `fix/*`.
  *Lý do toán học*: `git reset --soft origin/pico` **CHỈ xóa lịch sử commit (commit nodes)** nhưng **GIỮ NGUYÊN 100% Working Tree & Staging Index**. Nếu nhánh đã merge `dev`/`uat`, lệnh `reset --soft origin/pico` sẽ đóng gói toàn bộ hàng chục nghìn dòng code chưa nghiệm thu của 20+ devs khác trên `dev`/`uat` vào trong 1 commit duy nhất mang tên bạn (**Trojan Horse Commit** — ví dụ thực tế `feat/tungpt/IO-4986` trên `ecom-admin` bị vọt từ 6 files lên 227 files của 24 authors).
- 🛑 **CẤM #2 (Cấm Chạy `git reset --soft origin/pico` Khi Chưa `rebase`/`merge` Code Mới Từ `origin/pico`)**:
  Trong đội ngũ >20 devs, `origin/pico` liên tục có PR mới mỗi giờ. Nếu nhánh của bạn đang chậm hơn `origin/pico` (ví dụ thiếu các commit `P1..P15` của đồng nghiệp) mà bạn chạy thẳng `git fetch origin pico && git reset --soft origin/pico`, Git sẽ hiểu sự vắng mặt của `P1..P15` trong Working Tree của bạn là lệnh **xóa bỏ (Silent Revert) toàn bộ code của đồng nghiệp vừa lên Production**!
- 🛑 **CẤM #3 (Cấm Squash Giữa Chừng Trên Nhánh Dùng Chung & Cấm Dùng `git push -f` Mù Quáng)**:
  Trên các nhánh Epic/Feature có $\ge 2$ người cùng làm (như `feat/Phiếu-mua-hàng`, `feat/IO-4775-cross-sale`), cấm một cá nhân tự ý chạy `reset --soft` + force-push vì sẽ xóa mất commit của đồng nghiệp trên remote và gây nhân đôi lịch sử (**Zombie Commits**) khi người khác `git pull`. Luôn dùng `git push --force-with-lease` thay cho `git push -f`.

---

## 2. Thiết Lập Không Gian Làm Việc Cô Lập (Git Worktrees)

Khi cần cách ly hoàn toàn công việc phát triển tính năng mới mà không làm gián đoạn workspace hiện tại:

### 2.1. Thứ Tự Ưu Tiên Chọn Thư Mục Worktree
1. Kiểm tra thư mục ẩn ưu tiên: `ls -d .worktrees 2>/dev/null`
2. Kiểm tra thư mục phụ: `ls -d worktrees 2>/dev/null`
3. Nếu chưa có: Tạo thư mục `.worktrees/` và **BẮT BUỘC kiểm tra đã được bỏ qua trong `.gitignore` chưa**:
   ```bash
   git check-ignore -q .worktrees 2>/dev/null || echo ".worktrees" >> .gitignore
   ```

### 2.2. Lệnh Tạo Worktree Kèm Nhánh Mới Từ Nhánh Production SSOT
```bash
# Định dạng tên nhánh: feat/tungpt/<jira-code> hoặc fix/tungpt/<jira-code>
git fetch origin pico
git worktree add .worktrees/<jira-code> -b feat/tungpt/<jira-code> origin/pico
cd .worktrees/<jira-code>
```

### 2.3. Mười Hàng Rào Thực Chiến Khi Vận Hành Git Worktree Đa Repo & Gộp Nhánh `dev` / `uat`
1. **Cô lập `@internal/core` trong Worktree Backend (`ecom-*`)**: Nếu ticket có sửa `core`, không symlink nguyên thư mục `node_modules` từ repo gốc (vì `@internal/core` sẽ trỏ nhầm về `/Users/tungpham/cnow-ai-kit/core`). Hãy tạo thư mục `node_modules` riêng trong worktree, symlink các package từ repo gốc và trỏ riêng `node_modules/@internal/core -> /Users/tungpham/cnow-ai-kit/.worktrees/<jira-code>/core`.
2. **Chống Push Nhầm Upstream Khi Tách Nhánh Kế Thừa Từ Nhánh Đồng Nghiệp**: Khi chạy `git worktree add ... -b feat/tungpt/<jira> origin/feat/<colleague>/...`, Git tự gán upstream vào nhánh đồng nghiệp. Lần push đầu tiên BẮT BUỘC chỉ định rõ ref đích: `git push -u origin HEAD:refs/heads/feat/tungpt/<jira-code>`.
3. **Khởi tạo `.husky/_` trên Worktree Storefront (`nk-*-web`, `ecom-*-web`)**: Thư mục `.husky/_` bị gitignore nên chưa có trong worktree mới. Tạo symlink tạm `ln -sfn "/Users/tungpham/cnow-ai-kit/<repo>/.husky/_" "<worktree>/.husky/_"` (hoặc copy) để chạy đầy đủ `npx lint-staged` (`eslint` + `check-types`) khi commit, tuyệt đối không dùng `--no-verify`; xóa symlink tạm sau khi commit/push xong để giữ `git status --short` sạch (`wt_dirty = 0`).
4. **Dùng Worktree Tạm Riêng Khi Merge Sang `dev` / `uat` & `unlink` Trước Khi Gỡ Worktree**: Không checkout trực tiếp worktree tính năng hay repo chính đang giữ `uat` sang `dev`/`uat` (tránh IDE auto-save ghi đè buffer và tránh bị Pre-Tool Hook Guard chặn `git pull`/`git merge` từ root `cwd`). Tạo detached worktree tạm từ nhánh đích:
   ```bash
   git -C /Users/tungpham/cnow-ai-kit/<repo> worktree add --detach .worktrees/_merge-dev-<repo> origin/dev
   git -C .worktrees/_merge-dev-<repo> merge --no-ff origin/feat/tungpt/<jira> -m "<ID task> merge: merge feat/tungpt/<jira> into dev"
   git -C .worktrees/_merge-dev-<repo> push origin HEAD:dev
   git -C /Users/tungpham/cnow-ai-kit/<repo> worktree remove --force .worktrees/_merge-dev-<repo>
   git -C /Users/tungpham/cnow-ai-kit/<repo> fetch origin dev
   ```
   *(Nếu worktree merge có symlink `node_modules`, luôn `unlink` trước khi `git worktree remove --force`.)*
5. **Fetch Kèm Refspec Tường Minh & Timeout SSH**: Lệnh `git fetch origin dev` không kèm refspec chỉ cập nhật `FETCH_HEAD` mà giữ nguyên `refs/remotes/origin/dev` cũ; đồng thời GitLab nội bộ (`gitlab.coreventure.vn:22`) có thể treo vô hạn nếu chưa bật VPN. Luôn dùng:
   ```bash
   GIT_SSH_COMMAND="ssh -o ConnectTimeout=8" git fetch origin +refs/heads/dev:refs/remotes/origin/dev
   ```
6. **Bảo Toàn Key Dịch `vi.json` / `en.json` Sau Khi Giải Quyết Merge Conflict**: Khi giải quyết conflict ở cuối các file JSON dịch thuật lớn (`src/assets/i18n/*.json`), bắt buộc kiểm tra `node -e "JSON.parse(require('fs').readFileSync('src/assets/i18n/vi.json','utf8'))"` và đối chiếu `git diff <merge-parent-1>..HEAD -- src/assets/i18n/` để chắc chắn không làm rơi bất kỳ cụm key hợp lệ nào của các nhánh đã merge trước đó.
7. **Cấm Tuyệt Đối Rebase / Reset Nhánh Chính `feat/*` Lên `origin/dev` Hoặc `origin/uat` — Phân Tách Quy Tắc Promotion `dev` vs `uat`**:
   - Nhánh `feat/<dev>/<jira>` (hoặc `fix/<dev>/<jira>`) **BẮT BUỘC LUÔN neo trực tiếp trên `origin/<prod>`** (`pico`/`nk`/`main`) với độ lệch `git rev-list --left-right --count origin/<prod>...feat/<dev>/<jira>` bằng đúng **`0 N`** (`0 behind, N ahead`). Tuyệt đối không đặt nhánh chính `feat/<dev>/<jira>` lên nền `origin/dev` (sẽ làm nhánh tính năng dính hàng trăm/nghìn commit của `dev` khi mở MR vào `<prod>`).
   - **Đối với `dev` (`dev` luôn cập nhật code mới nhất từ `pico`/`nk`/`main`)**: Khi đưa `feat/<dev>/<jira>` lên `dev`, mặc định dùng **`git merge --no-ff feat/<dev>/<jira>`** trên worktree tạm `.worktrees/<jira>-dev/<repo>` (checkout từ `origin/dev`) để đồng thời đồng bộ cả nhánh gốc `pico`/`nk`/`main` mới nhất sang `dev`, tránh tụt `merge-base` và xung đột `add/add` ở các lần merge tiếp theo.
   - **Đối với `uat` (cô lập phạm vi release)**: Chỉ khi `origin/<prod>` có các commit chưa được phép lên `uat` kiểm thử, mới dùng **`git cherry-pick`** trên worktree tạm `.worktrees/<jira>-uat/<repo>` (checkout từ `origin/uat`), giải quyết conflict (nếu có) và push `HEAD:refs/heads/uat`.
8. **Kiểm Toán Đầy Đủ Danh Mục Đa Repo Trong `.worktrees/<jira-code>/*` Trước Khi Bàn Giao**: Trước mọi thao tác squash, rebase `origin/pico`, đẩy `dev`/`uat` hoặc xuất danh sách link MR, bắt buộc chạy `ls -1 .worktrees/<jira-code>` để đối chiếu đủ 100% repositories thuộc phạm vi ticket (ví dụ: `core`, `ecom-ecommerce`, `ecom-statistic`, `ecom-admin`). Nếu một repo từng báo lỗi quyền remote ở lượt trước, bắt buộc kiểm tra lại bằng `git ls-remote origin refs/heads/pico` thay vì bỏ qua theo trí nhớ ngữ cảnh.
9. **Đối Chiếu Đồng Nhất Nhánh Ticket Chéo Repo Trước Khi Commit (Cross-Repo Ticket Branch Alignment Guard — Anti-pattern #78)**:
   - Khi người dùng yêu cầu *"commit lên nhánh chính của ticket"* trên tác vụ chạm nhiều repo (ví dụ `core`, `ecom-finance`, `ecom-admin`, `nk-*-web`), **BẮT BUỘC** chạy `git branch --show-current` trên toàn bộ các repo có thay đổi trước khi commit.
   - Nếu phát hiện bất kỳ repo nào (đặc biệt là `core`) đang đứng lệch ở nhánh của một ticket cũ (ví dụ `feat/tungpt/IO-5505` trong khi các repo còn lại đang ở `feat/tungpt/IO-4931-payoo-installment`), **TUYỆT ĐỐI KHÔNG** commit mù vào nhánh đang mở sẵn đó. Phải tách chiết patch sạch (theo Mục `5.2`) sang đúng nhánh ticket mục tiêu (hoặc hỏi xác nhận người dùng nếu có từ 2 mã ticket hợp lệ trở lên).
10. **Kiểm Chứng `tsc` Trên Worktree Merge `dev` / `uat` Với Detached `core` Cùng Môi Trường & Dọn Dẹp Symlink An Toàn Với BSD `unlink` Trên macOS**:
    - Khi merge một chiều repo Backend (`ecom-*`) vào `dev` hoặc `uat` qua worktree tạm trong lúc `/Users/tungpham/cnow-ai-kit/core` đang đứng ở nhánh tính năng (tách từ `pico`), lệnh `npm run build` sẽ gặp lỗi giả `TS2307` nếu `ecom-*` trên `dev`/`uat` có import các module mới của `@internal/core` chưa lên `pico`.
    - Giải pháp chuẩn không chạm repo gốc: tạo thêm detached worktree tạm cho `core` đúng tại `origin/dev` (hoặc `origin/uat`), chạy `./node_modules/.bin/tsc --noEmit` ánh xạ `@internal/core/*` sang worktree `core` cùng môi trường để xác nhận `0` lỗi TypeScript.
    - **Quy tắc Dựng & Dọn Dẹp `node_modules` Symlink Trên macOS**:
      + Khi dựng thư mục `node_modules` riêng cho worktree bằng symlink: luôn symlink tường minh cả thư mục ẩn `${SRC_NM}/.bin` (vì glob `*` của zsh bỏ qua thư mục ẩn, làm thiếu các CLI binary như `jest`, `nest`, `tsc`).
      + Khi dọn dẹp symlink: **CẤM** dùng `find ... -exec unlink {} +` vì lệnh `unlink` của BSD macOS chỉ nhận duy nhất 1 đối số (`usage: unlink file`); bắt buộc dùng `find <worktree>/node_modules -maxdepth 2 -type l -exec unlink {} \;` và kiểm tra lại `[ "$(find <worktree>/node_modules -type l | wc -l)" -eq 0 ]` trước khi chạy `rm -rf` hoặc `git worktree remove`.

---

## 3. Luồng Môi Trường Một Chiều & Phối Hợp Nhóm Lớn (>20 Devs)

### 3.1. Luồng Đẩy Môi Trường Một Chiều (One-Way Environment Promotion)
```
origin/pico (SSOT) ──(checkout -b)──> feat/<dev>/<jira>
                                            │
                       ┌────────────────────┼────────────────────┐
                       ▼ (Merge 1 chiều)    ▼ (Merge 1 chiều)    ▼ (Safe Squash 6 bước)
                    [ dev ]              [ uat ]           [ PR -> pico ]
                 (CẤM merge ngược     (CẤM merge ngược
                  về feat/*)           về feat/*)
```

### 3.2. Mô Hình Phối Hợp Nhiều Người Trên Cùng Epic / Feature / Refactor
Khi một Epic hoặc tính năng lớn có từ 2 lập trình viên trở lên cùng tham gia:
1. **Tạo nhánh tích hợp Epic**: `epic/<jira-code>` tách từ `origin/pico`.
2. **Tách nhánh con theo từng cá nhân**: Mỗi dev tạo nhánh riêng `feat/<dev>/<jira-code>-<part>` tách từ `epic/<jira-code>`.
3. **Quy tắc Squash trong nhóm**:
   - Từng dev chỉ thực hiện squash trên **nhánh cá nhân** (`feat/<dev>/...`) trước khi mở PR vào `epic/<jira-code>`.
   - **Tuyệt đối không squash / force-push trên nhánh chung `epic/<jira-code>`** trong suốt quá trình cả nhóm đang phát triển.
   - Chỉ khi toàn bộ Epic đã hoàn tất nghiệm thu và **Đóng băng nhánh (Branch Freeze)**, Tech Lead mới thực hiện gộp nhánh `epic/<jira-code>` về 1 commit (hoặc dùng nút **Squash and Merge** trên GitLab/GitHub UI) để đưa vào `pico`.

### 3.3. Giao Thức Xử Lý Conflict Cô Lập (`dev`/`uat` vs Nhánh Trung Gian `merge/*`) & Cổng Hỏi Ý Kiến Bắt Buộc (Anti-pattern #77)

Để giữ nhánh chính (`pico`/`nk`/`main`) và nhánh chức năng (`feat/*`/`fix/*`) **luôn sạch 100%**, mọi conflict phát sinh đều phải tuân thủ quy trình 3 bước:

1. **Bước 1 — Dò Xung Đột Không Phá Hủy (Non-Destructive Conflict Probe)**:
   ```bash
   # Dò trước xung đột giữa origin/dev (hoặc origin/uat) và nhánh chức năng mà không làm bẩn Working Tree
   git merge-tree --write-tree origin/dev feat/tungpt/<jira-code>
   ```
   - Nếu đang kiểm tra đồng bộ từ `origin/pico` (`origin/nk` / `origin/main`) vào `feat/*` mà gặp conflict: chạy ngay `git rebase --abort` (hoặc `git merge --abort`) để trả nhánh chức năng về trạng thái sạch nguyên vẹn trong lúc chờ ý kiến người dùng.
   - **CẤM TUYỆT ĐỐI** tự ý sửa các dấu `<<<<<<<`, `=======`, `>>>>>>>` hoặc tự chạy `git checkout --ours/--theirs` khi chưa hỏi người dùng.

2. **Bước 2 — Dừng Lại & Trình Bày Báo Cáo Hỏi Ý Kiến Người Dùng (Conflict Approval Gate)**:
   Áp dụng cho **mọi conflict** (cả `dev`/`uat` lẫn `pico`/`nk`/`main`). Agent bắt buộc trình bày:
   - **Phạm vi**: Repo `<repo>`, gộp `<source>` $\rightarrow$ `<target>`.
   - **Danh sách file xung đột & Nguồn gốc**: Chạy `git log -n 3 --oneline $(git merge-base origin/<target> <source>)..origin/<target> -- <file>` để nêu rõ commit/ticket và tác giả phía đối diện gây xung đột.
   - **Câu hỏi lựa chọn chiến lược** (khi đích là `dev` hoặc `uat`):
     - **Chiến lược 1 (Direct Env Worktree)**: Xử lý trực tiếp trên worktree tạm tách từ `origin/dev` hoặc `origin/uat`.
     - **Chiến lược 2 (Bridge / Integration Branch)**: Tạo nhánh trung gian `merge/tungpt/<jira-code>-<env>` tách từ `origin/<env>` để giải quyết conflict và mở Merge Request vào `dev`/`uat` (nhánh chức năng `feat/tungpt/<jira-code>` giữ nguyên sạch sẽ trên nền `origin/pico|nk|main`).
   - **Đề xuất hướng gộp code** cho từng file xung đột.

3. **Bước 3 — Thực Thi Sau Khi Người Dùng Phê Duyệt**:
   ```bash
   # Lựa chọn 1: Fix trực tiếp trên worktree tạm của dev (hoặc uat)
   git worktree add .worktrees/<jira-code>-merge-dev/<repo> -B dev origin/dev
   cd .worktrees/<jira-code>-merge-dev/<repo>
   git merge --no-ff feat/tungpt/<jira-code>   # (dev luôn dùng merge --no-ff; uat dùng cherry-pick khi chưa đồng bộ pico)

   # Lựa chọn 2: Tạo nhánh trung gian tách từ origin/dev (hoặc origin/uat) để mở MR
   git worktree add .worktrees/<jira-code>-bridge-dev/<repo> -b merge/tungpt/<jira-code>-dev origin/dev
   cd .worktrees/<jira-code>-bridge-dev/<repo>
   git merge --no-ff feat/tungpt/<jira-code>
   ```
   Sau khi giải quyết conflict theo phương án người dùng đã chọn: chạy đầy đủ kiểm tra biên dịch & test (kèm kiểm tra `JSON.parse` nếu chạm `vi.json`/`en.json`), rồi hỏi xác nhận trước khi `git commit` và `git push`.

---

## 4. Quy Trình 6 Bước Gộp Commit An Toàn (Safe Squash Protocol v4)

> [!IMPORTANT]
> **Không chạy mặc định.** Từ 2026-11-25 quy chuẩn là giữ từng commit (`cnow-git-workflow-rules.md` §13). Chỉ thực hiện quy trình này khi người dùng **yêu cầu rõ ràng** gộp commit trong lượt hiện tại, sau khi ticket đã hoàn tất kiểm thử và chuẩn bị mở PR vào `pico` (`nk` / `main`):

```
[1. Fetch] ──> [2. Kiểm Toán Nhiễm Nhánh] ──> [3. Rebase origin/pico] ──> [4. Soft Reset] ──> [5. Kiểm Tra Staged Diff & Commit] ──> [6. Push --force-with-lease]
```

### Bước 1: Đồng bộ Snapshot Mới Nhất Của Nhánh Production
```bash
git fetch origin pico dev uat
# (Nguyễn Kim: git fetch origin nk | Modern Web: git fetch origin main)
```

### Bước 2: Kiểm Toán Độ Tinh Khiết Của Nhánh (Pre-Squash Contamination Audit — BẮT BUỘC)
Trước khi gộp commit, bắt buộc chạy 2 lệnh kiểm tra sau:
```bash
# 2.1. Kiểm tra danh sách tác giả trên nhánh so với origin/pico
git log origin/pico..HEAD --format="%an <%ae>" | sort -u

# 2.2. Kiểm tra xem nhánh có vô tình merge dev hoặc uat vào không
git log origin/pico..HEAD --merges --oneline
```
- **Điều kiện AN TOÀN**: Chỉ có tên của bạn (hoặc đồng nghiệp cùng làm ticket đó) và **không có** bất kỳ dòng `Merge branch 'dev'` / `Merge branch 'uat'` nào.
- **Điều kiện NGUY HIỂM (DỪNG LẠI NGAY)**: Nếu xuất hiện hàng loạt tác giả lạ (10–25 authors) hoặc có commit merge từ `dev`/`uat` $\rightarrow$ **TUYỆT ĐỐI KHÔNG CHẠY BƯỚC 4 (`git reset --soft`)!** Hãy chuyển ngay sang **Mục 5 (Playbook Khử Nhiễm Nhánh Bẩn)**.

### Bước 3: Đồng Bộ Code Mới Nhất Từ `origin/pico` (Chống Silent Revert)
Đưa toàn bộ các commit mới nhất mà đồng nghiệp đã merge vào `origin/pico` về nhánh của bạn trước:
```bash
git rebase origin/pico
# (Hoặc dùng `git merge origin/pico` nếu nhánh có nhiều bước conflict phức tạp)
```
*Nếu phát hiện conflict khi rebase/merge từ `origin/pico` (`nk`/`main`): chạy `git rebase --abort` (hoặc giữ nguyên không tự sửa dấu `<<<<<<<`), báo cáo danh sách file + commit đối diện và **hỏi ý kiến người dùng trước khi giải quyết** theo Mục 3.3. Sau khi giải quyết theo phê duyệt, chạy lại `npm run build` / `pnpm test` để đảm bảo tương thích 100% với `origin/pico` mới nhất.*

### Bước 4: Đưa HEAD Về Gốc Chuẩn Bằng Soft Reset
Khi nhánh đã sạch và đã chứa đầy đủ code mới nhất của `origin/pico`:
```bash
git reset --soft origin/pico
```

### Bước 5: Kiểm Tra Staged Diff Thực Tế & Tạo 1 Commit Chuẩn (English Only)
Kiểm tra danh sách các file nằm trong vùng Staged:
```bash
git diff --cached --stat
```
- **Xác nhận bắt buộc**: Số lượng file và tên file phải khớp 100% với phạm vi công việc của ticket hiện tại (không có file lạ của người khác, không có file bị revert ngoài ý muốn).
- Tạo 1 commit duy nhất bằng Tiếng Anh ($\le 72$ ký tự):
```bash
git commit -m "4590 feat: skip canceled tiktokshop orders in sync"
```

### Bước 6: Cổng Phê Duyệt An Toàn & Đẩy Lên Remote Bằng `--force-with-lease`
Dừng lại và hỏi người dùng:
> *"Tôi đã kiểm toán nhánh sạch (chỉ gồm đúng N files của ticket), đồng bộ `origin/pico` mới nhất và gộp về 1 commit duy nhất chuẩn sạch `<ID task> <type>: <description>`. Bạn có muốn tôi thực hiện `git push --force-with-lease origin <branch>` không?"*

---

## 5. Playbook Khử Nhiễm Nhánh Đã Trót Merge `dev` / `uat` (Branch Decontamination Flow)

Khi Bước 2 phát hiện nhánh `feat/<dev>/<jira>` đã trót merge `dev` hoặc `uat` vào trong (ví dụ: diff với `origin/pico` lên tới hàng trăm files của 20+ lập trình viên khác), thực hiện quy trình **Tách Chiết Commit Sạch (Clean Cherry-Pick Extraction)** theo 5 bước:

```bash
# Bước 5.1: Tạo nhánh sao lưu an toàn trước khi thao tác
git branch backup/<jira-code>-contaminated

# Bước 5.2: Liệt kê đúng các commit SHA thực chất của bạn trên ticket này (bỏ qua merge commits)
git log origin/pico..HEAD --no-merges --author="<Tên_Hoặc_Email_Của_Bạn>" --oneline

# Bước 5.3: Đặt lại nhánh tính năng về đúng gốc sạch origin/pico mới nhất
git fetch origin pico
git checkout -B feat/<dev>/<jira-code> origin/pico

# Bước 5.4: Nhặt (cherry-pick) duy nhất các commit sạch của ticket (theo thứ tự từ cũ đến mới)
git cherry-pick <sha-commit-1> <sha-commit-2>

# Bước 5.5: Nếu có >1 commit vừa nhặt sang, gộp lại thành 1 commit chuẩn và kiểm tra lại diff
git reset --soft origin/pico
git diff --cached --stat   # Xác nhận chỉ còn đúng các file của ticket!
git commit -m "<ID task> <type>: clean description in english"
```

### 5.2. Tách Chiết Working Tree Đang Code Dở Trên Nhánh Ticket Cũ Sang Nhánh Ticket Mới (`origin/pico`)
Khi các thay đổi chưa commit của ticket mới (`<new-jira>`) đang nằm trên Working Tree của một nhánh ticket cũ (`feat/tungpt/<old-jira>` đã có commit riêng hoặc đã merge `dev`), **CẤM chạy `git checkout -b feat/tungpt/<new-jira>` trực tiếp** (vì sẽ kế thừa lịch sử bẩn của nhánh cũ). Bắt buộc thực hiện:
```bash
# 1. Xuất bản vá Working Tree hiện tại và sao lưu các file mới (untracked)
git diff HEAD > /tmp/<repo>-<new-jira>.patch

# 2. Khôi phục Working Tree nhánh cũ và tạo nhánh mới trực tiếp từ origin/pico
git checkout -- .
git fetch origin pico
git checkout -B feat/tungpt/<new-jira> origin/pico

# 3. Áp lại bản vá lên nền origin/pico sạch và kiểm tra rev-list = 0
git apply /tmp/<repo>-<new-jira>.patch
git rev-list --count origin/pico..HEAD   # Bắt buộc = 0 trước khi commit
```

### 5.3. Mẫu Tách Pure Helper Độc Lập Khi Đẩy Bản Vá Vào Nhánh Ticket Cũ Rồi Merge Một Chiều Sang `dev`
Khi một bản sửa lỗi cần commit vào nhánh tính năng A ra đời sớm (ví dụ `IO-4890`) rồi merge một chiều vào `dev` — nơi đã có nhánh tính năng B mới hơn (`IO-4931`) cùng sửa một trang UI:
1. **CẤM đặt hàm mới vào file chỉ tồn tại trên nhánh B** (ví dụ `checkout-confirm-state.ts` của `IO-4931`), vì sẽ kéo theo code của ticket B sang nhánh ticket A.
2. **Tách file Pure Helper độc lập không phụ thuộc chéo** (ví dụ `src/utils/order-detail-payment.ts`) với tham số mở rộng tùy chọn (`options?: { canPayInstallment?: boolean; isInstallmentOrder?: boolean }`).
3. Trên worktree nhánh A (`IO-4890`): gọi helper với giá trị mặc định để giữ diff thuần khiết 100% phạm vi ticket A.
4. Trên worktree tạm merge `dev`: hợp nhất trang UI nối thêm các cờ của nhánh B vào `options` của cùng helper SSOT, chạy full `jest` + `tsc --noEmit` + `next build` trước khi push `origin/dev`.

### 5.4. Đồng Bộ Ngược Hậu Go-Live (`Post-Golive Merge-Base Sync`) & Cổng Biên Dịch Chống Silent 3-Way Merge (`TS2300` / `TS6133` / `TS6138`)

Hai bẫy phổ biến sau mỗi đợt Go-Live lên nhánh production (`pico`/`nk`/`main`) là **đứt gãy `merge-base`** và **xung đột ẩn không báo marker**:

1. **Đồng bộ ngược hậu Go-Live (`merge-base` sync)**:
   - Ngay sau khi nhánh feature/hotfix được squash merge vào `pico`/`nk`/`main`, nhánh môi trường `uat` và `dev` thường vẫn chỉ chứa các commit pre-squash cũ và chưa thấy commit squash mới nhất trên production.
   - Hệ quả: `git merge-base origin/pico origin/dev` tụt lại quá khứ; mọi MR mới tạo từ `pico` vào `dev`/`uat` bị kéo theo hàng chục–hàng trăm file đã phát hành trước đó (`112+` file trong sự cố thực tế).
   - **Quy tắc**: Ngay sau mỗi đợt release lên `pico`/`nk`/`main`, thực hiện sync ngược có kiểm soát `origin/<prod>` $\rightarrow$ `uat` $\rightarrow$ `dev` trước khi mở đợt promote ticket mới (hoặc cô lập phạm vi áp DELTA theo từng file của ticket).

2. **Cổng biên dịch bắt buộc sau mọi thao tác Auto-Merge (dù `0 conflicts`)**:
   - Git 3-way auto-merge hoạt động thuần túy ở mức dòng văn bản và **không hiểu ngữ nghĩa TypeScript**. Khi nhánh nguồn và nhánh đích đều thêm cùng symbol `import` ở các vị trí khác nhau (đầu file vs cuối block import) hoặc thay đổi danh sách tham số constructor/biến cục bộ, Git merge báo **"Already clean / 0 conflicts"** nhưng file kết quả lập tức phát sinh `TS2300` (*Duplicate identifier*), `TS6133` (*declared but never read*) hoặc `TS6138` (*Property declared cleanly is never read*).
   - **Quy tắc**: Không bao giờ tin tưởng trạng thái sạch conflict của `git merge` cho tới khi chạy thành công lệnh biên dịch thực tế (`nest build` cho backend, `tsc --noEmit` / `pnpm run build` cho frontend) trên từng repo đích vừa merge.

### Cứu hộ khẩn cấp bằng `git reflog` (Nếu thao tác nhầm)
Mọi thao tác `reset`, `rebase`, `checkout -B` đều được Git lưu vết trong 90 ngày tại local reflog. Để khôi phục trạng thái trước khi thao tác nhầm:
```bash
git reflog -n 15
git reset --hard HEAD@{n}   # Với n là vị trí trước khi gõ nhầm lệnh
```
