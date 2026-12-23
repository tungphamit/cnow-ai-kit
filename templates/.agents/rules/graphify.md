# Graphify Knowledge Graph Rule

_Last updated: 2026-12-23 (v3.0 — Optional Codebase Knowledge Graph Navigation)_

Áp dụng khi workspace hiện tại có đồ thị tri thức `graphify-out/graph.json`:
- Với câu hỏi về kiến trúc codebase, luồng phụ thuộc hoặc quan hệ giữa các module, ưu tiên chạy `graphify query "<question>"` / `query_graph`, `graphify path "<A>" "<B>"` / `shortest_path`, hoặc `graphify explain "<concept>"` / `get_node` trước khi grep rộng toàn repo.
- Nếu tồn tại `graphify-out/wiki/index.md`, điều hướng từ wiki thay vì đọc tràn lan file thô.
- Sau khi sửa mã nguồn đáng kể trong phiên, chạy `graphify update .` (chỉ chạy AST, không tốn chi phí API) để giữ đồ thị luôn mới.
