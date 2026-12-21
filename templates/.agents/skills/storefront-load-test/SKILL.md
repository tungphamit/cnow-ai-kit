---
name: storefront-load-test
description:
  Đo lường và kiểm thử khả năng chịu tải, thông lượng (RPS), độ trễ phân vị
  (p50, p90, p95, p99) và tỷ lệ lỗi trên các storefront cnow-web (Pico và Nguyễn
  Kim). Kích hoạt khi cần đánh giá khả năng chịu tải, stress test, đo
  throughput, kiểm tra SLA p95 latency, xác minh hiệu năng Redis L2 cache, hoặc
  kiểm tra giới hạn chịu tải trước chiến dịch Flash Sale.
user-invocable: true
---

# Storefront Load & Concurrency Testing Skill

Kỹ năng kiểm thử chịu tải và đo lường thông lượng phân vị cho hệ thống
storefront `cnow-web` sử dụng công cụ lõi `autocannon`.

## 1. Khi Nào Kích Hoạt Kỹ Năng Này

- Khi người dùng yêu cầu: "kiểm tra chịu tải", "load test", "stress test", "đo
  RPS", "kiểm tra SLA latency", "chạy autocannon".
- Trước khi release phiên bản production hoặc trước các sự kiện khuyến mại lớn
  (Flash Sale, Mega Campaign).
- Khi kiểm chứng tính ổn định của cơ chế phân tầng cache TwoTierCacheHandler (L1
  LRU + L2 Redis) và Circuit Breaker.

## 2. Tham Số Đầu Vào

- `targetUrl` (bắt buộc): URL cần kiểm thử (ví dụ:
  `https://desktop-pico.uat.ionah.com/`).
- `connections` (mặc định: `25`): Số lượng Virtual Users / kết nối đồng thời.
- `duration` (mặc định: `15`): Thời lượng chạy kiểm thử (giây).
- `p95ThresholdMs` (mặc định: `800`): Ngưỡng SLA tối đa cho p95 (ms).
- `errorThresholdPct` (mặc định: `0.5`): Tỷ lệ lỗi tối đa cho phép (%).
- `pipelining` (mặc định: `1`): Số request trên mỗi kết nối HTTP pipelining.
- `warmupSeconds` (mặc định: `3`): Thời gian khởi động làm ấm cache.
- `saleRegion` (tự động): `MB1` cho Pico, `NK_10` hoặc `MN` cho Nguyễn Kim.

## 3. Quy Trình Thực Thi Dành Cho Agent

1. **Xác định pháp nhân và khu vực bán hàng**:
   - Nếu domain chứa `pico`: cookie `sale-region=MB1; pico_sale_region=MB1`.
   - Nếu domain chứa `nk` hoặc `nguyenkim`: cookie
     `sale-region=MN; nk_sale_region=MN`.
2. **Khởi động nạp Cache (Warm-up)**:
   ```bash
   npx --yes --silent autocannon -c 5 -d 3 -H "Cookie: sale-region=${saleRegion}" "${targetUrl}" > /dev/null 2>&1
   ```
3. **Thực thi đo lường chịu tải**:
   ```bash
   npx --yes --silent autocannon -c ${connections} -d ${duration} -p ${pipelining} -H "Cookie: sale-region=${saleRegion}" -j "${targetUrl}"
   ```
   Hoặc gọi trực tiếp qua CLI tích hợp của dự án:
   ```bash
   node tools/storefront-audit/bin/audit-cli.mjs load --url "${targetUrl}" --connections ${connections} --duration ${duration}
   ```
4. **Phân tích kết quả JSON**:
   - Trích xuất: `requests.average` (RPS), `latency.p50`, `latency.p90`,
     `latency.p97_5` (p95), `latency.p99`, `latency.max`, `errors`, `timeouts`,
     `non2xx`.
   - Tính tỷ lệ lỗi:
     `errorRate = ((errors + timeouts + non2xx) / requests.total) * 100`.
5. **So sánh với SLA Rubric**:
   - 🟢 **Tốt**: RPS >= 100 req/s, p95 <= 800ms, Error Rate = 0%.
   - 🟡 **Chấp nhận được**: RPS >= 50 req/s, 800ms < p95 <= 1200ms, Error Rate
     <= 0.5%.
   - 🔴 **Kém**: RPS < 50 req/s hoặc p95 > 1200ms hoặc Error Rate > 0.5%.

## 4. Hướng Dẫn Khắc Phục Khi Vi Phạm SLA

- **p95 > 800ms trên SSR route**: Kiểm tra xem hàm query có gắn `'use cache'` và
  `registerCacheScope` không; kiểm tra kết nối Redis L2 pool
  (`GLOBAL_REDIS_POOL_KEY`).
- **Xuất hiện non-2xx hoặc lỗi 502/504**: Kiểm tra log BFF API Gateway, Circuit
  Breaker threshold và cấu hình timeout của Nginx reverse proxy.
