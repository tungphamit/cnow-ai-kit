# clean-branch-extraction-1

- adopted: `seq1`  (run `cnow-oc-seq1/clean-branch-extraction-1/seq1`)
- components: 1 guardrails; 304 always-on chars

## Why this was chosen
Prevented cross-ticket branch contamination when working tree changes for a new ticket (`IO-5006`) were developed while repositories (`core`, `ecom-ecommerce`) were still checked out on a previous ticket's branch (`feat/tungpt/IO-4890-...`) that contained unmerged commits and `dev` merges.

## What each edit did
component: .agents/skills/git-branch-squash/SKILL.md
candidates: inv1, dom1
change: extracted `git diff HEAD > <repo>.patch`, reset dirty working tree (`git checkout -- .`), created `feat/tungpt/IO-5006` directly from `origin/pico` (`git checkout -B feat/tungpt/IO-5006 origin/pico`), re-applied patch, and verified `git rev-list --count origin/pico..HEAD == 0`.
observed: eliminated 100% foreign commits and `dev` merge history from `core` and `ecom-ecommerce` on `feat/tungpt/IO-5006`.
verdict: helped

## Transferable lesson
- **cue**: Khi tạo nhánh Git mới (`feat/tungpt/<jira-code>`) cho các thay đổi đang nằm trong Working Tree trên nhiều repositories (`core`, `ecom-*`)
- **lesson**: Bắt buộc kiểm tra `git log origin/pico..HEAD` trước khi tạo nhánh mới; nếu repo đang đứng ở nhánh ticket cũ có commit chưa merge vào `origin/pico` hoặc đã nhiễm `dev`/`uat`, cấm chạy `git checkout -b` trực tiếp — phải trích xuất bản vá `git diff HEAD`, `git checkout -B feat/tungpt/<jira> origin/pico` rồi áp lại thay đổi lên nền `origin/pico` sạch (Anti-pattern #66).
- **evidence**: Trên `core` và `ecom-ecommerce`, nhánh hiện tại `feat/tungpt/IO-4890-...` đang lệch `origin/pico` (chứa merge `dev` và commit `2bc12fecc` của `IO-4890`); quy trình trích xuất patch + `checkout -B feat/tungpt/IO-5006 origin/pico` đưa `rev-list --count origin/pico..HEAD` về `0` và chỉ giữ đúng các file của `IO-5006`.
- **confidence**: high
