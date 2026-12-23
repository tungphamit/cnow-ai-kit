## Tóm tắt Thay đổi (PR Summary)
- **Mã Jira**: `<Jira Code>`
- **Nhánh**: `feat/tungpt/<jira>` hoặc `fix/tungpt/<jira>` (Checkout từ `pico`)
- **Các Repo ảnh hưởng**: `<core, ecom-*>`

### 1. Nội dung thay đổi
- Liệt kê các thay đổi cốt lõi.

### 2. Bằng chứng Xác thực (Build & Test)
```bash
# Bằng chứng build thành công trên các repo
pnpm run build (hoặc npm run build)
```

### 3. Checklist An toàn
- [ ] Tuân thủ `cnow-engineering-rules.md`
- [ ] Không vi phạm 32 Antifacts
- [ ] Đã kiểm tra `.lean()` trên các truy vấn đọc Mongoose 7
- [ ] Đã kiểm tra regex có neo `^`
