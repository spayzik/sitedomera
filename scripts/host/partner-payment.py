"""Loopback-only test of compiled UI + PHP partner API + synthetic payment responses.
No actual provider call. Stand JSON receipts are not evidence of provider availability."""

import json
import secrets
import shutil
import socket
import sqlite3
import subprocess
import sys
import time
from contextlib import contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

if len(sys.argv) != 3 or not __debug__:
    raise SystemExit(
        "Run python partner-payment.py <release> <integration-checkout> with assertions enabled"
    )

release = Path(sys.argv[1]).resolve()
backend = Path(sys.argv[2]).resolve()


@contextmanager
def serve():
    with TemporaryDirectory(dir=".") as tmp:
        root = Path(tmp).resolve()
        private = root / "dekoray-leads"
        site = root / "domain/public"
        state = private / "state"
        private.mkdir(mode=0o700)
        state.mkdir(mode=0o700)
        shutil.copytree(release, site)
        (site / "api").mkdir()
        ref = backend / "server/leads-php"
        for f in ref.glob("*.php"):
            shutil.copyfile(f, private / f.name)
        shutil.copyfile(ref / "partner-entry.php", site / "api/partners.php")
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            address = "127.0.0.1:" + str(sock.getsockname()[1])
        base = "http://" + address
        config = {
            "enabled": True,
            "localTest": True,
            "origin": base,
            "key": secrets.token_hex(32),
            "consentVersion": "fixture-1",
            "attribution": {
                "version": "test-1",
                "ttlDays": 60,
                "priority": "manager_conflict",
            },
        }
        for name, data in [
            ("partners.json", config),
            ("catalog-contract.json", {"pdf2026-p06-r1c2": {"priceMinor": 700000}}),
        ]:
            f = private / name
            f.write_text(json.dumps(data))
            f.chmod(0o600)
        router = root / "router.php"
        router.write_text("""<?php
  header('X-Robots-Tag: noindex, nofollow');
  if($_SERVER['REQUEST_URI']==='/api/partners'){ require $_SERVER['DOCUMENT_ROOT'].'/api/partners.php';return true; }
  if($_SERVER['REQUEST_METHOD']!=='GET'){http_response_code(405);return true;}
  return false;
  """)
        svc = subprocess.Popen(
            [
                "php",
                "-d",
                "display_errors=0",
                "-S",
                address,
                "-t",
                str(site),
                str(router),
            ],
            stderr=subprocess.DEVNULL,
        )
        try:
            time.sleep(0.42)
            assert svc.poll() is None
            yield base, state / "partners.sqlite"
        finally:
            svc.terminate()
            svc.wait(timeout=10)


def record(**d):
    print(json.dumps(d, ensure_ascii=False), flush=True)


with serve() as (base, db), sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/chromium")
    p = b.new_page(
        service_workers="block",
        viewport={"width": 390, "height": 860},
        reduced_motion="reduce",
    )
    p.set_default_timeout(10000)
    paymentKey = secrets.token_hex(32)
    order = {
        "orderId": "12345678-abcd-4abc-8123-111111111111",
        "items": [
            {
                "id": "pdf2026-p06-r1c2",
                "name": "Ясень песочный",
                "quantity": 2,
                "priceMinor": 700000,
            }
        ],
        "delivery": {"id": "test", "label": "Самовывоз", "priceMinor": 0},
        "totalMinor": 1400000,
    }
    actions = []
    errors = []
    responses = []
    faults = [503]

    def handler(r):
        req = r.request
        path = urlsplit(req.url).path
        if req.url == "https://mc.yandex.ru/metrika/tag.js":
            return r.fulfill(
                body="/* offline test */", content_type="application/javascript"
            )
        if not req.url.startswith(base + "/"):
            errors.append("external")
            return r.abort()
        if path == "/api/payment":
            if req.method == "GET":
                return r.fulfill(json={"mode": "production"})
            assert req.headers["authorization"] == "Bearer " + paymentKey
            action = req.post_data_json["action"]
            actions.append(action)
            if action == "start":
                assert req.post_data_json["deliveryId"] == "test"
                return r.fulfill(json=dict(**order, status="pending"))
            assert action == "status"
            if actions.count("status") == 1:
                return r.fulfill(json=dict(**order, status="awaiting_payment"))
            return r.fulfill(json=dict(**order, status="paid", paidAt=1760000000))
        if path == "/api/lead":
            return r.fulfill(status=503, json={})
        if path == "/api/partners" and req.method == "POST" and faults:
            return r.fulfill(status=faults.pop(), json={"error": "unavailable"})
        if path == "/api/partners" and req.method in ("GET", "POST"):
            return r.continue_()
        if req.method != "GET":
            errors.append("unexpected method")
            return r.abort()
        if path.startswith("/assets/app-"):
            code = (release / path.lstrip("/")).read_text()
            assert "window.location.origin!==H.origin" in code
            return r.fulfill(
                content_type="application/javascript",
                body=code.replace(
                    "window.location.origin!==H.origin",
                    "window.location.origin!==" + json.dumps(base),
                ),
            )
        r.continue_()

    p.route("**/*", handler)
    p.on(
        "response",
        lambda r: (
            responses.append(r.status)
            if r.url.endswith("/api/partners") and r.request.method == "POST"
            else None
        ),
    )
    p.on("pageerror", lambda e: errors.append(str(e)[:80]))
    p.add_init_script("""if(!localStorage.getItem('domera-analytics-consent-v1'))localStorage.setItem('domera-analytics-consent-v1','accepted')
 localStorage.setItem('domera-cart-v1',JSON.stringify([{id:'pdf2026-p06-r1c2',qty:2}]))
 window.qa=[]
 window.ym=(id,cmd,arg)=>{if(cmd==='getClientID'){arg('123456');return}if(cmd==='reachGoal')qa.push(arg)}""")

    def go(path):
        p.goto(base + path, wait_until="domcontentloaded")
        p.locator(".mast").wait_for()
        p.wait_for_timeout(340)

    def events():
        return p.evaluate("qa")

    go("/kontakty/")
    maxLinks = p.locator(
        '[data-channel="max"]:visible,.social-max-by-phone summary:visible'
    )
    if maxLinks.count():
        p.evaluate(
            "window.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()})"
        )
        maxLinks.first.click()
    record(
        test="MAX",
        status="PASS" if "max_click" in events() else "BLOCKED",
        visible=maxLinks.count(),
        events=events(),
    )
    programs = {
        "dealer": "dealer_request",
        "agent": "partner_application",
        "designer": "designer_request",
        "wholesale": "wholesale_request",
        "dropshipping_resale": "dropshipping_request",
        "dropshipping_referral": "dropshipping_request",
    }

    def fill(form, idx):
        form.locator("input[name=name]").fill("Тестовая компания")
        form.locator("input[name=email]").fill("fixture" + str(idx) + "@example.test")
        form.locator("[name=area]").fill("15")
        form.locator("[name=details]").fill("Синтетический запрос")
        consent = form.locator("input[name=consent]")
        assert not consent.is_checked()
        consent.check()
        assert form.locator("[name=includeCart]").is_checked()

    for idx, (key, expected) in enumerate(programs.items()):
        go(
            "/partners/?program="
            + key
            + "&utm_source=yandex&utm_medium=cpc&utm_campaign=12345&yclid=12345678#partner-application"
        )
        form = p.locator("#partner-application .partner-form").first
        form.wait_for()
        assert form.locator("select").input_value() == key

        fill(form, idx)
        if idx == 0:
            form.locator("button[type=submit]").evaluate("b=>{b.click();b.click()}")
            p.wait_for_timeout(550)
            assert (
                responses == [503]
                and not events()
                and form.locator("[name=area]").input_value() == "15"
            )
            assert (
                form.locator("[name=consent]").is_checked()
                and form.locator("button[type=submit]").is_enabled()
            )
            record(
                test="retry after 503",
                status="PASS",
                http=responses.copy(),
                events=events(),
            )
        prior = len(responses)
        form.locator("button[type=submit]").evaluate("b=>{b.click();b.click()}")
        p.wait_for_timeout(520)
        record(test=key, step="intake", http=responses[prior:], events=events())
        assert responses[prior:] == [201] and events().count(expected) == 1, (
            "Expected one request, one confirmed goal"
        )
        with sqlite3.connect(db) as con:
            rows = con.execute(
                "select status,details,consent_version from partner_applications where program=?",
                (key,),
            ).fetchall()
            assert (
                len(rows) == 1 and rows[0][0] == "pending" and rows[0][2] == "fixture-1"
            )
            details = json.loads(rows[0][1].split("\n")[-1])
            assert (
                details["area"] == 15
                and details["items"][0]["id"] == "pdf2026-p06-r1c2"
                and details["items"][0]["quantity"] == 2
            )
        if idx == 0:
            fill(form, idx)
            form.locator("button[type=submit]").click()
            p.wait_for_timeout(520)
            assert responses[-1] == 200 and events().count(expected) == 1
            record(test="repeat", http=responses[-1], status="PASS", goalCount=1)
    with sqlite3.connect(db) as con:
        total = con.execute("select count(*) from partner_applications").fetchone()[0]
        tags = con.execute("select count(*) from partner_marketing").fetchone()[0]
        for (raw,) in con.execute("select attribution from partner_marketing"):
            attribution = json.loads(raw)
            assert (
                attribution["source"] == "yandex"
                and attribution["medium"] == "cpc"
                and attribution["campaign"] == "12345"
            )
            assert attribution["yclid"] == "12345678"
            assert "example.test" not in raw and "Синтетический" not in raw
        assert total == 6 and tags == 6
        record(test="local PHP", rows=total, marketingRecords=tags, status="PASS")
    p.evaluate("localStorage.setItem('domera-analytics-consent-v1','rejected')")
    go(
        "/partners/?program=dealer&utm_source=yandex&utm_medium=cpc&utm_campaign=12345&yclid=12345678"
    )
    form = p.locator("#partner-application .partner-form").first
    fill(form, 99)
    form.locator("button[type=submit]").click()
    p.wait_for_timeout(650)
    assert responses[-1] == 201 and not events()
    with sqlite3.connect(db) as con:
        assert (
            con.execute("select count(*) from partner_applications").fetchone()[0] == 7
        )
        assert con.execute("select count(*) from partner_marketing").fetchone()[0] == 6
    record(
        test="partner without analytics consent",
        status="PASS",
        events=events(),
        addedMarketingRows=0,
    )
    p.evaluate("localStorage.setItem('domera-analytics-consent-v1','accepted')")
    go("/usloviya-priobreteniya/#oplata=" + paymentKey)
    assert paymentKey not in p.url and p.url.endswith("#oplata")
    target = p.locator("#oplata")
    target.locator("button.btn-primary").wait_for()
    assert p.evaluate("!dataLayer.some(i=>i.ecommerce?.purchase)")
    target.locator("button.btn-primary").evaluate("b=>{b.click();b.click()}")
    p.wait_for_timeout(350)
    assert events().count("begin_checkout") == 1 and actions.count("start") == 1
    assert (
        p.evaluate(
            "dataLayer.filter(i=>i.event==='begin_checkout' && i.ecommerce.currency==='RUB' && i.ecommerce.value===14000).length"
        )
        == 1
    )
    assert p.evaluate("!dataLayer.some(i=>i.ecommerce?.purchase)")
    target.locator("button.btn-outline").click()
    p.wait_for_timeout(460)
    orders = p.evaluate(
        "dataLayer.filter(i=>i.ecommerce?.purchase).map(i=>i.ecommerce.purchase)"
    )
    assert len(orders) == 1 and orders[0]["actionField"]["revenue"] == 14000
    assert (
        orders[0]["products"][0]["price"] == 7000
        and orders[0]["products"][0]["quantity"] == 2
    )
    assert paymentKey not in p.evaluate("JSON.stringify(dataLayer)")
    record(
        test="payment mock",
        status="PASS",
        events=events(),
        actions=actions,
        amount=14000,
        quantity=2,
        purchases=1,
    )
    p.reload(wait_until="domcontentloaded")
    p.wait_for_timeout(650)
    assert (
        p.evaluate("!dataLayer.some(i=>i.ecommerce?.purchase)")
        and "begin_checkout" not in events()
    )
    assert target.get_by_text("Заказ оплачен").count() == 1
    assert not errors, errors
    record(
        test="reload after synthetic payment",
        status="PASS",
        duplicatePurchases=0,
        externalRequests=0,
    )
    b.close()
