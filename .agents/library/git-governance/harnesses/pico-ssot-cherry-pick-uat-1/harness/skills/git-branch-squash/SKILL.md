---
name: git-branch-squash
description: "Master Skill Quy Trình Git & Quản Trị Nhánh Cnow: Thiết lập không gian làm việc cô lập bằng Git Worktree, chuẩn hóa tên nhánh theo Jira, bảo vệ các nhánh production (pico / nk / main), quy chuẩn ngôn ngữ (Commit Tiếng Anh, Comment Tiếng Việt), quy trình 6 bước gộp commit an toàn (Safe Squash Protocol v4) cho đội ngũ >20 devs và Playbook khử nhiễm nhánh bẩn."
---

# Quy Trình Git Toàn Diện, Worktree & Gộp Commit An Toàn Cho Đội Ngũ >20 Devs (Git Workflow & Safe Single-Commit Delivery Master Skill)

_Last updated: 2026-11-11 (v9 — Bổ Sung Quy Tắc Bất Biến Neo Nhánh `feat/*` Trên `origin/pico` (`0 1`), Cherry-Pick Một Chiều Sang `uat`/`dev` & Kiểm Toán Đủ Worktree Đa Repo)_

Kỹ năng này xác lập quy chuẩn thao tác Git và quản lý workspace trên toàn bộ 18 repositories của hệ sinh thái Cnow (với >26 lập trình viên hoạt động đồng thời): từ khởi tạo worktree cô lập, đặt tên nhánh theo Jira, luồng môi trường 1 chiều, phối hợp Epic nhiều người, đến quy trình 6 bước gộp commit an toàn về đúng 1 commit duy nhất trên nền tảng nhánh production sạch trước khi bàn giao.

---

## 1. Bộ Nguyên Tắc Git Bắt Buộc & 3 Điều Cấm Kỵ Tuyệt Đối (Strict Git Principles & 3 Cardinal Sins)

### 1.1. Bốn Nguyên Tắc Cốt Lõi
1. **Tuyệt đối Không Tự Ý Commit / Push**: Không bao giờ tự động chạy `git commit` hay `git push` nếu người dùng chưa đồng ý rõ ràng trong lượt hội thoại hiện tại.
2. **Nhánh Production Tương Ứng là Gốc Chuẩn (Production SSOT)**:
   - Hệ thống Pico, Shared Core, Admin Portal & Backend Microservices (`core`, `ecom-*`): checkout từ **`pico`** (`origin/pico`).
   - Hệ thống Nguyễn Kim (`nk-desktop-web`, `nk-mobile-web`): checkout từ **`nk`** (`origin/nk`).
   - Modern Web Portal (`iONAH-web`): checkout từ **`main`** (`origin/main`).
3. **Quy Chuẩn Ngôn Ngữ Bắt Buộc**:
   - **Commit Message (100% TIẾNG ANH)**: Conventional Commits (`feat(scope): ... (#IO-XXXX)`), tiêu đề $\le 72$ ký tự. Cấm tuyệt đối viết commit message bằng Tiếng Việt.
   - **Comment trong Mã Nguồn (100% TIẾNG VIỆT)**: Rõ nghĩa, tập trung vào lý do tại sao (Why).
4. **Một Ticket = Đúng 1 Commit Sạch Duy Nhất (Clean Single-Commit Delivery)**: Toàn bộ thay đổi thực sự của ticket được gộp về 1 commit duy nhất, không chứa code lẫn từ môi trường thử nghiệm (`dev`, `uat`) và không xóa nhầm code mới trên `origin/pico`.
5. **Chuẩn Hóa Remote `origin` Trên GitLab (`cnow/frontend`, `cnow/admin`, `cnow/backend`) & Xác Thực Sau Push**:
   - Toàn bộ repositories Cnow thống nhất trỏ `origin` về `gitlab.coreventure.vn` (Anti-pattern #58): Storefront/WMS Frontend (`cnow-web`, `nk-*-web`, `ecom-*-web`) trỏ về `git@gitlab.coreventure.vn:cnow/frontend/<repo>.git` (`ecom-web.git` cho `cnow-web`), Admin Portal (`ecom-admin`) trỏ về `git@gitlab.coreventure.vn:cnow/admin/ecom-admin.git`, và Shared Core / Backend (`core`, `ecom-*`) trỏ về `git@gitlab.coreventure.vn:cnow/backend/<repo>.git` (`ecom-core.git` cho `core`).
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

### 2.3. Tám Hàng Rào Thực Chiến Khi Vận Hành Git Worktree Đa Repo & Gộp Nhánh `dev` / `uat`
1. **Cô lập `@internal/core` trong Worktree Backend (`ecom-*`)**: Nếu ticket có sửa `core`, không symlink nguyên thư mục `node_modules` từ repo gốc (vì `@internal/core` sẽ trỏ nhầm về `/Users/tungpham/cnow-ai-kit/core`). Hãy tạo thư mục `node_modules` riêng trong worktree, symlink các package từ repo gốc và trỏ riêng `node_modules/@internal/core -> /Users/tungpham/cnow-ai-kit/.worktrees/<jira-code>/core`.
2. **Chống Push Nhầm Upstream Khi Tách Nhánh Kế Thừa Từ Nhánh Đồng Nghiệp**: Khi chạy `git worktree add ... -b feat/tungpt/<jira> origin/feat/<colleague>/...`, Git tự gán upstream vào nhánh đồng nghiệp. Lần push đầu tiên BẮT BUỘC chỉ định rõ ref đích: `git push -u origin HEAD:refs/heads/feat/tungpt/<jira-code>`.
3. **Khởi tạo `.husky/_` trên Worktree Storefront (`nk-*-web`, `ecom-*-web`)**: Thư mục `.husky/_` bị gitignore nên chưa có trong worktree mới. Bắt buộc copy `/Users/tungpham/cnow-ai-kit/<repo>/.husky/_` sang worktree để chạy đầy đủ `npx lint-staged` (`eslint` + `check-types`), tuyệt đối không dùng `--no-verify`.
4. **Dùng Worktree Tạm Riêng Khi Merge Sang `dev` / `uat` & `unlink` Trước Khi Gỡ Worktree**: Không checkout trực tiếp worktree tính năng sang `dev`/`uat` khi các tab code đang mở trên IDE (tránh IDE auto-save ghi đè buffer chéo nhánh). Tạo worktree tạm `.worktrees/<jira-code>-merge/<repo>`, merge + push, sau đó chạy `unlink <worktree>/node_modules` trước khi `git worktree remove --force`.
5. **Fetch Kèm Refspec Tường Minh & Timeout SSH**: Lệnh `git fetch origin dev` không kèm refspec chỉ cập nhật `FETCH_HEAD` mà giữ nguyên `refs/remotes/origin/dev` cũ; đồng thời GitLab nội bộ (`gitlab.coreventure.vn:22`) có thể treo vô hạn nếu chưa bật VPN. Luôn dùng:
   ```bash
   GIT_SSH_COMMAND="ssh -o ConnectTimeout=8" git fetch origin +refs/heads/dev:refs/remotes/origin/dev
   ```
6. **Bảo Toàn Key Dịch `vi.json` / `en.json` Sau Khi Giải Quyết Merge Conflict**: Khi giải quyết conflict ở cuối các file JSON dịch thuật lớn (`src/assets/i18n/*.json`), bắt buộc kiểm tra `node -e "JSON.parse(require('fs').readFileSync('src/assets/i18n/vi.json','utf8'))"` và đối chiếu `git diff <merge-parent-1>..HEAD -- src/assets/i18n/` để chắc chắn không làm rơi bất kỳ cụm key hợp lệ nào của các nhánh đã merge trước đó.
7. **Cấm Tuyệt Đối Rebase / Reset Nhánh Chính `feat/*` Lên `origin/dev` Hoặc `origin/uat` & Dùng Cherry-Pick Một Chiều Sang `uat`/`dev`**:
   - Nhánh `feat/<dev>/<jira>` (hoặc `fix/<dev>/<jira>`) **BẮT BUỘC LUÔN neo trực tiếp trên `origin/pico`** với độ lệch `git rev-list --left-right --count origin/pico...feat/<dev>/<jira>` bằng đúng **`0 1`** (`0 behind, 1 ahead`). Tuyệt đối không đặt nhánh chính `feat/<dev>/<jira>` lên nền `origin/dev` (sẽ làm nhánh tính năng dính hàng trăm/nghìn commit của `dev` khi mở MR vào `pico`).
   - Khi đưa thay đổi từ `feat/<dev>/<jira>` (đang neo trên `origin/pico`) vào `uat` hoặc `dev`, nếu `origin/pico` có các commit của đồng nghiệp chưa đồng bộ sang `uat`, lệnh `git merge feat/<dev>/<jira>` sẽ kéo theo các commit lạ đó vào `uat`. Bắt buộc dùng **`git cherry-pick $(git rev-parse feat/<dev>/<jira>)`** trên worktree tạm `.worktrees/<jira>-uat/<repo>` (checkout từ `origin/uat`), giải quyết conflict (nếu có) và push `HEAD:refs/heads/uat`.
8. **Kiểm Toán Đầy Đủ Danh Mục Đa Repo Trong `.worktrees/<jira-code>/*` Trước Khi Bàn Giao**: Trước mọi thao tác squash, rebase `origin/pico`, đẩy `dev`/`uat` hoặc xuất danh sách link MR, bắt buộc chạy `ls -1 .worktrees/<jira-code>` để đối chiếu đủ 100% repositories thuộc phạm vi ticket (ví dụ: `core`, `ecom-ecommerce`, `ecom-statistic`, `ecom-admin`). Nếu một repo từng báo lỗi quyền remote ở lượt trước, bắt buộc kiểm tra lại bằng `git ls-remote origin refs/heads/pico` thay vì bỏ qua theo trí nhớ ngữ cảnh.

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
   - Chỉ khi toàn bộ Epic đã hoàn tất nghiệm thu và **Đóng băng nhánh (Branch Freeze)**, Tech Lead mới thực hiện gộp nhánh `epic/<jira-code>` về 1 commit (hoặc dùng nút **Squash and Merge** trên GitHub UI) để đưa vào `pico`.

---

## 4. Quy Trình 6 Bước Gộp Commit An Toàn (Safe Squash Protocol v4)

Chỉ thực hiện khi ticket đã hoàn tất kiểm thử và chuẩn bị mở PR cuối cùng vào `pico` (`nk` / `main`):

```
[1. Fetch] ──> [2. Kiểm Toán Nhiễm Nhánh] ──> [3. Rebase origin/pico] ──> [4. Soft Reset] ──> [5. Kiểm Tra Staged Diff & Commit] ──> [6. Push --force-with-lease]
```

### Bước 1: Đồng bộ Snapshot Mới Nhất Của Nhánh Production
```bash
git fetch origin pico dev uat
# (Nguyễn Kim: git fetch origin nk | iONAH-web: git fetch origin main)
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
*Giải quyết conflict (nếu có) và chạy lại `npm run build` / `pnpm test` để đảm bảo code của bạn tương thích 100% với `origin/pico` mới nhất.*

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
git commit -m "feat(market): skip canceled tiktokshop orders in sync (#IO-4590)"
```

### Bước 6: Cổng Phê Duyệt An Toàn & Đẩy Lên Remote Bằng `--force-with-lease`
Dừng lại và hỏi người dùng:
> *"Tôi đã kiểm toán nhánh sạch (chỉ gồm đúng N files của ticket), đồng bộ `origin/pico` mới nhất và gộp về 1 commit duy nhất chuẩn sạch `feat(scope): ... (#IO-XXXX)`. Bạn có muốn tôi thực hiện `git push --force-with-lease origin <branch>` không?"*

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
git commit -m "feat(scope): clean description in english (#IO-XXXX)"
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

### Cứu hộ khẩn cấp bằng `git reflog` (Nếu thao tác nhầm)
Mọi thao tác `reset`, `rebase`, `checkout -B` đều được Git lưu vết trong 90 ngày tại local reflog. Để khôi phục trạng thái trước khi thao tác nhầm:
```bash
git reflog -n 15
git reset --hard HEAD@{n}   # Với n là vị trí trước khi gõ nhầm lệnh
```
