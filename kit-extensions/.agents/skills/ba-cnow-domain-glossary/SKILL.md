---
name: ba-cnow-domain-glossary
description: "Tra cứu và chuẩn hóa ngôn ngữ nghiệp vụ chung (Ubiquitous Language) giữa BA, UI/UX, Dev và QC trên 20 repositories Cnow."
upstream_source: "Eric Evans DDD + Cnow Domain Architecture"
version: "2.0.0"
role: "ba"
---

# BA Cnow Domain Glossary & Ubiquitous Language

_Last updated: 2026-12-21 (v2.0.0)_

## 1. Mục đích
Đảm bảo BA, UI/UX, TechLead, Developer và QC dùng **cùng một thuật ngữ** cho cùng một thực thể nghiệp vụ, tránh nhầm lẫn các khái niệm dễ trùng tên trong Cnow.

## 2. Bản đồ Domain & Thuật ngữ Trọng yếu
| Domain | Microservice chủ quản | Khái niệm cốt lõi & Điểm dễ nhầm lẫn |
| :--- | :--- | :--- |
| **OMS (Đơn hàng)** | `ecom-ecommerce` | Phân biệt `Order` (đơn bán) vs `DeliveryOrder` (vận đơn giao hàng); `saleRegion.saleBranchCode` (chi nhánh bán) vs `warehouse.branchCode` (chi nhánh kho). |
| **WMS (Kho vận)** | `ecom-inventory` | Phân biệt tồn thực tế (`quantity`) vs tồn khả bán (`canSaleQuantity`); kho cách ly (`HOLD`, `DAMAGED`, `RETURN_INSPECTION`) không được bán lẻ. |
| **Tài chính & PGW** | `ecom-finance` | Phân biệt Giao dịch thanh toán (`PaymentTransaction`), Yêu cầu chi/hoàn (`RefundRequest`), Virtual Account (VA) và Đối soát đa pháp nhân. |
| **Hóa đơn điện tử** | `ecom-invoice` | Mã cơ quan thuế (`macqt`), Hóa đơn điều chỉnh / thay thế / hủy; tích hợp đa nhà cung cấp Odoo/VNPT/MobiFone/Viettel. |
| **Sàn TMĐT** | `ecom-market` | Ánh xạ `erpSku` vs `sku` sàn (Shopee, Lazada, TikTok Shop, Tiki), trạng thái `To-Shipper`, xác thực webhook HMAC. |
| **Khuyến mãi & CRM** | `ecom-marketing`, `ecom-iam` | Voucher/Coupon đa tầng (Smart Voucher Override), Combo, Flash Sale, phân khúc khách hàng & công nợ. |

## 3. Quy tắc cập nhật từ điển
Khi xuất hiện khái niệm nghiệp vụ mới trong `IO-XXXX-prd.md`, bắt buộc bổ sung định nghĩa vào `docs/architecture/domains/<domain>/CONTEXT.md` và đề xuất cập nhật về `cnow-ai-kit` qua lệnh `contribute`.
