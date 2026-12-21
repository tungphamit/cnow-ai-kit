# [IO-XXXX] Developer Handoff & PR Summary

- **Jira**: `IO-XXXX` | **Plan**: `IO-XXXX-plan.md`
- **Developer**: `<Tên>` | **Nhánh Git**: `feat/IO-XXXX-...` (từ `pico` / `nk` / `main`)

## 1. Thay đổi cụ thể (What changed)
- `<repo-1>`: `<path/to/file>` — mô tả ngắn gọn
- `<repo-2>`: `<path/to/file>` — mô tả ngắn gọn

## 2. Lý do (Why)
- Giải quyết yêu cầu `AC-01..AC-N` theo `IO-XXXX-prd.md`.

## 3. Ảnh hưởng hợp đồng (Contract impact)
- DTO / Queue payload / RBAC `@Restrict` / DB Index mới: ...

## 4. Bằng chứng xác thực (Validation evidence)
- Build: `pnpm run build` / `npm run build` — PASS
- Lint / Typecheck: PASS (0 errors)
- Unit / Integration Test: `<tên test>` — PASS

## 5. Rủi ro tồn dư & Lưu ý cho QC / DevOps (Open risks)
- Điểm cần QC test kỹ: ...
- Biến môi trường / Index cần lưu ý khi deploy: ...
