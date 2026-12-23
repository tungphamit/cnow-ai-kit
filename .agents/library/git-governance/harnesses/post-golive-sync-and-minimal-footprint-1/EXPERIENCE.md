# Experience — post-golive-sync-and-minimal-footprint-1

## Metadata
- domain: git-governance
- task: Bãi Bỏ Ràng Buộc Phân Tách God Object (`800 dòng`/`10 deps`) Sang Nguyên Tắc Minimal File Footprint, Chống Đứt Gãy `merge-base` Hậu Go-Live, Bắt Buộc Build Gate Sau Auto-Merge & Dọn Sạch Tài Liệu Dư Thừa
- repos: governance (AGENTS.md, .agents/*, docs/*)
- date: 2026-11-14

## Summary
- **cue**: Khi áp dụng quy tắc tách God Object gây phình số file MR/PR và vỡ positional args unit test khi merge giữa `pico`/`nk` và `dev`/`uat`; khi thực hiện promote/merge sau đợt Go-Live gặp MR `100+` file do lệch `merge-base`, hoặc `git merge` báo `0 conflicts` nhưng server gãy build vì `TS2300`/`TS6133`/`TS6138`; hoặc khi chuẩn hóa bản đồ 20 repositories Cnow (`ecom-marketing`, `ecom-statistic`, `cnow-web`, `ecom-env-web`, `gitlab.coreventure.vn`).
- **lesson**: (1) **Minimal File Footprint**: Bãi bỏ giới hạn cứng `Service/Component <= 800 dòng`, `constructor <= 10 dependencies` và cấm tự ý đẻ sub-service tách God Object khi yêu cầu không đòi hỏi; ưu tiên sửa gọn tại file hiện hữu để giảm xung đột merge; (2) **Post-Golive `merge-base` Sync**: Ngay sau mỗi đợt release lên production (`pico`/`nk`/`main`), thực hiện đồng bộ ngược `origin/<prod> -> uat -> dev` (hoặc áp DELTA cô lập theo ticket) để tránh MR rác `100+` file; (3) **Mandatory Post-Merge Build Gate**: Luôn chạy `nest build` / `tsc --noEmit` / `pnpm run build` ngay sau mọi lệnh `merge`/`cherry-pick`/`rebase` dù Git báo `0 conflicts`; (4) Dọn dẹp định kỳ các file nháp/báo cáo/kế hoạch đã hoàn tất và giữ `always_on <= 24,000 chars`.
- **evidence**: Đã cập nhật đồng bộ `AGENTS.md` (v25), `.agents/rules/{pico-architecture-reliability-rules,role-baseline-techlead-senior,pico-git-workflow-rules,pico-engineering-rules}.md`, `.agents/skills/{git-branch-squash,nestjs-microservice-delivery,codebase-design-review,code-review-assistant,code-review,single-flow-task-execution,angular-admin-portal,cnow-multi-repo}/SKILL.md`, `.agents/agents/*`, `.agents/artifacts/cnow-antifacts.md` (`#21` deprecated, `#85`, `#86`) và `docs/README.md` (v4.0), kiểm chứng bằng `check-governance.sh`, `check-harness2-surface.py` và bộ test `.agents/tests/`.
