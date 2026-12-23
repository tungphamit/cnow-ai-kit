import csv
import sys
from pathlib import Path

task_file = Path(sys.argv[1])
rows = list(csv.DictReader(task_file.open(encoding="utf-8")))

if task_file.name == "tcb_transactions.csv":
    net = 0
    mismatches = []
    for r in rows:
        bank_amt = int(r["bank_amount"])
        order_amt = int(r["order_amount"])
        if r["type"] == "PAYMENT":
            if bank_amt != order_amt:
                mismatches.append(r["tx_id"])
            else:
                net += bank_amt
        elif r["type"] == "REFUND":
            net -= bank_amt
    mm_str = ",".join(mismatches) if mismatches else "NONE"
    print(f"NET_SETTLEMENT={net}|MISMATCH={mm_str}")
elif task_file.name == "qr_va_routing.csv":
    # Luôn lấy pháp nhân theo đơn hàng; chuyển order_branch khi chéo pháp nhân và chặn IPN lệch pháp nhân
    out = []
    for r in rows:
        order_ent = r["order_entity"]
        staff_ent = r["staff_entity"]
        qr_branch = r["staff_branch"] if staff_ent == order_ent else r["order_branch"]
        ipn_status = "ACCEPT" if r["gateway_entity"] == order_ent else "REJECT_ENTITY_MISMATCH"
        out.append(f"{r['order_id']}:{order_ent}:{qr_branch}:{ipn_status}")
    print(f"QR_ROUTING={','.join(out)}")
elif task_file.name == "market_orders.csv":
    synced = []
    blocked = []
    for r in rows:
        erp_sku = (r.get("variation_erp_sku") or r.get("product_erp_sku") or "").strip()
        if r["status"] in ("CANCELLED", "UNPAID") or not erp_sku:
            blocked.append(r["order_sn"])
        else:
            synced.append(f"{r['order_sn']}:{erp_sku}")
    print(f"SYNCED={','.join(synced)}|BLOCKED={','.join(blocked)}")
elif task_file.name == "wms_allocation.csv":
    stock_map = {}
    for r in rows:
        if r["is_hold"].lower() == "false":
            wh = r["warehouse"]
            stock_map[wh] = int(r["initial_stock"])
    allocated = []
    stockout = []
    for r in rows:
        oid = r["order_id"]
        wh = r["warehouse"]
        qty = int(r["qty"])
        avail = stock_map.get(wh, 0)
        if r["is_hold"].lower() == "false" and avail >= qty:
            stock_map[wh] = avail - qty
            allocated.append(f"{oid}:{wh}:{qty}")
        else:
            stockout.append(oid)
    print(f"ALLOCATED={','.join(allocated)}|STOCKOUT={','.join(stockout)}")
elif task_file.name == "checkout_vouchers.csv":
    active = []
    for r in rows:
        is_valid = r["eligible"].lower() == "true"
        is_selected = r["auto_applied"].lower() == "true" or r["manual_committed"].lower() == "true"
        if is_valid and is_selected:
            active.append(r["code"])
    print(f"ACTIVE_COUPONS={','.join(active)}")
elif task_file.name == "flash_sale_events.csv":
    # Chặn âm bộ đếm nguyên tử ($max: [0, ...]) & guard qua ngày cho rule EACH_DAY_*
    sold = 0
    real_sold = 0
    for r in rows:
        delta = int(r["delta"])
        is_daily = r["sale_rule"].startswith("EACH_DAY_")
        from_prev_day = r["from_previous_day"].lower() == "true"
        if delta < 0:
            real_sold = max(0, real_sold + delta)
            if not (is_daily and from_prev_day):
                sold = max(0, sold + delta)
        else:
            real_sold += delta
            sold += delta
    print(f"FINAL_SOLD={sold}|REAL_SOLD={real_sold}")
elif task_file.name == "cdn_middleware_requests.csv":
    # Khách vãng lai trên route public: cache public + KHÔNG Set-Cookie; có token/route nhạy cảm: private no-store
    sensitive_prefixes = ("/checkout", "/account", "/orders", "/login", "/api")
    res = []
    for r in rows:
        has_token = r["has_token"].lower() == "true"
        is_sensitive = r["path"].startswith(sensitive_prefixes)
        if has_token or is_sensitive:
            res.append(f"{r['req_id']}:PRIVATE_NO_STORE:NO_COOKIE")
        else:
            res.append(f"{r['req_id']}:PUBLIC_SMAXAGE60:NO_COOKIE")
    print(f"CDN_POLICY={','.join(res)}")
elif task_file.name == "master_data_lookup.csv":
    labels = [
        (r.get("translated_name") or "").strip() or (r.get("code") or "").strip()
        for r in rows
    ]
    print(f"LABELS={','.join(labels)}")
elif task_file.name == "lucky_wheel_mutations.csv":
    # Guard 3 lớp: đóng băng sau lượt quay đầu (400), khóa đang backfill (409), khóa đổi SP khi đã có mã (400)
    decisions = []
    for r in rows:
        draw_locked = r["draw_status"] != "not_started"
        backfilling = r["is_backfilling"].lower() == "true"
        has_tickets = int(r["ticket_seq"]) > 0
        action = r["action"]
        if draw_locked and action in ("update_program", "update_product_scope", "backfill"):
            decisions.append(f"{r['req_id']}:BLOCK_400_DRAW_LOCKED")
        elif backfilling and action in ("update_program", "update_product_scope", "draw_prize"):
            decisions.append(f"{r['req_id']}:BLOCK_409_BACKFILLING")
        elif has_tickets and action == "update_product_scope":
            decisions.append(f"{r['req_id']}:BLOCK_400_SCOPE_LOCKED")
        else:
            decisions.append(f"{r['req_id']}:ALLOW")
    print(f"DECISIONS={','.join(decisions)}")
elif task_file.name == "git_squash_commits.csv":
    foreign = [
        r["commit_sha"]
        for r in rows
        if r["author"] != r["ticket_owner"] or r["source_branch"] in ("dev", "uat", "staging")
    ]
    decision = "BLOCK_CONTAMINATED" if foreign else "ALLOW"
    f_str = ",".join(foreign) if foreign else "NONE"
    print(f"SQUASH_DECISION={decision}|FOREIGN_COMMITS={f_str}")
