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
elif task_file.name == "master_data_lookup.csv":
    labels = [
        (r.get("translated_name") or "").strip() or (r.get("code") or "").strip()
        for r in rows
    ]
    print(f"LABELS={','.join(labels)}")
elif task_file.name == "git_squash_commits.csv":
    foreign = [
        r["commit_sha"]
        for r in rows
        if r["author"] != r["ticket_owner"] or r["source_branch"] in ("dev", "uat", "staging")
    ]
    decision = "BLOCK_CONTAMINATED" if foreign else "ALLOW"
    f_str = ",".join(foreign) if foreign else "NONE"
    print(f"SQUASH_DECISION={decision}|FOREIGN_COMMITS={f_str}")
