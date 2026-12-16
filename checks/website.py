"""Browser acceptance checks. Use only with an isolated, newly started QA database."""

import os, sys, secrets, json
from datetime import datetime, timedelta
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

BASE = "http://localhost:" + str(int(os.environ.get("QA_PORT", "3000")))
QA_DIR = Path(os.environ["QA_DIR"]).resolve()
assert QA_DIR.parent == Path("/tmp") and QA_DIR.name.startswith(
    "tutorlane-qa"
), "Run against a separate QA_DIR under /tmp."
assert (QA_DIR / "website.sqlite").is_file(), "Start the test server first."
ASSETS = Path(__file__).resolve().parent.parent
OUTPUT = QA_DIR / "captures"
OUTPUT.mkdir(exist_ok=True)
MODULES = ["students", "attendance", "fees", "reminders", "admissions", "reports"]
LOGIN = "qa-owner@example.test"
TEST_NUMBER = "+1 202-555-0148"
OBSERVED_ERRORS = []


def shot(page, name):
    if os.getenv("SHOTS"):
        page.wait_for_timeout(240)
        page.screenshot(path=str(OUTPUT / (name + ".png")))


def check_width(page):
    w = page.evaluate("""()=>[document.body.scrollWidth,document.documentElement.clientWidth]""")
    assert w[0] <= w[1] + 1, (page.url, w)


def goto(page, path="/"):
    r = page.goto(BASE + path, wait_until="networkidle")
    assert r.ok, (path, r.status)
    return page


def check_access(page, name):
    if not os.getenv("AXE"):
        return
    page.evaluate((ASSETS / "node_modules/axe-core/axe.min.js").read_text())
    issues = page.evaluate(
        """async ()=>{const a=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return a.violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>[n.target.join(','),n.failureSummary])])}"""
    )
    if issues:
        OBSERVED_ERRORS.append((name, issues))
    print("Accessibility", name, len(issues))


def newpage(browser, w=1440, h=900, motion=False):
    page = browser.new_page(
        viewport={"width": w, "height": h}, reduced_motion="no-preference" if motion else "reduce"
    )
    page.set_default_timeout(6500)
    page.on("pageerror", lambda e: OBSERVED_ERRORS.append(("Script", str(e))))
    page.on(
        "console",
        lambda m: (
            OBSERVED_ERRORS.append((m.type, m.text[:500]))
            if m.type in ["error", "warning"] and "Failed to load resource" not in m.text
            else None
        ),
    )
    return page


def public(browser):
    p = newpage(browser)
    goto(p)
    assert (
        p.locator("h1").inner_text().split()
        == "Run Your Coaching Business. Not Just Your Classes.".split()
    )
    assert p.locator("meta[name=description]").get_attribute("content")
    for name in ["title", "image", "description", "url"]:
        assert p.locator(f'meta[property="og:{name}"]').get_attribute("content")
    assert p.locator("link[rel=canonical]").get_attribute("href").endswith("/")
    assert (
        json.loads(p.locator('script[type="application/ld+json"]').text_content())["@graph"][2][
            "@type"
        ]
        == "SoftwareApplication"
    )
    paths = set()
    for link in p.locator("a").evaluate_all('(els)=>els.map(e=>e.getAttribute("href"))'):
        assert link and link != "#"
        u = urlsplit(link)
        if u.fragment:
            assert p.locator("#" + u.fragment).count() == 1, link
        if u.path.startswith("/"):
            paths.add(u.path)
    for resource in paths | {"/social.png", "/sitemap.xml", "/robots.txt", "/mark.svg"}:
        res = p.request.get(BASE + resource)
        assert res.ok, (resource, res.status)
        if resource == "/social.png":
            assert res.headers["content-type"] == "image/png"
        if resource == "/sitemap.xml":
            assert BASE + "/" in res.text()
    assert p.request.get(BASE + "/missing-page").status == 404
    assert p.locator('a[href*="wa.me"]').count() == 0
    assert p.locator(".recommend-label").count() == 0
    assert p.locator(".on-request").count() == 3
    print("Public metadata, pages and all link destinations passed")
    check_access(p, "home")
    p.keyboard.press("Tab")
    expect(p.locator(".skip")).to_be_focused()
    p.keyboard.press("Enter")
    assert p.url.endswith("#main")
    for link in p.locator("#main-nav a").all():
        href = link.get_attribute("href")
        link.click()
        p.wait_for_url("**/" + href)
        assert (
            abs(
                p.locator(href).bounding_box()["y"]
                - p.locator(".site-header").bounding_box()["height"]
            )
            <= 3
            or href == "#home"
        )
    p.locator(".wordmark").first.click()
    for action, target in [
        (".hero-buttons a:first-child", "#software"),
        (".hero-buttons a:last-child", "#pricing"),
        (".closing .btn-glass", "#pricing"),
    ]:
        p.locator(action).click()
        p.wait_for_url("**/" + target)
    for action in [
        ".nav-cta",
        ".closing .btn-blue",
        ".closing-link",
        ".faq-aside .text-link",
        ".site-footer button",
        ".contact-extra button",
        ".pricing-contact button",
    ]:
        p.locator(action).click()
        expect(p.locator("dialog")).to_be_visible()
        p.keyboard.press("Escape")
        expect(p.locator("dialog")).to_have_count(0)
    for i, button in enumerate(p.locator(".question button").all()):
        button.click()
        expect(button).to_have_attribute("aria-expanded", "true")
        expect(p.locator(f"#answer-{i}")).to_have_attribute("aria-hidden", "false")
        button.press("Enter")
        expect(button).to_have_attribute("aria-expanded", "false")
    print("Main nav, FAQ, all demo / contact CTAs passed")
    for deck in [".feature-card", ".module-grid a"]:
        for i, module in enumerate(MODULES):
            p.locator(deck).nth(i).click()
            expect(p.locator("#tab-" + module)).to_have_attribute("aria-selected", "true")

    def tab(name):
        p.locator("#tab-" + name).click()

    tab("students")
    p.locator("#tab-students").press("ArrowRight")
    expect(p.locator("#tab-attendance")).to_be_focused()
    tab("students")
    p.get_by_label("Search sample students").fill("Arjun")
    expect(p.locator(".sample-table tbody tr")).to_have_count(1)
    p.locator(".name-link").click()
    expect(p.locator("dialog")).to_contain_text("Arjun Nair")
    p.keyboard.press("Escape")
    p.get_by_label("Filter by class").select_option(label="Class 12")
    p.get_by_role("button", name="Clear filters").click()
    expect(p.locator(".sample-table tbody tr")).to_have_count(5)
    tab("attendance")
    p.get_by_role("button", name="Mark Rohan Iyer present").click()
    expect(p.locator(".demo-head")).to_contain_text("5 present")
    tab("fees")
    p.get_by_role("button", name="Mark Ananya Rao as paid").click()
    expect(p.locator(".demo-head")).to_contain_text("₹4,000 due")
    tab("reminders")
    expect(p.locator(".sample-notice")).to_contain_text("Hi Rohan")
    tab("admissions")
    p.get_by_label("Stage for Kabir Shah").select_option(label="Admitted")
    expect(p.locator(".demo-head")).to_contain_text("3 admitted")
    tab("reports")
    expect(p.locator(".report-grid")).to_contain_text("₹4,000 outstanding")
    expect(p.locator(".report-grid")).to_contain_text("3 of 5 enquiries")
    expect(p.locator(".report-bars b").last).to_have_text("100%")
    p.locator(".reset-tour").click()
    expect(p.locator(".report-grid")).to_contain_text("₹8,500 outstanding")
    tab("fees")
    p.get_by_role("button", name="Mark Ananya Rao as paid").click()
    p.get_by_role("button", name="Mark Rohan Iyer as paid").click()
    tab("reminders")
    p.get_by_role("button", name="Open fees").click()
    expect(p.locator("#tab-fees")).to_have_attribute("aria-selected", "true")
    p.locator(".reset-tour").click()
    check_access(p, "fee screen")
    print(
        "Six interactive preview modules, filtering, keyboard navigation, linked reports and reset passed"
    )
    for idx, id in enumerate(["basic", "professional", "growth"]):
        p.locator(".price-card button").nth(idx).click()
        expect(p.locator("dialog select")).to_have_value(id)
        if id == "professional":
            d = p.locator("dialog")
            d.locator(".send-button").click()
            expect(d.locator("[aria-invalid=true]")).to_have_count(5)
            for key, val in {
                "name": "Demo Contact",
                "email": "demo@example.test",
                "institute": "QA School",
                "mobile": TEST_NUMBER,
                "students": "52",
                "message": "Arrange a demo",
            }.items():
                d.locator("[name=" + key + "]").fill(val)
            d.locator(".suggest").click()
            d.locator("[name=preferred]").fill(
                (datetime.now() + timedelta(days=5)).strftime("%Y-%m-%dT%H:%M")
            )
            p.route(
                "**/api/inquiries",
                lambda r: r.fulfill(status=503, json={"message": "Test: temporarily unavailable"}),
            )
            d.locator(".send-button").click()
            expect(d.locator(".form-error")).to_contain_text("temporarily unavailable")
            expect(d.locator(".delivered")).to_have_count(0)
            p.unroute("**/api/inquiries")
            d.locator(".send-button").click()
            expect(d.locator(".delivered")).to_contain_text("not confirmed yet")
            d.get_by_text("Done").click()
        else:
            p.locator(".modal-close").click()
    p.locator(".contact-extra button").click()
    d = p.locator("dialog")
    d.locator("[name=name]").fill("General Question")
    d.locator("[name=email]").fill("general@example.test")
    d.locator("[name=message]").fill("Question from QA")
    d.locator(".send-button").click()
    expect(d.locator(".delivered")).to_be_visible()
    p.keyboard.press("Escape")
    goto(p, "/support")
    p.locator(".support-banner .btn-glass").click()
    p.locator("input[name=name]").fill("Support Contact")
    p.locator("input[name=email]").fill("help@example.test")
    p.locator("textarea").fill("Test support request")
    p.locator(".send-button").click()
    expect(p.locator(".delivered")).to_be_visible()
    print(
        "Three plan buttons, preferred time, form validation, simulated outage and actual DB submissions passed"
    )
    for legal in [
        "/privacy-policy",
        "/terms-and-conditions",
        "/refund-and-cancellation",
        "/cookie-policy",
    ]:
        goto(p, legal)
        expect(p.locator(".policy-doc")).to_be_visible()
        p.locator(".policy-contact button").click()
        expect(p.locator("dialog")).to_be_visible()
        p.keyboard.press("Escape")
    p.close()


def responsive(browser):
    p = goto(newpage(browser, 390, 844))
    p.locator(".menu-toggle").click()
    p.locator('#main-nav a[href="#pricing"]').click()
    expect(p.locator(".menu-toggle")).to_have_attribute("aria-expanded", "false")
    p.locator(".menu-toggle").click()
    p.keyboard.press("Escape")
    expect(p.locator(".menu-toggle")).to_have_attribute("aria-expanded", "false")
    p.locator(".nav-cta").click()
    d = p.locator("dialog")
    check_access(p, "mobile demo dialog")
    for key, val in {
        "name": "Mobile User",
        "email": "mobile@example.test",
        "mobile": TEST_NUMBER,
        "students": "42",
        "institute": "QA Institute",
    }.items():
        d.locator("[name=" + key + "]").fill(val)
    d.locator(".send-button").click()
    expect(d.locator(".delivered")).to_be_visible()
    d.get_by_text("Done").click()
    check_access(p, "mobile home")
    for width in [
        320,
        360,
        390,
        412,
        480,
        600,
        625,
        700,
        768,
        820,
        851,
        960,
        981,
        1024,
        1120,
        1280,
        1440,
        1920,
    ]:
        p.set_viewport_size(dict(width=width, height=844))
        p.wait_for_timeout(65)
        check_width(p)
        if width in [320, 390, 625, 700, 851, 1024]:
            for module in MODULES:
                p.locator("#tab-" + module).click()
                check_width(p)
                extra = p.locator(".demo-content").evaluate("e=>e.scrollWidth-e.clientWidth")
                if extra > 1:
                    OBSERVED_ERRORS.append(("Tour overflow", width, module, extra))
    p.close()
    print("Mobile form, mobile navigation and responsive widths passed")
    p = goto(newpage(browser, 1366, 768, True))
    p.wait_for_timeout(650)
    before = p.locator(".stage-space").evaluate("e=>getComputedStyle(e).transform")
    p.mouse.move(1210, 407, steps=10)
    p.wait_for_timeout(260)
    after = p.locator(".stage-space").evaluate("e=>getComputedStyle(e).transform")
    assert after != before
    p.locator(".hero-buttons a:last-child").click()
    p.wait_for_timeout(1650)
    assert p.locator(".price-card").first.bounding_box()["y"] < 770
    p.close()
    print("Motion enabled: pointer tilt, smooth scroll and reveal passed")


def run(which):
    with sync_playwright() as w:
        b = w.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
        try:
            for key, method in [("public", public), ("responsive", responsive), ("admin", admin)]:
                if not which or key in which:
                    method(b)
        except Exception:
            for ctx in b.contexts:
                for p in ctx.pages:
                    p.screenshot(path=str(OUTPUT / "failure.png"))
            print("Browser errors", OBSERVED_ERRORS)
            raise
        finally:
            b.close()
    assert not OBSERVED_ERRORS, OBSERVED_ERRORS


def admin(browser):
    code_file = QA_DIR / "owner-setup.txt"
    qa_password = QA_DIR / "test-login.tmp"
    if code_file.is_file():
        qa_password.write_text(secrets.token_urlsafe(23))
        qa_password.chmod(0o600)
    key = qa_password.read_text()
    p = goto(newpage(browser), "/admin")

    def sign_in(user=LOGIN, secret=key):
        p.get_by_label("Sign-in email").fill(user)
        p.get_by_label("Password", exact=True).fill(secret)
        p.get_by_role("button", name="Sign in", exact=True).click()
        expect(p.locator(".overview-grid")).to_be_visible()

    if code_file.is_file():
        check_access(p, "setup")
        code = code_file.read_text().splitlines()[4]
        p.get_by_label("One-time setup code").fill(code)
        p.get_by_label("Sign-in email").fill(LOGIN)
        p.get_by_label("Create password", exact=True).fill(key)
        p.get_by_role("button", name="Create owner account").click()
        expect(p.locator(".overview-grid")).to_be_visible()
        assert not code_file.exists()
    else:
        sign_in()
    print("Private owner activation and cookie session passed")

    def nav(name):
        if p.locator(".admin-toggle").is_visible():
            p.locator(".admin-toggle").click()
        p.locator(".nav-group button").filter(has_text=name).first.click()
        p.wait_for_timeout(170)

    def screenshot(name):
        check_width(p)
        shot(p, name)

    def publish():
        p.locator(".publish-body .btn-blue").click()
        expect(p.locator(".publish-rail")).to_contain_text("All changes saved")
        expect(p.locator(".publish-rail .form-error")).to_have_count(0)

    screenshot("overview")
    check_access(p, "dashboard")
    nav("Enquiries")
    screenshot("inbox")
    check_access(p, "inbox")
    p.get_by_label("Filter request type").select_option("Support")
    expect(p.locator(".lead-rows")).to_contain_text("Support Contact")
    p.get_by_label("Filter request type").select_option("All requests")
    p.get_by_label("Filter packages").select_option("Professional")
    expect(p.locator(".lead-rows")).to_contain_text("Demo Contact")
    p.get_by_label("Search enquiries").fill("QA School")
    p.locator("button.lead-row").first.click()
    expect(p.locator("dialog")).to_contain_text("Arrange a demo")
    screenshot("detail")
    check_access(p, "lead dialog")
    p.get_by_text("Use time").click()
    p.get_by_label("Private notes").fill("Call before the demo.")
    p.get_by_role("button", name="Save changes").click()
    expect(p.locator("dialog")).to_have_count(0)
    with p.expect_download() as download:
        p.get_by_role("button", name="Export CSV").click()
    exported = Path(download.value.path()).read_text()
    assert all(v in exported for v in ["QA School", "Demo scheduled", "Call before the demo."])
    nav("Schedule")
    p.locator("button.schedule-line").first.click()
    expect(p.get_by_label("Private notes")).to_have_value("Call before the demo.")
    with p.expect_download() as dl:
        p.get_by_text("Export saved time").click()
    assert "BEGIN:VEVENT" in Path(dl.value.path()).read_text()
    p.keyboard.press("Escape")
    print("Enquiry detail, filtering, notes, demo schedule, calendar and CSV exports passed")
    nav("Analytics")
    p.get_by_text("7 days", exact=True).click()
    p.locator(".activity-box button").last.click()
    screenshot("analytics")
    check_access(p, "analytics")
    nav("Plans & pricing")
    screenshot("pricing")
    check_access(p, "pricing editor")
    p.locator(".admin-pills").get_by_text("Professional").click()
    p.get_by_label("Price (include currency)").fill("₹1,234")
    if not p.get_by_label("Billing frequency").input_value():
        p.locator(".publish-body .btn-blue").click()
        expect(p.locator(".publish-rail .form-error")).to_be_visible()
    p.get_by_label("Billing frequency").fill("Monthly")
    p.get_by_label("Setup fee", exact=True).fill("None")
    p.get_by_label("Included features", exact=True).fill("Student Management\nReports and Analytics")
    p.get_by_label("Charges & conditions").fill("Sample pricing terms for testing only")
    p.get_by_label("Recommend this plan").check()
    p.get_by_label("Pricing note").fill("QA note " + secrets.token_hex(2))
    publish()
    nav("Brand & contact")
    screenshot("brand")
    check_access(p, "brand editor")
    name = "Tutorlane QA " + secrets.token_hex(1)
    p.get_by_label("Brand name", exact=True).fill(name)
    p.get_by_label("Official email").fill("qa@example.test")
    p.get_by_label("WhatsApp number").fill(TEST_NUMBER)
    p.get_by_label("Instagram", exact=True).fill("https://example.test/brand")
    p.get_by_label("Public domain").fill("https://example.test")
    p.locator("input[type=file]").set_input_files(str(ASSETS / "public/images/b.webp"))
    expect(p.locator(".logo-sample img")).not_to_have_attribute("src", "/mark.svg")
    publish()
    nav("Page content")
    screenshot("content")
    check_access(p, "page copy editor")
    new_intro = "QA introduction " + secrets.token_hex(2)
    p.get_by_label("Supporting copy").fill(new_intro)
    publish()
    nav("FAQs")
    screenshot("faqs")
    p.get_by_role("button", name="Add question").click()
    p.get_by_label("Question", exact=True).last.fill("QA?")
    p.get_by_label("Answer", exact=True).last.fill("Sample QA answer")
    publish()
    nav("Legal pages")
    screenshot("policies")
    check_access(p, "legal editor")
    p.get_by_role("button", name="Refunds & cancellation").click()
    p.get_by_label("Policy text").fill(
        "QA policy for {{brand}}.\n\n## QA section\nTest page " + secrets.token_hex(2)
    )
    p.get_by_role("button", name="Preview", exact=True).click()
    expect(p.locator(".policy-preview")).to_contain_text("QA section")
    p.get_by_label("Reviewed and ready").check()
    publish()
    q = goto(newpage(browser))
    expect(q.locator(".site-header .wordmark")).to_contain_text(name)
    assert q.locator(".hero-description").inner_text() == new_intro
    assert q.locator(".price-1").inner_text().find("₹1,234") != -1
    expect(q.locator(".recommend-label")).to_have_count(1)
    expect(q.locator(".price-1")).to_contain_text("Reports and Analytics")
    expect(q.locator(".accordion")).to_contain_text("QA?")
    assert q.locator("link[rel=canonical]").get_attribute("href") == "https://example.test/"
    for a in q.locator('a[href^="https://wa.me/"]').all():
        assert a.get_attribute("href") == "https://wa.me/12025550148"
    assert q.locator('a[href^="https://wa.me/"]').count() >= 2
    assert q.locator('a[href="mailto:qa@example.test"]').count() >= 2
    assert q.get_by_label("Instagram").get_attribute("href") == "https://example.test/brand"
    assert q.request.get(BASE + "/social.png").ok
    goto(q, "/refund-and-cancellation")
    expect(q.locator(".policy-doc")).to_contain_text("QA policy for " + name)
    expect(q.locator(".policy-meta")).not_to_contain_text("Draft")
    assert "/refund-and-cancellation" in q.request.get(BASE + "/sitemap.xml").text()
    q.close()
    print(
        "CMS publication: branding, logo, contacts, pricing, FAQs, content, domain, WhatsApp & legal review passed"
    )
    nav("Overview")
    for width in [390, 320, 768, 1024, 1280]:
        p.set_viewport_size(dict(width=width, height=844))
        p.wait_for_timeout(160)
        for view in [
            "Overview",
            "Enquiries",
            "Schedule",
            "Analytics",
            "Plans & pricing",
            "Brand & contact",
            "Page content",
            "FAQs",
            "Legal pages",
            "Account",
        ]:
            nav(view)
            check_width(p)
            if width == 390 and view in [
                "Overview",
                "Analytics",
                "Enquiries",
                "Plans & pricing",
                "Legal pages",
            ]:
                shot(p, "mobile-" + view)
    print("All ten owner views at five screen widths passed")
    nav("Enquiries")
    match = p.locator("button.lead-row").filter(has_text="General Question")
    if match.count():
        match.first.click()
        p.get_by_label("Delete enquiry").click()
        p.get_by_text("Delete permanently").click()
        expect(p.locator("dialog")).to_have_count(0)
    nav("Account")
    p.get_by_label("Current password", exact=True).fill(key)
    next_key = secrets.token_urlsafe(22)
    p.get_by_label("New password", exact=True).fill(next_key)
    p.get_by_label("Repeat new password", exact=True).fill(next_key)
    p.get_by_text("Save account").click()
    expect(p.locator(".owner-toast")).to_contain_text("Account saved")
    qa_password.write_text(next_key)
    nav("Sign out")
    sign_in(LOGIN, next_key)
    nav("Sign out")
    expect(p.locator(".access-panel")).to_be_visible()
    p.close()
    print("Owner password update, sign-out and re-authentication passed")


if __name__ == "__main__":
    run(sys.argv[1:])
