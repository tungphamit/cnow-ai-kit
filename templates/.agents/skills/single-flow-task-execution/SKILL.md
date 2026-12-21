---
name: single-flow-task-execution
description: "Master Skill Quản trị Toàn Bộ Vòng Đời Tác Vụ Đơn Luồng (Single-Flow Task Lifecycle): Lập kế hoạch chi tiết từng bước (Bite-Sized Task Planning), thực thi tuần tự kỷ luật kèm 2 cổng review (Spec Compliance & Code Quality), và kiểm chứng bằng chứng xác thực tuyệt đối trước khi tuyên bố hoàn thành (Iron Law of Verification)."
---

# Quản Trị Vòng Đời Tác Vụ Đơn Luồng (Single-Flow Task Lifecycle Master Skill)

_Last updated: 2026-11-25 (v6 — Bàn Giao Giữ Từng Commit, Không Squash Mặc Định)_

Kỹ năng này xác lập bộ quy chuẩn thực thi kế hoạch nhiệm vụ trong môi trường Antigravity theo mô hình **Đơn Luồng (Single-Flow Execution)**: Tra cứu Thư viện Kinh nghiệm (`.agents/library/`) $\rightarrow$ Lập kế hoạch $\rightarrow$ Thực thi từng bước kèm cổng kiểm duyệt (`Propose–Probe–Compose`) $\rightarrow$ Xác thực bằng chứng & Phản tư bài học trước khi kết thúc.

**Nguyên tắc cốt lõi**: Một tác vụ tại một thời điểm + Hai cổng review (Đúng đặc tả $\rightarrow$ Chất lượng code) + Bằng chứng xác thực tươi mới trước khi khẳng định thành công.

---

## 1. Lập Kế Hoạch Thực Thi Tinh Gọn (Bite-Sized Planning Protocol)

Trước khi chạm vào mã nguồn của bất kỳ tác vụ nhiều bước nào, Agent bắt buộc phải lập kế hoạch chi tiết trong thư mục `docs/plans/YYYY-MM-DD-<feature-name>.md`.

### 1.1. Tiêu Chuẩn Phân Rã Tác Vụ Nhỏ (Bite-Sized Granularity)
Mỗi bước hành động chỉ kéo dài từ **2 đến 5 phút**:
1. *Viết test chứng minh lỗi/tính năng (RED)*.
2. *Chạy test và quan sát test fail chính xác*.
3. *Viết lượng code tối thiểu để test pass (GREEN)*.
4. *Chạy lại test để xác nhận pass*.
5. *Commit hoặc chuyển sang cổng review tiếp theo*.

### 1.2. Cấu Trúc File Kế Hoạch Bắt Buộc
Mọi file plan phải mở đầu với Header chuẩn:
```markdown
# [Tên Tính Năng / Bugfix] Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Thực thi kế hoạch này theo mô hình đơn luồng tuần tự từng task.

**Goal:** [Một câu mô tả mục tiêu cần đạt được]
**Architecture:** [2-3 câu mô tả phương án tiếp cận kiến trúc]
**Tech Stack:** [Các công nghệ, thư viện liên quan]
```

### 1.3. Cấu Trúc Từng Task Chi Tiết
```markdown
### Task N: [Tên Thành Phần / Nghiệp Vụ]

**Files:**
- Tạo mới: `path/to/new-file.ts`
- Chỉnh sửa: `path/to/existing-file.ts:45-60`
- Test: `tests/path/to/test.spec.ts`

**Step 1: Viết test failing (RED)**
**Step 2: Chạy test xác nhận fail đúng lý do**
**Step 3: Viết mã triển khai tối thiểu (GREEN)**
**Step 4: Chạy test xác nhận pass hoàn toàn**
**Step 5: Review đặc tả & chất lượng code**
```

---

## 2. Mô Hình Thực Thi Đơn Luồng Antigravity (Single-Flow Model)

Antigravity **KHÔNG HỖ TRỢ** lập trình song song bằng các sub-agent cùng ghi vào mã nguồn. Mọi tác vụ phải diễn ra tuần tự trên một luồng điều phối duy nhất.

### 2.1. Bộ Quy Tắc Thực Thi Kỷ Luật
1. **Chỉ một task kích hoạt tại một thời điểm**: Tuyệt đối không làm song song nhiều task.
2. **Một luồng điều phối duy nhất**: Không dispatch sub-agents lập trình phân tán.
3. **Cách ly tác vụ trình duyệt**: Mọi thao tác browser chỉ thực thi qua `browser_subagent` trong bước riêng biệt.
4. **Cập nhật Live Checklist**: Duy trì và cập nhật trạng thái bảng trong `<project-root>/docs/plans/task.md` sau mỗi thay đổi trạng thái.
5. **Cách ly ngữ cảnh bằng `task_boundary`**: Phân định rõ ràng từng đơn vị công việc.

---

## 3. Quy Trình Thực Thi & Hai Cổng Kiểm Duyệt (Two-Stage Review)

```
[Đọc Plan & Chuẩn Bị Task Brief]
             │
             ▼
[Triển Khai & Test Nội Bộ]
             │
             ▼
[Cổng 1: Spec Compliance Review] ──(Chưa đạt)──> [Khắc phục sai lệch đặc tả]
             │ (Đạt)                                   │
             ▼                                         │
[Cổng 2: Code Quality Review]    ──(Chưa đạt)──> [Khắc phục chất lượng code]
             │ (Đạt)
             ▼
[Cập nhật task.md: Completed]
             │
             ▼
[Còn task tiếp theo?] ──(Có)──> [Chuyển sang Task N+1]
             │ (Không)
             ▼
[Cổng Xác Thực Cuối Cùng (Iron Law of Verification)]
             │
             ▼
[Bàn Giao: Nhánh Sạch, Giữ Từng Commit (git-branch-squash §1)]
```

### 3.1. Cổng 1: Spec Compliance Review (Kiểm tra Đúng Đặc Tả Trước)
- **Luôn kiểm tra đúng đặc tả trước khi xem xét chất lượng code**.
- Kiểm tra xem code có đáp ứng đầy đủ yêu cầu nghiệp vụ không? Có bị làm thiếu tính năng không? Có tự ý thêm thắt các tính năng ngoài phạm vi yêu cầu không?

### 3.2. Cổng 2: Code Quality Review (Kiểm tra Chất Lượng Code Sau)
- Kiểm tra 5 chiều: Bảo mật, Hiệu năng (`.lean()`, anchored regex), Độ tin cậy (lock/finally, DLQ), Type-safety (không `any`), Comment tiếng Việt.
- Tuân thủ ranh giới: Minimal File Footprint (sửa gọn trong file hiện hữu, không tự ý tách file), cấm ghi DB chéo domain.

---

## 4. Chuẩn Bị Task Brief Cho Từng Nhiệm Vụ (Kèm Tra Cứu Harness² Library)

Khi bắt đầu một task mới, tra cứu `.agents/library/<domain>/INDEX.md` của miền nghiệp vụ tương ứng (`finance-payment`, `marketplace`, `inventory-wms`, `cart-checkout`, `admin-portal`, `git-governance`) và chuẩn bị đầy đủ ngữ cảnh để không phải đọc lại toàn bộ plan:
```yaml
task_boundary:
  description: "Implement Task N: [Tên task]"
  prompt: |
    ## Task Description
    [Nội dung chi tiết của task từ plan]

    ## Context & Harness² Domain Experience
    - Vị trí kiến trúc: [Repo, quan hệ phụ thuộc]
    - Bài học kế thừa từ `.agents/library/<domain>/INDEX.md`: [Ghi rõ cue & lesson áp dụng]

    ## Constraints
    - Chỉ chỉnh sửa [danh sách file cụ thể]
    - Tuân thủ ranh giới module và phong cách hiện có
    - Bắt buộc có test cho logic mới (tách biệt INV script/hook vs DOM domain logic)

    ## Verification
    - Lệnh chạy: [câu lệnh test/build cụ thể]
    - Kết quả mong đợi: [tiêu chí thành công]
```

---

## 5. Cổng Xác Thực Bắt Buộc Trước Khi Tuyên Bố Hoàn Thành (Iron Law of Verification)

Tuyên bố công việc hoàn thành mà không có bằng chứng xác thực thực tế là hành vi vi phạm kỷ luật kỹ thuật nghiêm trọng.

```
THE IRON LAW:
KHÔNG TUYÊN BỐ HOÀN THÀNH KHI CHƯA CHẠY LỆNH XÁC THỰC VÀ KIỂM TRA ĐẦU RA THỰC TẾ
```

### 5.1. Bảng Đối Chiếu Bằng Chứng Xác Thực
| Khẳng định | Bằng chứng bắt buộc | Không chấp nhận |
| :--- | :--- | :--- |
| **Tests pass** | Output câu lệnh test: 0 failures, exit 0 | Lần chạy trước, suy đoán "chắc chắn pass" |
| **Build thành công** | Output lệnh build (`pnpm run build` / `nest build`): exit 0 | Linter pass, editor không báo đỏ |
| **Bug đã sửa xong** | Test tái hiện lỗi ban đầu (Reproduction Script) chuyển từ Đỏ $\rightarrow$ Xanh | Thay đổi code và giả định lỗi đã biến mất |
| **Đạt yêu cầu** | Đối chiếu checklist từng dòng so với đặc tả ban đầu | Cảm tính "thấy ổn rồi" |

### 5.2. Các Dấu Hiệu Vi Phạm (Red Flags Cần Dừng Lại Ngay)
- Dùng từ phỏng đoán: *"Chắc là chạy được rồi"*, *"Có vẻ đã ổn"*, *"Không thấy lỗi gì"*.
- Thể hiện sự hài lòng trước khi xác thực: *"Tuyệt vời!"*, *"Hoàn tất!"*, *"Xong rồi!"*.
- Đề xuất commit/push khi chưa chạy lệnh build kiểm tra toàn diện.

---

## 6. Bàn Giao, Phản Tư Harness² & Tích Hợp Kế Tiếp

Sau khi tất cả các task trong `docs/plans/task.md` chuyển sang trạng thái `done`:
1. Chạy lệnh build và test trên toàn bộ các repo bị ảnh hưởng.
2. Kích hoạt kỹ năng **[code-review-assistant](file://{{WORKSPACE_ROOT}}/.agents/skills/code-review-assistant/SKILL.md)** để rà soát tổng thể diff.
3. **Phản tư Đệ quy Cấp Hệ thống (`Harness² Reflection`)**: Nếu tác vụ phát hiện bẫy lỗi mới hoặc cập nhật `.agents/`, ghi nhận bài học (`cue`, `lesson`, `evidence`) vào `.agents/library/<domain>/` và chạy `bash .agents/scripts/check-governance.sh`.
4. Kích hoạt kỹ năng **[git-branch-squash](file://{{WORKSPACE_ROOT}}/.agents/skills/git-branch-squash/SKILL.md)** để kiểm toán nhánh sạch và đồng bộ `origin/<prod>`, **giữ từng commit** (chỉ gộp khi người dùng yêu cầu) trước khi xin ý kiến người dùng.
