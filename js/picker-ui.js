(() => {
  "use strict";

  const Store = window.PickerStore;
  if (!Store) return;

  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#111217");

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {});
    });
  }

  const page = document.body.dataset.page || "dashboard";
  let activeStream = null;
  let activeScanControls = null;
  let cameraSessionId = 0;
  let restartScannerOnPageShow = null;
  let nativeBackTraversalPending = false;

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
    pick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    scan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/></svg>',
    profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16l-1.5 12h-13z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/><path d="M12 11v4M10 13h4"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 3 4 4-4 4"/><path d="M3 7h18"/><path d="m7 21-4-4 4-4"/><path d="M21 17H3"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15v3M12 11v7M17 7v11"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.4 9.5 8 11 4.6-1.5 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.4 2.1L9.1 10.8a16 16 0 0 0 4.1 4.1l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
  };

  const PAGE_META = {
    dashboard: { title: "Home", subtitle: "Shift command center", rootTab: "home" },
    orders: { title: "Order Queue", subtitle: "Assigned dark-store orders", rootTab: "orders" },
    "order-details": { title: "Order Details", subtitle: "Manifest & workflow", back: "orders.html", scoped: true, rootTab: "orders" },
    picking: { title: "Active Picking", subtitle: "Pick & verify aisle items", scoped: true, rootTab: "picking" },
    scanner: { title: "Barcode Scanner", subtitle: "Camera & manual scan", scoped: true, rootTab: "scanner" },
    verification: { title: "QC Verification", subtitle: "4-point quality check", back: "picking.html", scoped: true, rootTab: "picking" },
    "out-of-stock": { title: "Out of Stock", subtitle: "Log item shortage", back: "picking.html", scoped: true, rootTab: "picking" },
    substitution: { title: "Substitution", subtitle: "Suggest & approve swap", back: "out-of-stock.html", scoped: true, rootTab: "picking" },
    "weight-entry": { title: "Weight Entry", subtitle: "Scale & variance check", back: "picking.html", scoped: true, rootTab: "picking" },
    packing: { title: "Packing & Seal", subtitle: "Bags & handling tags", back: "picking.html", scoped: true, rootTab: "picking" },
    completion: { title: "Order Completion", subtitle: "Summary & handover code", back: "packing.html", scoped: true, rootTab: "picking" },
    handover: { title: "Rider Handover", subtitle: "Verify rider OTP & release", back: "completion.html", scoped: true, rootTab: "orders" },
    history: { title: "Picking History", subtitle: "Completed dispatches", back: "profile.html", rootTab: "profile" },
    performance: { title: "Performance", subtitle: "Live shift metrics", back: "profile.html", rootTab: "profile" },
    profile: { title: "Picker Profile", subtitle: "Account & preferences", rootTab: "profile" },
    notifications: { title: "Notifications", subtitle: "Operational alerts", back: "dashboard.html", rootTab: "home" }
  };

  const DRAWER_LINKS = [
    ["dashboard.html", "Dashboard", "home", "dashboard"],
    ["orders.html", "Order Queue", "orders", "orders"],
    ["order-details.html", "Order Details", "box", "order-details"],
    ["picking.html", "Picking", "pick", "picking"],
    ["scanner.html", "Scanner", "scan", "scanner"],
    ["verification.html", "QC Verify", "shield", "verification"],
    ["weight-entry.html", "Weight Entry", "scale", "weight-entry"],
    ["out-of-stock.html", "Out of Stock", "alert", "out-of-stock"],
    ["substitution.html", "Substitution", "swap", "substitution"],
    ["packing.html", "Packing", "box", "packing"],
    ["completion.html", "Completion", "checkCircle", "completion"],
    ["handover.html", "Handover", "truck", "handover"],
    ["history.html", "History", "history", "history"],
    ["performance.html", "Performance", "chart", "performance"],
    ["notifications.html", "Alerts", "bell", "notifications"],
    ["profile.html", "Profile", "profile", "profile"]
  ];

  function esc(val) {
    return String(val ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function relTime(iso) {
    if (!iso) return "Just now";
    const diff = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if (diff < 45) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  function formatDuration(sec) {
    if (!sec) return "—";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m ? `${m}m ${s}s` : `${s}s`;
  }

  function statusBadgeClass(status) {
    if (status === "New") return "badge badge-accent";
    if (status === "Accepted") return "badge badge-info";
    if (status === "Picking") return "badge badge-warning";
    if (status === "Packing") return "badge badge-info";
    if (status === "Ready for pickup") return "badge badge-success";
    if (status === "Handed over") return "badge badge-neutral";
    return "badge badge-neutral";
  }

  function thumbHtml(item) {
    const src = item.image ? `../College%20project/image/${encodeURIComponent(item.image)}` : "";
    return `<div class="item-thumb">
      ${src ? `<img src="${src}" alt="${esc(item.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">` : ""}
      <span style="display:${src ? "none" : "grid"};place-items:center;color:var(--accent);width:24px;height:24px">${ICONS.box}</span>
    </div>`;
  }

  function toast(message, tone = "default") {
    const frame = document.querySelector(".mobile-frame");
    if (!frame) return;
    let wrap = frame.querySelector(".toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      frame.append(wrap);
    }
    const el = document.createElement("div");
    el.className = `toast ${tone}`;
    el.textContent = message;
    wrap.append(el);
    setTimeout(() => el.remove(), 2600);
  }

  // Handle splash screen first
  if (page === "index") {
    const frame = document.querySelector(".mobile-frame");
    if (frame) {
      const target = Store.getSession() ? "dashboard.html" : "login.html";
      frame.innerHTML = `
        <div class="splash-screen">
          <div>
            <div class="splash-mark">${ICONS.box}</div>
            <img src="assets/wms-icon.svg" alt="WMS" style="width:72px;height:72px;margin:0 auto 12px">
            <div class="brand-pill" style="margin:0 auto">Warehouse Management System</div>
            <div class="spinner" aria-label="Loading"></div>
            <p class="muted" style="margin:8px 0 18px">Preparing dark-store workspace…</p>
            <a class="btn btn-soft btn-sm" href="${target}">Continue</a>
          </div>
        </div>
      `;
      setTimeout(() => location.replace(target), 700);
    }
    return;
  }

  // Handle login screen
  if (page === "login") {
    const frame = document.querySelector(".mobile-frame");
    if (!frame) return;
    const existingSession = Store.getSession();
    frame.innerHTML = `
      <div class="login-screen">
        <div>
          <div class="row-between">
            <div class="brand-mark">
              <img src="assets/wms-icon.svg" alt="WMS" style="width:38px;height:38px">
              <span class="brand-pill">WMS</span>
            </div>
            <span class="badge badge-neutral">Hub #04</span>
          </div>

          ${existingSession ? `<a id="open-dashboard" class="inline-feedback success" style="display:block;margin-top:12px" href="dashboard.html">Signed in as ${esc(existingSession.name)} · Open Dashboard →</a>` : ""}

          <div class="login-hero">
            <h1>Pick fast, pack <span>with precision.</span></h1>
            <p class="muted" style="margin:0">Enter your registered phone number to get started.</p>
          </div>
        </div>

        <form id="login-form" class="card stack" novalidate>
          <div>
            <h2 style="margin:0 0 3px;font-size:19px;font-weight:800">Sign in</h2>
            <p class="muted" style="margin:0;font-size:12.5px">Connaught Place Dark Store</p>
          </div>

          <div class="field">
            <label for="picker-phone">Phone number</label>
            <input id="picker-phone" name="phone" class="input" type="tel" inputmode="tel" autocomplete="tel" placeholder="+91 9876543210" required>
          </div>

          <label class="row-center" style="font-size:13px;font-weight:650;color:var(--ink-soft);cursor:pointer">
            <input id="remember-me" type="checkbox" checked style="width:17px;height:17px;accent-color:var(--accent)">
            Keep me signed in on this device
          </label>

          <button id="login-submit" type="submit" class="btn btn-block">Continue</button>
          <div id="login-feedback"></div>

          <div class="demo-box">
            <strong>Sample Picker Number</strong><br>
            Phone: <code>+91 9876543210</code>
            <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" id="fill-demo" class="btn btn-sm btn-secondary">Use sample number</button>
            </div>
          </div>
        </form>
      </div>
    `;

    const phoneInput = frame.querySelector("#picker-phone");
    const rememberInput = frame.querySelector("#remember-me");
    const feedbackEl = frame.querySelector("#login-feedback");
    const submitBtn = frame.querySelector("#login-submit");
    const savedOtp = Store.getPendingLoginOtp();
    if (savedOtp.ok) phoneInput.value = savedOtp.displayPhone;

    frame.querySelector("#open-dashboard")?.addEventListener("click", (e) => {
      e.preventDefault();
      location.replace("dashboard.html");
    });

    frame.querySelector("#fill-demo").onclick = () => {
      phoneInput.value = Store.DEFAULT_ACCOUNT.phone.replace(/^(\+91)(\d{10})$/, "$1 $2");
      feedbackEl.innerHTML = "";
      phoneInput.focus();
    };

    frame.querySelector("#login-form").onsubmit = (e) => {
      e.preventDefault();
      const enteredPhone = phoneInput.value.trim();
      if (!enteredPhone) {
        feedbackEl.innerHTML = `<div class="inline-feedback error">Enter your phone number to continue.</div>`;
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Checking number…";
      const res = Store.requestLoginOtp(enteredPhone, rememberInput.checked);
      if (!res.ok) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Continue";
        feedbackEl.innerHTML = `<div class="inline-feedback error">${esc(res.message)}</div>`;
        return;
      }

      location.href = "otp.html";
    };
    return;
  }

  if (page === "otp") {
    const frame = document.querySelector(".mobile-frame");
    if (!frame) return;
    let pending = Store.getPendingLoginOtp();
    const phone = pending.ok ? pending.displayPhone : "";

    frame.innerHTML = `
      <div class="login-screen">
        <div>
          <div class="row-between">
            <div class="brand-mark">
              <img src="assets/wms-icon.svg" alt="WMS" style="width:38px;height:38px">
              <span class="brand-pill">WMS</span>
            </div>
            <span class="badge badge-neutral">Hub #04</span>
          </div>

          <div class="login-hero">
            <h1>Verify your <span>number.</span></h1>
            <p class="muted" style="margin:0">Enter the six-digit one-time code to finish signing in.</p>
          </div>
        </div>

        <form id="otp-form" class="card stack" novalidate>
          <div>
            <a class="muted" href="login.html" style="font-size:12.5px;font-weight:700">← Change phone number</a>
            <h2 style="margin:12px 0 3px;font-size:19px;font-weight:800">Enter verification code</h2>
            <p class="muted" style="margin:0;font-size:12.5px">Code for <strong class="tnum">${esc(phone || "your phone number")}</strong></p>
          </div>

          <div class="field">
            <label for="picker-otp">One-time password</label>
            <input id="picker-otp" name="otp" class="input otp-input" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="Enter 6-digit OTP">
          </div>

          <div id="otp-demo-wrap">
            ${pending.ok
              ? `<div class="demo-box" role="status">
                  <strong>Demo only — no SMS is sent.</strong>
                  <div style="margin-top:5px">Demo code: <code id="demo-otp">${esc(pending.demoCode)}</code></div>
                  <div class="muted" style="margin-top:4px;font-size:12px">This code expires in 5 minutes.</div>
                </div>`
              : `<div class="inline-feedback error" role="status">${esc(pending.message)}</div>`}
          </div>

          <button id="verify-otp" type="submit" class="btn btn-block" ${pending.ok ? "" : "disabled"}>Verify &amp; sign in</button>
          <button id="resend-otp" type="button" class="btn btn-block btn-secondary" ${pending.ok ? "" : "disabled"}>Get another demo code</button>
          <div id="otp-feedback"></div>
        </form>
      </div>
    `;

    const otpInput = frame.querySelector("#picker-otp");
    const feedbackEl = frame.querySelector("#otp-feedback");
    const demoWrap = frame.querySelector("#otp-demo-wrap");
    const verifyBtn = frame.querySelector("#verify-otp");
    const resendBtn = frame.querySelector("#resend-otp");

    resendBtn.onclick = () => {
      if (!pending.ok) return;
      pending = Store.requestLoginOtp(phone, pending.remember);
      if (!pending.ok) {
        demoWrap.innerHTML = `<div class="inline-feedback error" role="status">${esc(pending.message)}</div>`;
        verifyBtn.disabled = true;
        return;
      }
      otpInput.value = "";
      verifyBtn.disabled = false;
      resendBtn.disabled = false;
      demoWrap.innerHTML = `<div class="demo-box" role="status">
        <strong>Demo only — no SMS is sent.</strong>
        <div style="margin-top:5px">Demo code: <code>${esc(pending.demoCode)}</code></div>
        <div class="muted" style="margin-top:4px;font-size:12px">This code expires in 5 minutes.</div>
      </div>`;
      feedbackEl.innerHTML = "";
      otpInput.focus();
    };

    frame.querySelector("#otp-form").onsubmit = (e) => {
      e.preventDefault();
      if (!pending.ok) return;
      const code = otpInput.value.trim();
      if (!code) {
        feedbackEl.innerHTML = `<div class="inline-feedback error">Enter the six-digit code.</div>`;
        return;
      }
      verifyBtn.disabled = true;
      verifyBtn.textContent = "Verifying…";
      const res = Store.signInWithOtp(code);
      if (!res.ok) {
        verifyBtn.disabled = false;
        verifyBtn.textContent = "Verify & sign in";
        feedbackEl.innerHTML = `<div class="inline-feedback error">${esc(res.message)}</div>`;
        return;
      }
      location.replace("dashboard.html");
    };
    return;
  }

  // Auth guard for all workspace pages
  const session = Store.getSession();
  if (!session) {
    location.replace("login.html");
    return;
  }

  history.replaceState({ pickerPage: page }, "", location.href);

  function setSheetOpen(sheet, isOpen) {
    if (!sheet) return;
    sheet.classList.toggle("open", isOpen);
    sheet.setAttribute("aria-hidden", String(!isOpen));
  }

  function openSheet(sheet) {
    if (!sheet || sheet.classList.contains("open")) return;
    if (history.state?.pickerOverlay && history.state.pickerOverlay !== sheet.id) {
      history.replaceState({ pickerPage: page }, "", location.href);
    }
    history.pushState({ ...history.state, pickerPage: page, pickerOverlay: sheet.id }, "", location.href);
    setSheetOpen(sheet, true);
  }

  function closeSheet(sheet) {
    if (!sheet || !sheet.classList.contains("open")) return;
    if (history.state?.pickerOverlay === sheet.id) {
      history.back();
      return;
    }
    setSheetOpen(sheet, false);
  }

  function prepareSheetNavigation() {
    if (history.state?.pickerOverlay) {
      history.replaceState({ pickerPage: page }, "", location.href);
    }
  }

  window.addEventListener("popstate", (event) => {
    nativeBackTraversalPending = false;
    const activeOverlay = event.state?.pickerOverlay;
    const drawer = document.querySelector("#drawer-sheet");
    const switcher = document.querySelector("#switcher-sheet");
    setSheetOpen(drawer, activeOverlay === "drawer-sheet");
    setSheetOpen(switcher, activeOverlay === "switcher-sheet");
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restartScannerOnPageShow?.();
  });

  // Smart contextual order selection when navigating via quick tools without ?id=
  (() => {
    const urlId = new URLSearchParams(location.search).get("id");
    if (urlId) return;
    const all = Store.getOrders();
    let preferred = null;
    if (page === "handover") {
      preferred = all.find((x) => x.status === "Ready for pickup");
    } else if (page === "completion") {
      preferred = all.find((x) => x.status === "Packing") || all.find((x) => x.status === "Ready for pickup");
    } else if (page === "packing") {
      preferred = all.find((x) => x.status === "Packing") || all.find((x) => x.status === "Picking" && Store.getOrderProgress(x).resolvedLines === Store.getOrderProgress(x).totalLines);
    } else if (page === "weight-entry") {
      preferred = all.find((x) => x.items.some((i) => i.weighted && !i.actualWeightKg) && x.status !== "Handed over");
    }
    if (preferred) Store.setActiveOrderId(preferred.id);
  })();

  const meta = PAGE_META[page] || PAGE_META.dashboard;

  function stopCamera() {
    cameraSessionId++;
    if (activeScanControls) {
      activeScanControls.stop();
      activeScanControls = null;
    }
    if (activeStream) {
      activeStream.getTracks().forEach((t) => t.stop());
      activeStream = null;
    }
    const video = document.querySelector("#scanner-video");
    if (video) {
      video.pause();
      video.srcObject = null;
    }
  }

  window.addEventListener("pagehide", stopCamera);

  window.pickerHandleAndroidBack = () => {
    if (nativeBackTraversalPending) return true;
    if (history.state?.pickerOverlay) {
      nativeBackTraversalPending = true;
      history.back();
      return true;
    }
    if (page === "scanner") stopCamera();
    return false;
  };

  function buildFrameShell() {
    const frame = document.querySelector(".mobile-frame");
    if (!frame) return;

    const notifications = Store.getNotifications();
    const unreadCount = notifications.filter((n) => n.unread).length;
    const metrics = Store.getMetrics();
    const activeOrdersCount = metrics.pendingCount + metrics.activeCount;
    const order = Store.getOrder();

    const headerLeft = meta.back
      ? `<div class="header-left">
          <a class="icon-btn" href="${meta.back}${meta.scoped && order ? `?id=${encodeURIComponent(order.id)}` : ""}" aria-label="Go back">${ICONS.back}</a>
          <div class="header-title-group">
            <h1 class="header-title">${esc(meta.title)}</h1>
            <p class="header-subtitle">${esc(meta.subtitle)}</p>
          </div>
        </div>`
      : `<div class="header-left">
          <a class="brand-mark" href="dashboard.html">
            <img src="assets/wms-icon.svg" alt="WMS" style="width:38px;height:38px">
            <span class="brand-pill">WMS</span>
          </a>
        </div>`;

    const orderStrip = meta.scoped && order
      ? `<div class="order-strip">
          <div class="order-strip-info">
            <span class="order-strip-id tnum">${esc(order.id)}</span>
            <span class="${statusBadgeClass(order.status)}">${esc(order.status)}</span>
            <span class="order-strip-meta">· ${esc(order.customer)}</span>
          </div>
          <button type="button" id="open-order-switcher" class="strip-btn">Switch ▾</button>
        </div>`
      : "";

    const navOrderParam = order ? `?id=${encodeURIComponent(order.id)}` : "";

    frame.innerHTML = `
      <header class="app-header">
        ${headerLeft}
        <div class="header-actions">
          <a class="icon-btn" href="notifications.html" aria-label="Notifications">
            ${ICONS.bell}
            ${unreadCount ? `<span class="badge-dot tnum">${unreadCount > 9 ? "9+" : unreadCount}</span>` : ""}
          </a>
          <button type="button" id="open-drawer" class="icon-btn" aria-label="All screens & tools">
            ${ICONS.menu}
          </button>
        </div>
      </header>
      ${orderStrip}
      <main id="app-main" class="app-main"></main>
      <div id="sticky-cta-slot"></div>
      <nav class="bottom-nav" aria-label="Primary mobile navigation">
        <a class="nav-tab ${meta.rootTab === "home" ? "active" : ""}" href="dashboard.html">
          ${ICONS.home}<span>Home</span>
        </a>
        <a class="nav-tab ${meta.rootTab === "orders" ? "active" : ""}" href="orders.html">
          ${ICONS.orders}<span>Orders</span>
          ${activeOrdersCount ? `<span class="nav-tab-badge tnum">${activeOrdersCount}</span>` : ""}
        </a>
        <a class="nav-tab ${meta.rootTab === "picking" ? "active" : ""}" href="picking.html${navOrderParam}">
          ${ICONS.pick}<span>Pick</span>
        </a>
        <a class="nav-tab ${meta.rootTab === "scanner" ? "active" : ""}" href="scanner.html${navOrderParam}">
          ${ICONS.scan}<span>Scan</span>
        </a>
        <a class="nav-tab ${meta.rootTab === "profile" ? "active" : ""}" href="profile.html">
          ${ICONS.profile}<span>Profile</span>
        </a>
      </nav>
      <div id="drawer-sheet" class="sheet-backdrop" aria-hidden="true">
        <div class="sheet-panel" role="dialog" aria-label="Picker tools">
          <div class="sheet-handle"></div>
          <div class="row-between" style="margin-bottom:12px">
            <div>
              <strong style="font-size:15px">All Picker Tools</strong>
              <p class="muted" style="margin:2px 0 0;font-size:12px">${esc(session.name)} · ${esc(session.hub)}</p>
            </div>
            <button type="button" id="close-drawer" class="strip-btn">Close</button>
          </div>
          <div class="drawer-grid">
            ${DRAWER_LINKS.map(([href, label, iconKey, key]) => {
              const target = PAGE_META[key]?.scoped && order ? `${href}?id=${encodeURIComponent(order.id)}` : href;
              return `<a class="drawer-link ${page === key ? "active" : ""}" href="${target}">
                ${ICONS[iconKey] || ICONS.box}
                <span>${esc(label)}</span>
              </a>`;
            }).join("")}
          </div>
        </div>
      </div>
      <div id="switcher-sheet" class="sheet-backdrop" aria-hidden="true">
        <div class="sheet-panel" role="dialog" aria-label="Switch active order">
          <div class="sheet-handle"></div>
          <div class="row-between" style="margin-bottom:12px">
            <strong style="font-size:15px">Switch Active Order</strong>
            <button type="button" id="close-switcher" class="strip-btn">Close</button>
          </div>
          <div id="switcher-list" class="stack-sm"></div>
        </div>
      </div>
    `;

    const drawer = frame.querySelector("#drawer-sheet");
    const switcher = frame.querySelector("#switcher-sheet");

    frame.querySelector("#open-drawer")?.addEventListener("click", () => {
      openSheet(drawer);
    });
    frame.querySelector("#close-drawer")?.addEventListener("click", () => {
      closeSheet(drawer);
    });
    drawer?.addEventListener("click", (e) => {
      if (e.target === drawer) {
        closeSheet(drawer);
      }
    });
    drawer?.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", prepareSheetNavigation);
    });

    frame.querySelector("#open-order-switcher")?.addEventListener("click", () => {
      const current = Store.getOrder();
      const orders = Store.getOrders();
      frame.querySelector("#switcher-list").innerHTML = orders.map((o) => {
        const prog = Store.getOrderProgress(o);
        const isCurrent = current && current.id === o.id;
        return `<button type="button" class="barcode-chip ${isCurrent ? "active" : ""}" data-switch-order="${esc(o.id)}" style="${isCurrent ? "border-color:var(--accent);background:var(--accent-soft)" : ""}">
          <div>
            <div class="row-center">
              <strong class="tnum">${esc(o.id)}</strong>
              <span class="${statusBadgeClass(o.status)}">${esc(o.status)}</span>
            </div>
            <div class="muted" style="font-size:12px;margin-top:3px">${esc(o.customer)} · ${prog.pickedUnits}/${prog.totalUnits} units</div>
          </div>
          <span style="font-size:12px;font-weight:750;color:var(--accent)">${isCurrent ? "Active" : "Select"}</span>
        </button>`;
      }).join("");
      frame.querySelectorAll("[data-switch-order]").forEach((btn) => {
        btn.onclick = () => {
          const nextId = btn.dataset.switchOrder;
          Store.setActiveOrderId(nextId);
          prepareSheetNavigation();
          setSheetOpen(switcher, false);
          const url = new URL(location.href);
          url.searchParams.set("id", nextId);
          location.href = url.toString();
        };
      });
      openSheet(switcher);
    });

    frame.querySelector("#close-switcher")?.addEventListener("click", () => {
      closeSheet(switcher);
    });
    switcher?.addEventListener("click", (e) => {
      if (e.target === switcher) {
        closeSheet(switcher);
      }
    });
  }

  function updateHeaderBadges() {
    const unread = Store.getNotifications().filter((n) => n.unread).length;
    const bell = document.querySelector('a[href="notifications.html"]');
    if (bell) {
      let dot = bell.querySelector(".badge-dot");
      if (unread > 0) {
        if (!dot) {
          dot = document.createElement("span");
          dot.className = "badge-dot tnum";
          bell.append(dot);
        }
        dot.textContent = unread > 9 ? "9+" : String(unread);
      } else if (dot) {
        dot.remove();
      }
    }
    const m = Store.getMetrics();
    const activeOrdersCount = m.pendingCount + m.activeCount;
    const ordersTab = document.querySelector('.bottom-nav a[href="orders.html"]');
    if (ordersTab) {
      let badge = ordersTab.querySelector(".nav-tab-badge");
      if (activeOrdersCount > 0) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "nav-tab-badge tnum";
          ordersTab.append(badge);
        }
        badge.textContent = String(activeOrdersCount);
      } else if (badge) {
        badge.remove();
      }
    }
    const order = Store.getOrder();
    const stripStatus = document.querySelector(".order-strip .badge");
    if (stripStatus && order) {
      stripStatus.className = statusBadgeClass(order.status);
      stripStatus.textContent = order.status;
    }
  }

  function setStickyCta(html) {
    const slot = document.querySelector("#sticky-cta-slot");
    if (!slot) return;
    slot.innerHTML = html ? `<div class="sticky-cta">${html}</div>` : "";
  }

  // ---- PAGE RENDERERS ----

  function renderDashboard(main) {
    const orders = Store.getOrders();
    const metrics = Store.getMetrics();
    const onShift = Store.isOnShift();
    const activity = Store.getActivity().slice(0, 5);
    const focusOrder =
      orders.find((o) => ["Picking", "Packing", "Accepted"].includes(o.status)) ||
      orders.find((o) => o.status === "New") ||
      orders.find((o) => o.status === "Ready for pickup");

    let heroHtml = "";
    if (focusOrder) {
      const prog = Store.getOrderProgress(focusOrder);
      let ctaLabel = "Resume Picking";
      let ctaHref = `picking.html?id=${encodeURIComponent(focusOrder.id)}`;
      let actionAttr = "";
      if (focusOrder.status === "New") {
        ctaLabel = "Accept & Start Picking";
        actionAttr = `data-dash-accept="${esc(focusOrder.id)}"`;
      } else if (focusOrder.status === "Packing") {
        ctaLabel = "Finish Packing";
        ctaHref = `packing.html?id=${encodeURIComponent(focusOrder.id)}`;
      } else if (focusOrder.status === "Ready for pickup") {
        ctaLabel = "Proceed to Rider Handover";
        ctaHref = `handover.html?id=${encodeURIComponent(focusOrder.id)}`;
      }

      heroHtml = `
        <section class="hero-card">
          <div class="hero-eyebrow">
            <span>${focusOrder.status === "New" ? "Next Priority Order" : "Active Task"}</span>
            <span class="badge badge-dark">${esc(focusOrder.priority)}</span>
          </div>
          <h2 class="hero-title tnum">${esc(focusOrder.id)} · ${esc(focusOrder.customer)}</h2>
          <p class="hero-meta">${focusOrder.items.length} products (${prog.totalUnits} units) · ${esc(focusOrder.slot)} · ${esc(focusOrder.zone)}</p>
          <div class="row-between" style="font-size:12px;font-weight:700">
            <span>Progress: ${prog.pickedUnits}/${prog.totalUnits} units</span>
            <span class="tnum">${prog.pct}%</span>
          </div>
          <div class="hero-progress"><span style="width:${prog.pct}%"></span></div>
          <div class="btn-row">
            ${actionAttr
              ? `<button type="button" class="btn btn-white" ${actionAttr}>${ctaLabel}</button>`
              : `<a class="btn btn-white" href="${ctaHref}">${ctaLabel}</a>`}
            <a class="btn" style="background:rgba(255,255,255,0.16);border-color:rgba(255,255,255,0.28)" href="order-details.html?id=${encodeURIComponent(focusOrder.id)}">Order Details</a>
          </div>
        </section>
      `;
    } else {
      heroHtml = `
        <section class="hero-card">
          <div class="hero-eyebrow"><span>Queue Clear</span><span class="badge badge-dark">All Done</span></div>
          <h2 class="hero-title">All assigned orders dispatched!</h2>
          <p class="hero-meta">Simulate a new incoming customer order to continue testing the picking workflow.</p>
          <button type="button" id="dash-sim-order" class="btn btn-white btn-block">${ICONS.plus} Simulate New Order</button>
        </section>
      `;
    }

    main.innerHTML = `
      <div class="stack">
        <section class="shift-card">
          <div class="shift-info">
            <h2>Hi, ${esc(session.name)}</h2>
            <p>${esc(session.hub)}</p>
          </div>
          <button type="button" id="toggle-shift" class="shift-toggle ${onShift ? "online" : "break"}">
            <span class="pulse-dot"></span>
            ${onShift ? "On Shift" : "On Break"}
          </button>
        </section>

        ${heroHtml}

        <div class="kpi-grid">
          <a class="kpi-card" href="orders.html?filter=New">
            <span class="kpi-label">New Queue <span class="badge badge-accent">SLA</span></span>
            <strong class="kpi-val tnum">${metrics.pendingCount}</strong>
            <span class="kpi-sub">Waiting acceptance</span>
          </a>
          <a class="kpi-card" href="orders.html?filter=Active">
            <span class="kpi-label">In Progress <span class="badge badge-warning">Live</span></span>
            <strong class="kpi-val tnum">${metrics.activeCount}</strong>
            <span class="kpi-sub">Picking or packing</span>
          </a>
          <a class="kpi-card" href="orders.html?filter=Ready">
            <span class="kpi-label">Ready Pickup <span class="badge badge-success">Bay</span></span>
            <strong class="kpi-val tnum">${metrics.readyCount}</strong>
            <span class="kpi-sub">Awaiting rider OTP</span>
          </a>
          <a class="kpi-card" href="history.html">
            <span class="kpi-label">Handed Over <span class="badge badge-neutral">Today</span></span>
            <strong class="kpi-val tnum">${metrics.completedCount}</strong>
            <span class="kpi-sub">${metrics.pickedItems} items picked</span>
          </a>
        </div>

        <p class="section-label">Quick Store Tools</p>
        <div class="quick-grid">
          <a class="quick-tile" href="scanner.html">
            <span class="quick-icon">${ICONS.scan}</span>
            <span>Scan</span>
          </a>
          <a class="quick-tile" href="weight-entry.html">
            <span class="quick-icon">${ICONS.scale}</span>
            <span>Weigh</span>
          </a>
          <a class="quick-tile" href="out-of-stock.html">
            <span class="quick-icon">${ICONS.alert}</span>
            <span>Shortage</span>
          </a>
          <a class="quick-tile" href="handover.html">
            <span class="quick-icon">${ICONS.truck}</span>
            <span>Handover</span>
          </a>
        </div>

        <section class="card">
          <div class="card-title">
            <span>Recent Store Activity</span>
            <a href="performance.html" style="font-size:12px;color:var(--accent)">Metrics →</a>
          </div>
          <div>
            ${activity.length
              ? activity.map((a) => `
                <div class="feed-item">
                  <span class="feed-dot"></span>
                  <div style="flex:1;min-width:0">
                    <div style="font-size:13px;font-weight:650">${esc(a.text)}</div>
                    <div class="muted" style="font-size:11.5px;margin-top:2px">${relTime(a.time)}</div>
                  </div>
                </div>`).join("")
              : `<p class="muted" style="margin:0">No activity recorded yet.</p>`}
          </div>
        </section>
      </div>
    `;

    main.querySelector("#toggle-shift")?.addEventListener("click", () => {
      const online = Store.toggleShift();
      toast(online ? "Shift active — ready for assignments" : "Switched to On Break");
      renderDashboard(main);
    });

    main.querySelector("[data-dash-accept]")?.addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.dashAccept;
      Store.acceptOrder(id);
      location.href = `picking.html?id=${encodeURIComponent(id)}`;
    });

    main.querySelector("#dash-sim-order")?.addEventListener("click", () => {
      const created = Store.simulateNewOrder();
      toast(`Incoming order ${created.id} assigned!`);
      updateHeaderBadges();
      renderDashboard(main);
    });
  }

  function renderOrders(main) {
    const params = new URLSearchParams(location.search);
    let currentFilter = params.get("filter") || "All";
    let searchTerm = "";

    function drawList() {
      const all = Store.getOrders();
      const counts = {
        All: all.length,
        New: all.filter((o) => o.status === "New").length,
        Active: all.filter((o) => ["Accepted", "Picking", "Packing"].includes(o.status)).length,
        Ready: all.filter((o) => o.status === "Ready for pickup").length,
        Done: all.filter((o) => o.status === "Handed over").length
      };

      const filtered = all.filter((o) => {
        if (currentFilter === "New" && o.status !== "New") return false;
        if (currentFilter === "Active" && !["Accepted", "Picking", "Packing"].includes(o.status)) return false;
        if (currentFilter === "Ready" && o.status !== "Ready for pickup") return false;
        if (currentFilter === "Done" && o.status !== "Handed over") return false;
        if (searchTerm) {
          const hay = `${o.id} ${o.customer} ${o.items.map((i) => i.name + " " + i.sku).join(" ")}`.toLowerCase();
          if (!hay.includes(searchTerm)) return false;
        }
        return true;
      });

      const listEl = main.querySelector("#orders-list");
      const chipsEl = main.querySelector("#order-chips");

      chipsEl.innerHTML = ["All", "New", "Active", "Ready", "Done"].map((key) => `
        <button type="button" class="chip ${currentFilter === key ? "active" : ""}" data-filter="${key}">
          ${key === "Done" ? "Completed" : key} <span class="chip-count tnum">${counts[key]}</span>
        </button>
      `).join("");

      chipsEl.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.onclick = () => {
          currentFilter = btn.dataset.filter;
          drawList();
        };
      });

      if (!filtered.length) {
        listEl.innerHTML = `
          <div class="empty-state">
            ${ICONS.orders}
            <h3>No orders in "${esc(currentFilter)}"</h3>
            <p>Try another filter or simulate a new incoming order.</p>
            <button type="button" id="empty-sim" class="btn btn-soft btn-sm">${ICONS.plus} Simulate New Order</button>
          </div>
        `;
        listEl.querySelector("#empty-sim")?.addEventListener("click", () => {
          const created = Store.simulateNewOrder();
          currentFilter = "All";
          toast(`New order ${created.id} added!`);
          updateHeaderBadges();
          drawList();
        });
        return;
      }

      listEl.innerHTML = filtered.map((o) => {
        const prog = Store.getOrderProgress(o);
        const hasWeighted = o.items.some((i) => i.weighted);
        let primaryAction = `<a class="btn btn-sm" href="picking.html?id=${encodeURIComponent(o.id)}">Resume Picking</a>`;
        if (o.status === "New") {
          primaryAction = `<button type="button" class="btn btn-sm" data-accept="${esc(o.id)}">Accept Order</button>`;
        } else if (o.status === "Accepted") {
          primaryAction = `<a class="btn btn-sm" href="picking.html?id=${encodeURIComponent(o.id)}">Start Picking</a>`;
        } else if (o.status === "Packing") {
          primaryAction = `<a class="btn btn-sm" href="packing.html?id=${encodeURIComponent(o.id)}">Continue Packing</a>`;
        } else if (o.status === "Ready for pickup") {
          primaryAction = `<a class="btn btn-sm btn-success" href="handover.html?id=${encodeURIComponent(o.id)}">Rider Handover</a>`;
        } else if (o.status === "Handed over") {
          primaryAction = `<a class="btn btn-sm btn-secondary" href="completion.html?id=${encodeURIComponent(o.id)}">View Summary</a>`;
        }

        return `
          <article class="card stack-sm">
            <div class="row-between">
              <div class="row-center">
                <strong class="tnum" style="font-size:15.5px">${esc(o.id)}</strong>
                <span class="badge badge-neutral">${esc(o.priority)}</span>
              </div>
              <span class="${statusBadgeClass(o.status)}">${esc(o.status)}</span>
            </div>

            <div class="muted" style="font-size:13px">
              <strong style="color:var(--ink)">${esc(o.customer)}</strong> · ${o.items.length} products (${prog.totalUnits} units)
              ${hasWeighted ? " · Scale item" : ""}
            </div>

            <div>
              <div class="row-between" style="font-size:11.5px;margin-bottom:4px">
                <span class="muted">${esc(o.zone)} · ${esc(o.slot)}</span>
                <span class="tnum" style="font-weight:750">${prog.pickedUnits}/${prog.totalUnits} picked</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${prog.pct === 100 ? "done" : ""}" style="width:${prog.pct}%"></div>
              </div>
            </div>

            <div class="btn-row" style="margin-top:2px">
              <a class="btn btn-sm btn-secondary" href="order-details.html?id=${encodeURIComponent(o.id)}">Details</a>
              ${primaryAction}
            </div>
          </article>
        `;
      }).join("");

      listEl.querySelectorAll("[data-accept]").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.accept;
          Store.acceptOrder(id);
          toast(`Order ${id} accepted`);
          updateHeaderBadges();
          drawList();
        };
      });
    }

    main.innerHTML = `
      <div class="stack">
        <div class="search-wrap">
          ${ICONS.search}
          <input id="order-search" class="input" type="search" placeholder="Search order ID, customer, or product…">
        </div>
        <div id="order-chips" class="chip-row"></div>
        <div id="orders-list" class="stack"></div>
        <button type="button" id="sim-new-order" class="btn btn-soft btn-block">${ICONS.plus} Simulate New Incoming Order</button>
      </div>
    `;

    main.querySelector("#order-search").addEventListener("input", (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      drawList();
    });

    main.querySelector("#sim-new-order").addEventListener("click", () => {
      const created = Store.simulateNewOrder();
      currentFilter = "All";
      toast(`Assigned new order ${created.id}!`);
      updateHeaderBadges();
      drawList();
    });

    drawList();
  }

  function renderOrderDetails(main) {
    const o = Store.getOrder();
    if (!o) return;
    const prog = Store.getOrderProgress(o);
    const steps = ["New", "Accepted", "Picking", "Packing", "Ready for pickup"];
    const stepLabels = ["Assigned", "Accepted", "Picking", "Packing", "Ready"];
    const currentIndex = o.status === "Handed over" ? 5 : Math.max(0, steps.indexOf(o.status));
    const qId = encodeURIComponent(o.id);

    main.innerHTML = `
      <div class="stack">
        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <h2 class="tnum" style="margin:0;font-size:19px">${esc(o.id)}</h2>
              <p class="muted" style="margin:2px 0 0">${esc(o.priority)} · ${esc(o.slot)}</p>
            </div>
            <span class="${statusBadgeClass(o.status)}">${esc(o.status)}</span>
          </div>

          <div class="stepper">
            ${stepLabels.map((lbl, idx) => {
              const cls = idx < currentIndex ? "done" : idx === currentIndex ? "current" : "";
              return `<div class="step-node ${cls}">
                <span class="step-dot">${idx < currentIndex ? "✓" : idx + 1}</span>
                <span>${lbl}</span>
              </div>`;
            }).join("")}
          </div>
        </section>

        <section class="card stack-sm">
          <div class="card-title" style="margin-bottom:4px"><span>Customer & Rider Info</span><span class="badge badge-neutral">${esc(o.zone)}</span></div>
          <div class="row-between" style="font-size:13.5px">
            <span>Customer</span><strong>${esc(o.customer)}</strong>
          </div>
          <div class="row-between" style="font-size:13.5px">
            <span>Assigned Rider</span><strong>${esc(o.rider?.name || "Assigning…")} (${esc(o.rider?.bay || "Bay #1")})</strong>
          </div>
          <div class="row-between" style="font-size:13.5px">
            <span>Handover OTP</span><strong class="tnum" style="letter-spacing:0.12em;color:var(--accent-dark)">${esc(o.code)}</strong>
          </div>
        </section>

        <section class="card stack-sm">
          <div class="card-title" style="margin-bottom:2px">
            <span>Items Manifest (${o.items.length})</span>
            <span class="tnum muted" style="font-size:12px">${prog.pickedUnits}/${prog.totalUnits} picked</span>
          </div>
          ${o.items.map((item) => {
            let pill = `<span class="badge badge-neutral">Pending</span>`;
            if (item.outOfStock && item.substitution?.status === "approved") {
              pill = `<span class="badge badge-info">Subbed ✓</span>`;
            } else if (item.outOfStock) {
              pill = `<span class="badge badge-danger">Out of Stock</span>`;
            } else if (item.packed) {
              pill = `<span class="badge badge-success">Packed</span>`;
            } else if (item.picked) {
              pill = `<span class="badge badge-success">Picked</span>`;
            }
            return `
              <div class="feed-item" style="align-items:center">
                ${thumbHtml(item)}
                <div style="flex:1;min-width:0">
                  <div style="font-size:13.5px;font-weight:750">${esc(item.name)}</div>
                  <div class="muted" style="font-size:12px">${esc(item.size)} · Qty ${item.qty} · ${esc(item.aisle)}</div>
                  ${item.substitution?.name ? `<div style="font-size:11.5px;color:var(--info);font-weight:700">Sub: ${esc(item.substitution.name)} (${esc(item.substitution.status)})</div>` : ""}
                  ${item.actualWeightKg ? `<div style="font-size:11.5px;color:var(--success);font-weight:700">Weighed: ${item.actualWeightKg.toFixed(3)} kg</div>` : ""}
                </div>
                ${pill}
              </div>
            `;
          }).join("")}
        </section>

        <p class="section-label">Order Workflow Actions</p>
        <div class="quick-grid" style="grid-template-columns:repeat(3,1fr)">
          <a class="quick-tile" href="picking.html?id=${qId}"><span class="quick-icon">${ICONS.pick}</span><span>Picking</span></a>
          <a class="quick-tile" href="scanner.html?id=${qId}"><span class="quick-icon">${ICONS.scan}</span><span>Scan</span></a>
          <a class="quick-tile" href="verification.html?id=${qId}"><span class="quick-icon">${ICONS.shield}</span><span>QC Verify</span></a>
          <a class="quick-tile" href="weight-entry.html?id=${qId}"><span class="quick-icon">${ICONS.scale}</span><span>Weight</span></a>
          <a class="quick-tile" href="out-of-stock.html?id=${qId}"><span class="quick-icon">${ICONS.alert}</span><span>Out of Stock</span></a>
          <a class="quick-tile" href="substitution.html?id=${qId}"><span class="quick-icon">${ICONS.swap}</span><span>Substitute</span></a>
          <a class="quick-tile" href="packing.html?id=${qId}"><span class="quick-icon">${ICONS.box}</span><span>Packing</span></a>
          <a class="quick-tile" href="completion.html?id=${qId}"><span class="quick-icon">${ICONS.checkCircle}</span><span>Complete</span></a>
          <a class="quick-tile" href="handover.html?id=${qId}"><span class="quick-icon">${ICONS.truck}</span><span>Handover</span></a>
        </div>
      </div>
    `;

    if (o.status === "New") {
      setStickyCta(`<button type="button" id="od-accept" class="btn btn-block">Accept Order & Start Picking</button>`);
      document.querySelector("#od-accept").onclick = () => {
        Store.acceptOrder(o.id);
        location.href = `picking.html?id=${qId}`;
      };
    } else if (o.status === "Ready for pickup") {
      setStickyCta(`<a class="btn btn-success btn-block" href="handover.html?id=${qId}">Go to Rider Handover</a>`);
    } else if (o.status !== "Handed over") {
      setStickyCta(`<a class="btn btn-block" href="picking.html?id=${qId}">Open Picking Screen</a>`);
    } else {
      setStickyCta("");
    }
  }

  function renderPicking(main) {
    const o = Store.getOrder();
    if (!o) return;
    const prog = Store.getOrderProgress(o);
    const qId = encodeURIComponent(o.id);
    const sorted = [...o.items].sort((a, b) => a.aisle.localeCompare(b.aisle));

    main.innerHTML = `
      <div class="stack">
        <section class="card card-compact stack-sm">
          <div class="row-between">
            <div>
              <strong style="font-size:14px">Picking Progress</strong>
              <p class="muted" style="margin:2px 0 0;font-size:12px">${prog.resolvedLines} of ${prog.totalLines} lines resolved · ${prog.pickedUnits}/${prog.totalUnits} units</p>
            </div>
            <a class="btn btn-sm btn-soft" href="scanner.html?id=${qId}">${ICONS.scan} Scan</a>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${prog.pct === 100 ? "done" : ""}" style="width:${prog.pct}%"></div>
          </div>
        </section>

        ${sorted.map((item) => {
          const isOos = item.outOfStock && item.substitution?.status !== "approved";
          const isSubApproved = item.substitution?.status === "approved";
          const cardCls = isOos ? "is-oos" : item.picked ? "is-picked" : "";
          const badge = isOos
            ? `<span class="badge badge-danger">Out of Stock</span>`
            : isSubApproved
              ? `<span class="badge badge-info">Substituted ✓</span>`
              : item.picked
                ? `<span class="badge badge-success">Picked ✓</span>`
                : `<span class="badge badge-warning">Pending</span>`;

          return `
            <article class="item-card ${cardCls}" data-item-id="${esc(item.id)}">
              <div class="item-top">
                ${thumbHtml(item)}
                <div class="item-body">
                  <div class="row-between" style="align-items:flex-start">
                    <h3 class="item-name">${esc(item.name)}</h3>
                    ${badge}
                  </div>
                  <p class="item-sub tnum">${esc(item.size)} · SKU ${esc(item.sku)} · Barcode ${esc(item.barcode)}</p>
                  <div class="row-center" style="flex-wrap:wrap">
                    <span class="aisle-pill">${esc(item.aisle)}</span>
                    ${item.weighted ? `<span class="aisle-pill" style="background:var(--info-bg);color:var(--info)">${item.actualWeightKg ? `${item.actualWeightKg.toFixed(3)} kg` : `Scale · ~${item.expectedWeightKg} kg`}</span>` : ""}
                    ${item.scanVerified ? `<span class="aisle-pill" style="background:var(--success-bg);color:var(--success)">Scan Verified</span>` : ""}
                  </div>
                  ${isSubApproved ? `<p style="margin:6px 0 0;font-size:12px;color:var(--info);font-weight:700">Approved swap: ${esc(item.substitution.name)}</p>` : ""}
                </div>
              </div>

              <div class="item-controls">
                <div class="qty-stepper">
                  <button type="button" class="qty-btn" data-qty-delta="-1" data-item="${esc(item.id)}" ${item.pickedQty <= 0 || isOos ? "disabled" : ""}>−</button>
                  <span class="qty-readout tnum">${item.pickedQty}/${item.qty}</span>
                  <button type="button" class="qty-btn" data-qty-delta="1" data-item="${esc(item.id)}" ${item.pickedQty >= item.qty || isOos ? "disabled" : ""}>+</button>
                </div>

                <div class="row-center" style="flex-wrap:wrap;justify-content:flex-end">
                  ${item.weighted ? `<a class="btn btn-sm btn-soft" href="weight-entry.html?id=${qId}&item=${encodeURIComponent(item.id)}">Weigh</a>` : ""}
                  ${isOos
                    ? `<a class="btn btn-sm btn-soft" href="substitution.html?id=${qId}&item=${encodeURIComponent(item.id)}">Substitute</a>
                       <button type="button" class="btn btn-sm btn-secondary" data-undo-oos="${esc(item.id)}">Found</button>`
                    : `<a class="btn btn-sm btn-danger-soft" href="out-of-stock.html?id=${qId}&item=${encodeURIComponent(item.id)}">OOS</a>
                       <button type="button" class="btn btn-sm ${item.picked ? "btn-secondary" : ""}" data-toggle-pick="${esc(item.id)}">${item.picked ? "Unpick" : "Pick"}</button>`}
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;

    main.querySelectorAll("[data-qty-delta]").forEach((btn) => {
      btn.onclick = () => {
        const itemId = btn.dataset.item;
        const item = o.items.find((i) => i.id === itemId);
        if (!item) return;
        Store.setItemPickedQty(o.id, itemId, item.pickedQty + Number(btn.dataset.qtyDelta));
        updateHeaderBadges();
        renderPicking(main);
      };
    });

    main.querySelectorAll("[data-toggle-pick]").forEach((btn) => {
      btn.onclick = () => {
        const itemId = btn.dataset.togglePick;
        const item = o.items.find((i) => i.id === itemId);
        if (!item) return;
        Store.setItemPickedQty(o.id, itemId, item.picked ? 0 : item.qty);
        toast(item.picked ? `Unmarked ${item.name}` : `Picked ${item.name}`);
        updateHeaderBadges();
        renderPicking(main);
      };
    });

    main.querySelectorAll("[data-undo-oos]").forEach((btn) => {
      btn.onclick = () => {
        Store.clearOutOfStock(o.id, btn.dataset.undoOos);
        toast("Stock restored — item ready to pick");
        renderPicking(main);
      };
    });

    const allResolved = prog.resolvedLines === prog.totalLines;
    if (o.status === "Handed over") {
      setStickyCta(`<a class="btn btn-secondary btn-block" href="completion.html?id=${qId}">Order Already Handed Over · View Summary</a>`);
    } else if (allResolved) {
      setStickyCta(`
        <div class="btn-row">
          <a class="btn btn-secondary" href="verification.html?id=${qId}">QC Verify</a>
          <a class="btn btn-success" href="packing.html?id=${qId}">Proceed to Packing →</a>
        </div>
      `);
    } else {
      setStickyCta(`<button type="button" id="pick-next-hint" class="btn btn-soft btn-block">Pick or flag remaining ${prog.totalLines - prog.resolvedLines} item(s) to pack</button>`);
      document.querySelector("#pick-next-hint")?.addEventListener("click", () => {
        const nextPending = main.querySelector(".item-card:not(.is-picked):not(.is-oos)");
        if (nextPending) {
          nextPending.scrollIntoView({ behavior: "smooth", block: "center" });
          toast("Scrolled to next pending item");
        }
      });
    }
  }

  function renderScanner(main) {
    const o = Store.getOrder();
    if (!o) return;
    const qId = encodeURIComponent(o.id);

    main.innerHTML = `
      <div class="stack">
        <div class="scanner-box">
          <video id="scanner-video" autoplay playsinline muted></video>
          <div class="scanner-reticle"><div class="scanner-laser"></div></div>
          <div id="scan-status" class="scanner-overlay-msg">Requesting camera access…</div>
        </div>
        <div id="scan-result" class="muted tnum" aria-live="polite">Last scanned barcode: —</div>

        <div class="btn-row">
          <button type="button" id="btn-cam-start" class="btn">${ICONS.scan} Start Scanner</button>
          <button type="button" id="btn-cam-stop" class="btn btn-secondary" disabled>Stop Scanner</button>
          <button type="button" id="btn-cam-again" class="btn btn-soft" hidden>Scan Again</button>
        </div>

        <section class="card stack-sm">
          <div class="card-title" style="margin-bottom:2px"><span>Manual Barcode / SKU Entry</span></div>
          <form id="manual-scan-form" class="row-center">
            <input id="manual-code" name="code" class="input tnum" type="text" inputmode="numeric" placeholder="e.g. 8901234567890" required style="flex:1">
            <button type="submit" class="btn">Verify</button>
          </form>
          <div id="scan-feedback"></div>
        </section>

        <section class="card stack-sm">
          <div class="card-title" style="margin-bottom:2px">
            <span>Tap-to-Scan Order Barcodes</span>
            <span class="muted" style="font-size:11.5px">Quick simulator</span>
          </div>
          <div id="scan-chips" class="stack-sm"></div>
        </section>
      </div>
    `;

    const statusEl = main.querySelector("#scan-status");
    const resultEl = main.querySelector("#scan-result");
    const feedbackEl = main.querySelector("#scan-feedback");
    const chipsEl = main.querySelector("#scan-chips");
    const videoEl = main.querySelector("#scanner-video");
    const startButton = main.querySelector("#btn-cam-start");
    const stopButton = main.querySelector("#btn-cam-stop");
    const againButton = main.querySelector("#btn-cam-again");

    function setScannerError(error) {
      stopCamera();
      const name = error?.name || "";
      let message = error?.message || "The scanner could not start.";
      if (!window.isSecureContext && location.protocol !== "capacitor:") {
        message = "Camera access requires a secure HTTPS connection (or the Picker Android app).";
      } else if (name === "NotAllowedError" || name === "SecurityError") {
        message = "Camera permission was denied. Allow camera access in your browser or Android app settings, then try again.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        message = "No camera is available on this device.";
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        message = "The camera is unavailable or already being used by another app.";
      } else if (name === "OverconstrainedError") {
        message = "No camera is available with the requested settings.";
      }
      statusEl.textContent = message;
      feedbackEl.innerHTML = `<div class="inline-feedback warning">${esc(message)}</div>`;
      startButton.disabled = false;
      stopButton.disabled = true;
      againButton.hidden = true;
    }

    function renderChips() {
      const latestOrder = Store.getOrder(o.id);
      chipsEl.innerHTML = latestOrder.items.map((item) => `
        <button type="button" class="barcode-chip ${item.picked ? "done" : ""}" data-sim-code="${esc(item.barcode)}">
          <div>
            <div style="font-size:13.5px;font-weight:750">${esc(item.name)}</div>
            <div class="muted tnum" style="font-size:11.5px">Barcode: ${esc(item.barcode)} · ${item.pickedQty}/${item.qty}</div>
          </div>
          <span class="${item.picked ? "badge badge-success" : "badge badge-accent"}">${item.picked ? "Verified ✓" : "Tap to Scan"}</span>
        </button>
      `).join("");

      chipsEl.querySelectorAll("[data-sim-code]").forEach((btn) => {
        btn.onclick = () => handleCode(btn.dataset.simCode);
      });
    }

    function handleCode(code) {
      const res = Store.verifyBarcode(o.id, code);
      statusEl.textContent = res.message;
      feedbackEl.innerHTML = `<div class="inline-feedback ${res.ok ? "success" : "error"}">${esc(res.message)}</div>`;
      toast(res.message, res.ok ? "success" : "error");
      updateHeaderBadges();
      renderChips();
      if (res.ok && Store.getPrefs().autoAdvance) {
        const latest = Store.getOrder(o.id);
        const prog = Store.getOrderProgress(latest);
        if (prog.resolvedLines === prog.totalLines) {
          toast("All order items verified! Ready to pack.", "success");
        }
      }
      return res;
    }

    main.querySelector("#manual-scan-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = main.querySelector("#manual-code");
      handleCode(input.value);
      input.value = "";
    });

    stopButton.onclick = () => {
      stopCamera();
      statusEl.textContent = "Camera stopped.";
      startButton.disabled = false;
      stopButton.disabled = true;
      againButton.hidden = false;
    };

    async function startScanner() {
      stopCamera();
      const thisSession = cameraSessionId;
      feedbackEl.innerHTML = "";
      resultEl.textContent = "Last scanned barcode: —";
      statusEl.textContent = "Requesting camera access…";
      startButton.disabled = true;
      stopButton.disabled = true;
      againButton.hidden = true;
      try {
        if (!window.isSecureContext && location.protocol !== "capacitor:") {
          throw new Error("Camera access requires HTTPS (or the Picker Android app).");
        }
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("This browser does not provide camera access. Open the app over HTTPS in Android Chrome or the Picker app.");
        }
        if (!window.ZXingBrowser?.BrowserMultiFormatReader) {
          throw new Error("The barcode scanning library did not load. Check the app files and reload the scanner.");
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
        if (thisSession !== cameraSessionId) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        activeStream = stream;
        videoEl.srcObject = activeStream;
        const reader = new window.ZXingBrowser.BrowserMultiFormatReader();
        const { BarcodeFormat } = window.ZXingBrowser;
        reader.possibleFormats = [
          BarcodeFormat.EAN_13,
          BarcodeFormat.EAN_8,
          BarcodeFormat.UPC_A,
          BarcodeFormat.UPC_E,
          BarcodeFormat.CODE_128
        ];
        let lastScannedCode = null;
        const controls = await reader.decodeFromVideoElement(videoEl, (result, error, scanControls) => {
          if (thisSession !== cameraSessionId || !activeStream) return;
          if (result) {
            const code = result.getText();
            if (code === lastScannedCode) return;
            lastScannedCode = code;
            const format = result.getBarcodeFormat();
            resultEl.textContent = `Scanned barcode (${format}): ${code}`;
            const verification = handleCode(code);
            if (verification.ok) {
              scanControls.stop();
              stopCamera();
              statusEl.textContent = `Scanner stopped · Detected ${code}`;
              startButton.disabled = false;
              againButton.hidden = false;
            } else {
              statusEl.textContent = `Barcode read: ${code} · Not on this order. Move it out of frame to scan another.`;
            }
            return;
          }
          if (error?.constructor?.kind === "NotFoundException") lastScannedCode = null;
          if (error && !["NotFoundException", "ChecksumException", "FormatException"].includes(error.constructor?.kind)) {
            scanControls.stop();
            setScannerError(error);
          }
        });
        if (thisSession !== cameraSessionId) {
          controls.stop();
          return;
        }
        activeScanControls = controls;
        statusEl.textContent = "Camera active · Align barcode inside frame";
        stopButton.disabled = false;
        stream.getVideoTracks().forEach((track) => {
          track.addEventListener("ended", () => {
            if (thisSession === cameraSessionId) setScannerError(new Error("The camera stream ended unexpectedly."));
          }, { once: true });
        });
      } catch (err) {
        if (thisSession === cameraSessionId) setScannerError(err);
      }
    }

    startButton.onclick = startScanner;
    againButton.onclick = startScanner;
    restartScannerOnPageShow = startScanner;

    renderChips();
    setStickyCta(`<a class="btn btn-secondary btn-block" href="picking.html?id=${qId}">Back to Picking List</a>`);
    startScanner();
  }

  function renderVerification(main) {
    const o = Store.getOrder();
    if (!o) return;
    const qId = encodeURIComponent(o.id);
    const verifiedCount = o.items.filter((i) => i.verified || (i.outOfStock && i.substitution?.status !== "approved")).length;

    main.innerHTML = `
      <div class="stack">
        <section class="card card-compact row-between">
          <div>
            <strong style="font-size:14.5px">4-Point QC Inspection</strong>
            <p class="muted" style="margin:2px 0 0;font-size:12px">${verifiedCount} of ${o.items.length} items QC cleared</p>
          </div>
          <button type="button" id="verify-all-btn" class="btn btn-sm btn-soft">Verify All</button>
        </section>

        ${o.items.map((item) => {
          const skipped = item.outOfStock && item.substitution?.status !== "approved";
          return `
            <article class="item-card ${item.verified ? "is-picked" : skipped ? "is-oos" : ""}">
              <div class="item-top">
                ${thumbHtml(item)}
                <div class="item-body">
                  <div class="row-between">
                    <h3 class="item-name">${esc(item.name)}</h3>
                    <span class="badge ${item.verified ? "badge-success" : skipped ? "badge-danger" : "badge-warning"}">${skipped ? "Short/Skipped" : item.verified ? "QC Passed" : "Needs Check"}</span>
                  </div>
                  <p class="item-sub tnum">Qty ${item.qty} · SKU ${esc(item.sku)}</p>
                </div>
              </div>

              ${skipped
                ? `<p class="muted" style="margin:0;font-size:12.5px">Logged out of stock (${esc(item.shortageReason)}). <a href="substitution.html?id=${qId}&item=${encodeURIComponent(item.id)}" style="color:var(--accent);font-weight:700">Handle substitution →</a></p>`
                : `<div class="reason-grid">
                    ${[
                      ["barcodeMatch", "Barcode Match"],
                      ["qtyMatch", `Qty (${item.qty}) Exact`],
                      ["expiryOk", "Fresh / Expiry OK"],
                      ["packIntact", "Seal Intact"]
                    ].map(([field, label]) => `
                      <label class="reason-pill ${item.qc[field] ? "selected" : ""}" style="display:flex;align-items:center;gap:6px;justify-content:center">
                        <input type="checkbox" data-qc-item="${esc(item.id)}" data-qc-field="${field}" ${item.qc[field] ? "checked" : ""} style="accent-color:var(--accent)">
                        <span>${label}</span>
                      </label>
                    `).join("")}
                  </div>`}
            </article>
          `;
        }).join("")}
      </div>
    `;

    main.querySelector("#verify-all-btn").onclick = () => {
      Store.verifyAllOrderItems(o.id);
      toast("All available items QC verified!", "success");
      updateHeaderBadges();
      renderVerification(main);
    };

    main.querySelectorAll("[data-qc-item]").forEach((cb) => {
      cb.onchange = () => {
        Store.updateItemQC(o.id, cb.dataset.qcItem, { [cb.dataset.qcField]: cb.checked });
        renderVerification(main);
      };
    });

    setStickyCta(`<a class="btn btn-block" href="packing.html?id=${qId}">Proceed to Packing & Seal →</a>`);
  }

  function renderOutOfStock(main) {
    const o = Store.getOrder();
    if (!o) return;
    const params = new URLSearchParams(location.search);
    const requestedItemId = params.get("item");
    let selectedItemId = (requestedItemId && o.items.some((i) => i.id === requestedItemId) ? requestedItemId : null) ||
      o.items.find((i) => !i.picked)?.id ||
      o.items[0]?.id;

    let selectedReason = "Shelf Empty";
    const reasons = ["Shelf Empty", "Damaged Pack", "Near Expiry", "Inventory Mismatch"];

    function draw() {
      const latest = Store.getOrder(o.id);
      const item = latest.items.find((i) => i.id === selectedItemId) || latest.items[0];
      const maxQty = item ? item.qty : 1;
      const shortages = latest.items.filter((i) => i.outOfStock);

      main.innerHTML = `
        <div class="stack">
          <form id="oos-form" class="card stack">
            <h2 class="card-title" style="margin:0">Report Unavailable Item</h2>

            <div class="field">
              <label for="oos-item">Select Product</label>
              <select id="oos-item" name="itemId" class="select">
                ${latest.items.map((i) => `<option value="${esc(i.id)}" ${i.id === selectedItemId ? "selected" : ""}>${esc(i.name)} (Ordered ${i.qty} · ${esc(i.aisle)})</option>`).join("")}
              </select>
            </div>

            <div class="field">
              <label for="oos-qty">Unavailable Quantity (Max ${maxQty})</label>
              <input id="oos-qty" name="quantity" class="input tnum" type="number" min="1" max="${maxQty}" value="${item?.unavailableQty || maxQty}" required>
            </div>

            <div class="field">
              <label>Shortage Reason</label>
              <div class="reason-grid">
                ${reasons.map((r) => `<button type="button" class="reason-pill ${selectedReason === r ? "selected" : ""}" data-reason="${esc(r)}">${esc(r)}</button>`).join("")}
              </div>
            </div>

            <div class="field">
              <label for="oos-note">Bin / Shelf Note (Optional)</label>
              <textarea id="oos-note" name="note" class="textarea" placeholder="e.g. Checked backstock crate, empty till morning restock">${esc(item?.shortageNote || "")}</textarea>
            </div>

            <div class="stack-sm">
              <button type="submit" data-mode="sub" class="btn btn-block">Log Shortage & Suggest Substitute →</button>
              <button type="button" id="oos-skip-only" class="btn btn-secondary btn-block">Mark Out of Stock & Skip Item</button>
            </div>
          </form>

          <section class="card stack-sm">
            <div class="card-title" style="margin:0"><span>Logged Shortages (${shortages.length})</span></div>
            ${shortages.length
              ? shortages.map((s) => `
                <div class="feed-item" style="align-items:center">
                  <div style="flex:1;min-width:0">
                    <div style="font-size:13.5px;font-weight:750">${esc(s.name)} · Short ${s.unavailableQty}</div>
                    <div class="muted" style="font-size:12px">${esc(s.shortageReason)}${s.shortageNote ? ` — ${esc(s.shortageNote)}` : ""}</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-secondary" data-restore="${esc(s.id)}">Found</button>
                </div>
              `).join("")
              : `<p class="muted" style="margin:0">No shortages logged on ${esc(latest.id)}.</p>`}
          </section>
        </div>
      `;

      main.querySelector("#oos-item").onchange = (e) => {
        selectedItemId = e.target.value;
        draw();
      };

      main.querySelectorAll("[data-reason]").forEach((btn) => {
        btn.onclick = () => {
          selectedReason = btn.dataset.reason;
          draw();
        };
      });

      main.querySelector("#oos-form").onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        Store.reportOutOfStock(latest.id, selectedItemId, fd.get("quantity"), selectedReason, fd.get("note"));
        toast("Shortage logged — pick a substitute", "success");
        location.href = `substitution.html?id=${encodeURIComponent(latest.id)}&item=${encodeURIComponent(selectedItemId)}`;
      };

      main.querySelector("#oos-skip-only").onclick = () => {
        const qty = main.querySelector("#oos-qty").value;
        const note = main.querySelector("#oos-note").value;
        Store.reportOutOfStock(latest.id, selectedItemId, qty, selectedReason, note);
        toast("Item marked out of stock & skipped");
        updateHeaderBadges();
        draw();
      };

      main.querySelectorAll("[data-restore]").forEach((btn) => {
        btn.onclick = () => {
          Store.clearOutOfStock(latest.id, btn.dataset.restore);
          toast("Item restored to pick list");
          draw();
        };
      });
    }

    draw();
    setStickyCta(`<a class="btn btn-secondary btn-block" href="picking.html?id=${encodeURIComponent(o.id)}">Back to Picking Screen</a>`);
  }

  function renderSubstitution(main) {
    const o = Store.getOrder();
    if (!o) return;
    const params = new URLSearchParams(location.search);
    const reqItem = params.get("item");
    let selectedItemId = (reqItem && o.items.some((i) => i.id === reqItem) ? reqItem : null) ||
      o.items.find((i) => i.outOfStock)?.id ||
      o.items[0]?.id;

    function draw() {
      const latest = Store.getOrder(o.id);
      const item = latest.items.find((i) => i.id === selectedItemId) || latest.items[0];
      const sub = item?.substitution;
      const lowerName = (item?.name || "").toLowerCase();
      const suggestions = [...Store.CATALOG_SUBSTITUTES].sort((a, b) => {
        const score = (x) => {
          const xn = x.name.toLowerCase();
          if (lowerName.includes("rice") && xn.includes("rice")) return 2;
          if ((lowerName.includes("coke") || lowerName.includes("brew")) && x.category === "Cafe") return 2;
          if ((lowerName.includes("onion") || lowerName.includes("orange")) && x.category === "Fresh") return 2;
          if (lowerName.includes("wash") && x.category === "Beauty") return 2;
          if (lowerName.includes("chataka") && x.category === "Packaged Food") return 2;
          return 0;
        };
        return score(b) - score(a);
      }).slice(0, 4);

      main.innerHTML = `
        <div class="stack">
          <section class="card stack-sm">
            <div class="field">
              <label for="sub-item">Item Needing Replacement</label>
              <select id="sub-item" class="select">
                ${latest.items.map((i) => `<option value="${esc(i.id)}" ${i.id === selectedItemId ? "selected" : ""}>${esc(i.name)} (₹${i.price})${i.outOfStock ? " · OOS" : ""}</option>`).join("")}
              </select>
            </div>
            ${sub ? `
              <div class="inline-feedback ${sub.status === "approved" ? "success" : sub.status === "declined" ? "error" : "warning"}">
                Suggested: <strong>${esc(sub.name)}</strong> (${sub.delta >= 0 ? `+₹${sub.delta}` : `-₹${Math.abs(sub.delta)}`}) · Status: <strong>${esc(sub.status.toUpperCase())}</strong>
              </div>
              ${sub.status === "pending" ? `
                <div class="btn-row">
                  <button type="button" id="sim-approve" class="btn btn-sm btn-success">Simulate Customer Approve</button>
                  <button type="button" id="sim-decline" class="btn btn-sm btn-danger-soft">Simulate Decline</button>
                </div>
              ` : ""}
            ` : `<p class="muted" style="margin:0;font-size:12.5px">Choose a similar Sameep catalog product or enter a custom item below.</p>`}
          </section>

          <p class="section-label">Recommended Store Replacements</p>
          <div class="stack-sm">
            ${suggestions.map((alt, idx) => {
              const delta = alt.price - (item?.price || 0);
              const deltaStr = delta === 0 ? "Same price" : delta > 0 ? `+₹${delta}` : `-₹${Math.abs(delta)}`;
              return `
                <article class="card card-compact row-between">
                  <div class="row-center" style="min-width:0">
                    ${thumbHtml(alt)}
                    <div style="min-width:0">
                      <div style="font-size:13.5px;font-weight:750">${esc(alt.name)}</div>
                      <div class="muted tnum" style="font-size:12px">${esc(alt.size)} · ₹${alt.price} (${deltaStr})</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-sm btn-soft" data-pick-alt="${idx}">Select</button>
                </article>
              `;
            }).join("")}
          </div>

          <form id="custom-sub-form" class="card stack-sm">
            <h2 class="card-title" style="margin:0">Custom Substitution</h2>
            <div class="field">
              <label for="rep-name">Replacement Product Name</label>
              <input id="rep-name" name="replacement" class="input" placeholder="e.g. Organic Brown Rice 5 kg" required>
            </div>
            <div class="field">
              <label for="rep-price">Unit Price (₹)</label>
              <input id="rep-price" name="price" class="input tnum" type="number" min="1" value="${item?.price || 100}" required>
            </div>
            <button type="submit" class="btn btn-block">Send Substitution Request</button>
          </form>
        </div>
      `;

      main.querySelector("#sub-item").onchange = (e) => {
        selectedItemId = e.target.value;
        draw();
      };

      main.querySelectorAll("[data-pick-alt]").forEach((btn) => {
        btn.onclick = () => {
          const alt = suggestions[Number(btn.dataset.pickAlt)];
          Store.proposeSubstitution(latest.id, selectedItemId, alt);
          toast(`Suggested ${alt.name} — awaiting customer approval`);
          draw();
        };
      });

      main.querySelector("#custom-sub-form").onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        Store.proposeSubstitution(latest.id, selectedItemId, {
          name: fd.get("replacement"),
          price: fd.get("price")
        });
        toast("Custom substitute sent for approval");
        draw();
      };

      main.querySelector("#sim-approve")?.addEventListener("click", () => {
        Store.resolveSubstitution(latest.id, selectedItemId, "approved");
        toast("Customer approved substitute — item marked picked!", "success");
        updateHeaderBadges();
        draw();
      });

      main.querySelector("#sim-decline")?.addEventListener("click", () => {
        Store.resolveSubstitution(latest.id, selectedItemId, "declined");
        toast("Customer declined substitute — item kept short");
        updateHeaderBadges();
        draw();
      });
    }

    draw();
    setStickyCta(`<a class="btn btn-secondary btn-block" href="picking.html?id=${encodeURIComponent(o.id)}">Back to Picking Screen</a>`);
  }

  function renderWeightEntry(main) {
    const o = Store.getOrder();
    if (!o) return;
    const params = new URLSearchParams(location.search);
    const reqItem = params.get("item");
    let selectedItemId = (reqItem && o.items.some((i) => i.id === reqItem) ? reqItem : null) ||
      o.items.find((i) => i.weighted)?.id ||
      o.items[0]?.id;

    function draw() {
      const latest = Store.getOrder(o.id);
      const item = latest.items.find((i) => i.id === selectedItemId) || latest.items[0];
      const expected = item?.expectedWeightKg || 1.0;
      const initialActual = item?.actualWeightKg ?? expected;

      main.innerHTML = `
        <div class="stack">
          <form id="weight-form" class="card stack">
            <div class="field">
              <label for="weight-item">Product to Weigh</label>
              <select id="weight-item" class="select">
                ${latest.items.map((i) => `<option value="${esc(i.id)}" ${i.id === selectedItemId ? "selected" : ""}>${esc(i.name)} (${esc(i.size)})${i.weighted ? " · Scale Item" : ""}</option>`).join("")}
              </select>
            </div>

            <div class="kpi-grid">
              <div class="card card-compact" style="background:var(--surface-alt);box-shadow:none">
                <span class="muted" style="font-size:11.5px;font-weight:700">Expected Weight</span>
                <div class="tnum" style="font-size:20px;font-weight:800;margin-top:2px">${expected.toFixed(3)} kg</div>
              </div>
              <div class="card card-compact" style="background:var(--surface-alt);box-shadow:none">
                <span class="muted" style="font-size:11.5px;font-weight:700">Base Price</span>
                <div class="tnum" style="font-size:20px;font-weight:800;margin-top:2px">₹${item.price}</div>
              </div>
            </div>

            <div class="field">
              <label for="actual-kg">Actual Scale Weight (kg)</label>
              <input id="actual-kg" name="actual" class="input tnum" type="number" min="0.01" step="0.001" value="${initialActual.toFixed(3)}" inputmode="decimal" required style="font-size:20px;font-weight:800;text-align:center">
              <div class="chip-row" style="margin-top:4px">
                <button type="button" class="chip" data-nudge="-0.05">−0.05 kg</button>
                <button type="button" class="chip" data-nudge="0">Exact (${expected.toFixed(2)} kg)</button>
                <button type="button" class="chip" data-nudge="0.05">+0.05 kg</button>
                <button type="button" class="chip" data-nudge="0.10">+0.10 kg</button>
              </div>
            </div>

            <div id="weight-live-box" class="inline-feedback success"></div>
            <button type="submit" class="btn btn-block">Save Weight & Mark Verified</button>
          </form>

          <section class="card stack-sm">
            <div class="card-title" style="margin:0"><span>Weighed Items on ${esc(latest.id)}</span></div>
            ${latest.items.filter((i) => i.weighted || i.actualWeightKg).map((w) => `
              <div class="feed-item" style="align-items:center">
                <div style="flex:1">
                  <div style="font-size:13.5px;font-weight:750">${esc(w.name)}</div>
                  <div class="muted tnum" style="font-size:12px">Target ${Number(w.expectedWeightKg || 1).toFixed(3)} kg</div>
                </div>
                ${w.actualWeightKg
                  ? `<span class="badge badge-success tnum">${w.actualWeightKg.toFixed(3)} kg</span>`
                  : `<span class="badge badge-warning">Pending Scale</span>`}
              </div>
            `).join("") || `<p class="muted" style="margin:0">No scale items in this order.</p>`}
          </section>
        </div>
      `;

      const actualInput = main.querySelector("#actual-kg");
      const liveBox = main.querySelector("#weight-live-box");

      function updateLiveCalc() {
        const val = Number(actualInput.value);
        if (!Number.isFinite(val) || val <= 0) {
          liveBox.className = "inline-feedback error";
          liveBox.textContent = "Enter a valid positive weight.";
          return;
        }
        const diff = val - expected;
        const pct = ((diff / expected) * 100);
        const newPrice = Math.round((item.price / expected) * val);
        const within = Math.abs(pct) <= 10;
        liveBox.className = `inline-feedback ${within ? "success" : "warning"}`;
        liveBox.innerHTML = `Variance: <span class="tnum">${diff >= 0 ? "+" : ""}${diff.toFixed(3)} kg (${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%)</span> · Adjusted Price: <strong class="tnum">₹${newPrice}</strong>`;
      }

      main.querySelector("#weight-item").onchange = (e) => {
        selectedItemId = e.target.value;
        draw();
      };

      actualInput.addEventListener("input", updateLiveCalc);

      main.querySelectorAll("[data-nudge]").forEach((btn) => {
        btn.onclick = () => {
          const delta = Number(btn.dataset.nudge);
          actualInput.value = delta === 0 ? expected.toFixed(3) : Math.max(0.05, Number(actualInput.value || expected) + delta).toFixed(3);
          updateLiveCalc();
        };
      });

      main.querySelector("#weight-form").onsubmit = (e) => {
        e.preventDefault();
        const res = Store.saveWeight(latest.id, selectedItemId, actualInput.value);
        if (!res.ok) {
          toast(res.message, "error");
          return;
        }
        toast(`Saved ${res.item.actualWeightKg.toFixed(3)} kg for ${res.item.name}`, "success");
        updateHeaderBadges();
        draw();
      };

      updateLiveCalc();
    }

    draw();
    setStickyCta(`<a class="btn btn-secondary btn-block" href="picking.html?id=${encodeURIComponent(o.id)}">Back to Picking Screen</a>`);
  }

  function renderPacking(main) {
    const o = Store.getOrder();
    if (!o) return;
    const qId = encodeURIComponent(o.id);
    const prog = Store.getOrderProgress(o);
    const tagOptions = ["Tamper Seal", "Chilled Bag", "Fragile Sticker", "Separate Veg/Non-Food"];

    main.innerHTML = `
      <div class="stack">
        <section class="card card-compact row-between">
          <div>
            <strong style="font-size:14.5px">Pack Verification</strong>
            <p class="muted" style="margin:2px 0 0;font-size:12px">${prog.packedLines}/${prog.packableLines} items packed</p>
          </div>
          <button type="button" id="pack-all-btn" class="btn btn-sm btn-soft">Pack All Ready</button>
        </section>

        <section class="card stack-sm">
          <div class="card-title" style="margin:0"><span>Items to Bag</span></div>
          ${o.items.map((item) => {
            const packable = Store.isItemPackable(item);
            const skipped = item.outOfStock && item.substitution?.status !== "approved";
            return `
              <div class="feed-item" style="align-items:center">
                ${thumbHtml(item)}
                <div style="flex:1;min-width:0">
                  <div style="font-size:13.5px;font-weight:750">${esc(item.substitution?.status === "approved" ? item.substitution.name : item.name)}</div>
                  <div class="muted" style="font-size:12px">Qty ${item.qty}${item.actualWeightKg ? ` · ${item.actualWeightKg.toFixed(3)} kg` : ""}</div>
                </div>
                ${skipped
                  ? `<span class="badge badge-danger">Skipped (OOS)</span>`
                  : packable
                    ? `<button type="button" class="btn btn-sm ${item.packed ? "btn-success" : "btn-secondary"}" data-pack-item="${esc(item.id)}">${item.packed ? "Packed ✓" : "Pack"}</button>`
                    : `<a class="btn btn-sm btn-soft" href="picking.html?id=${qId}">Pick First</a>`}
              </div>
            `;
          }).join("")}
        </section>

        <section class="card stack">
          <div class="row-between">
            <div>
              <strong style="font-size:14.5px">Bags / Crates Used</strong>
              <p class="muted" style="margin:2px 0 0;font-size:12px">Count sealed carrier bags</p>
            </div>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" id="bag-minus">−</button>
              <span class="qty-readout tnum">${o.bagCount || 1}</span>
              <button type="button" class="qty-btn" id="bag-plus">+</button>
            </div>
          </div>

          <div class="field">
            <label>Handling & Seal Checklist</label>
            <div class="reason-grid">
              ${tagOptions.map((tag) => {
                const active = (o.packingTags || []).includes(tag);
                return `<button type="button" class="reason-pill ${active ? "selected" : ""}" data-pack-tag="${esc(tag)}">${esc(tag)}</button>`;
              }).join("")}
            </div>
          </div>
        </section>
      </div>
    `;

    main.querySelector("#pack-all-btn").onclick = () => {
      const res = Store.packAllVerified(o.id);
      if (!res.ok) {
        toast(res.message, "error");
        return;
      }
      toast("All verified items packed!", "success");
      updateHeaderBadges();
      renderPacking(main);
    };

    main.querySelectorAll("[data-pack-item]").forEach((btn) => {
      btn.onclick = () => {
        const item = o.items.find((i) => i.id === btn.dataset.packItem);
        const res = Store.toggleItemPacked(o.id, btn.dataset.packItem, !item?.packed);
        if (!res.ok) {
          toast(res.message, "error");
          return;
        }
        updateHeaderBadges();
        renderPacking(main);
      };
    });

    main.querySelector("#bag-minus").onclick = () => {
      Store.updatePackingMeta(o.id, { bagCount: (o.bagCount || 1) - 1 });
      renderPacking(main);
    };

    main.querySelector("#bag-plus").onclick = () => {
      Store.updatePackingMeta(o.id, { bagCount: (o.bagCount || 1) + 1 });
      renderPacking(main);
    };

    main.querySelectorAll("[data-pack-tag]").forEach((btn) => {
      btn.onclick = () => {
        const tag = btn.dataset.packTag;
        const curr = new Set(o.packingTags || []);
        if (curr.has(tag)) curr.delete(tag);
        else curr.add(tag);
        Store.updatePackingMeta(o.id, { packingTags: [...curr] });
        renderPacking(main);
      };
    });

    setStickyCta(`<button type="button" id="complete-packing-cta" class="btn btn-block">Complete Packing & Generate Code →</button>`);
    document.querySelector("#complete-packing-cta").onclick = () => {
      const res = Store.markReadyForPickup(o.id);
      if (!res.ok) {
        toast(res.message, "error");
        return;
      }
      toast("Order packed & ready for rider pickup!", "success");
      location.href = `completion.html?id=${qId}`;
    };
  }

  function renderCompletion(main) {
    const o = Store.getOrder();
    if (!o) return;
    const qId = encodeURIComponent(o.id);
    const prog = Store.getOrderProgress(o);
    const subs = o.items.filter((i) => i.substitution?.status === "approved").length;
    const shorts = o.items.filter((i) => i.outOfStock && i.substitution?.status !== "approved").length;
    const isReady = o.status === "Ready for pickup" || o.status === "Handed over";

    main.innerHTML = `
      <div class="stack">
        <section class="handover-code-box">
          <span class="badge ${o.status === "Handed over" ? "badge-success" : "badge-accent"}">${esc(o.status)}</span>
          <div style="margin-top:8px;font-size:12.5px;font-weight:700;color:var(--muted)">RIDER HANDOVER CODE</div>
          <div class="handover-digits tnum">${esc(o.code)}</div>
          <button type="button" id="copy-code" class="btn btn-sm btn-secondary">${ICONS.copy} Copy Code</button>
          <p class="muted" style="margin:8px 0 0;font-size:12px">Stage ${o.bagCount || 1} sealed bag(s) at ${esc(o.rider?.bay || "Bay #1")}</p>
        </section>

        <section class="card stack-sm">
          <div class="card-title" style="margin:0"><span>Order QC Summary</span></div>
          <div class="row-between" style="font-size:13.5px"><span>Customer</span><strong>${esc(o.customer)}</strong></div>
          <div class="row-between" style="font-size:13.5px"><span>Items Picked</span><strong class="tnum">${prog.packedLines}/${prog.packableLines} packed</strong></div>
          <div class="row-between" style="font-size:13.5px"><span>Substitutions</span><strong class="tnum">${subs}</strong></div>
          <div class="row-between" style="font-size:13.5px"><span>Shortages</span><strong class="tnum">${shorts}</strong></div>
          <div class="row-between" style="font-size:13.5px"><span>Carrier Bags</span><strong class="tnum">${o.bagCount || 1} bag(s)</strong></div>
          <div class="row-between" style="font-size:13.5px"><span>Tags</span><strong>${esc((o.packingTags || ["Standard"]).join(", "))}</strong></div>
        </section>
      </div>
    `;

    main.querySelector("#copy-code").onclick = async () => {
      try {
        await navigator.clipboard.writeText(o.code);
        toast(`Copied handover code ${o.code}`, "success");
      } catch {
        toast(`Handover code: ${o.code}`);
      }
    };

    if (o.status === "Handed over") {
      setStickyCta(`<a class="btn btn-secondary btn-block" href="history.html">View in Picking History</a>`);
    } else if (isReady) {
      setStickyCta(`<a class="btn btn-success btn-block" href="handover.html?id=${qId}">Proceed to Rider Handover →</a>`);
    } else {
      setStickyCta(`<button type="button" id="mark-ready-cta" class="btn btn-block">Mark Order Ready for Pickup</button>`);
      document.querySelector("#mark-ready-cta").onclick = () => {
        const res = Store.markReadyForPickup(o.id);
        if (!res.ok) {
          toast(res.message, "error");
          return;
        }
        toast("Order marked Ready for pickup!", "success");
        updateHeaderBadges();
        renderCompletion(main);
      };
    }
  }

  function renderHandover(main) {
    const o = Store.getOrder();
    if (!o) return;
    const qId = encodeURIComponent(o.id);
    const prog = Store.getOrderProgress(o);
    const readyToHandover = prog.resolvedLines === prog.totalLines;

    if (o.status === "Handed over") {
      main.innerHTML = `
        <div class="stack">
          <section class="card stack" style="text-align:center;padding:24px 16px">
            <div style="width:52px;height:52px;margin:0 auto;border-radius:50%;background:var(--success-bg);color:var(--success);display:grid;place-items:center">${ICONS.checkCircle}</div>
            <div>
              <h2 style="margin:0">Handover Complete!</h2>
              <p class="muted" style="margin:4px 0 0">${esc(o.id)} dispatched with ${esc(o.rider?.name || "Rider")}</p>
            </div>
            <div class="row-between" style="font-size:13px;padding-top:8px;border-top:1px solid var(--border)">
              <span>Pick Duration</span><strong class="tnum">${formatDuration(o.pickDurationSec)}</strong>
            </div>
            <div class="row-between" style="font-size:13px">
              <span>Bags Dispatched</span><strong class="tnum">${o.bagCount || 1} bag(s)</strong>
            </div>
            <div class="btn-row">
              <a class="btn btn-secondary" href="history.html">View History</a>
              <a class="btn" href="orders.html">Next Order →</a>
            </div>
          </section>
        </div>
      `;
      setStickyCta("");
      return;
    }

    main.innerHTML = `
      <div class="stack">
        <section class="card stack-sm">
          <div class="card-title" style="margin:0"><span>Assigned Delivery Partner</span><span class="badge badge-info">${esc(o.rider?.bay || "Bay #1")}</span></div>
          <div class="row-between">
            <div>
              <strong style="font-size:15.5px">${esc(o.rider?.name || "Assigned Rider")}</strong>
              <p class="muted tnum" style="margin:2px 0 0;font-size:12.5px">ID ${esc(o.rider?.code || "RDR-100")} · ${o.bagCount || 1} sealed bag(s)</p>
            </div>
            <a class="btn btn-sm btn-soft" href="tel:${esc(o.rider?.phone || "")}">${ICONS.phone} Call</a>
          </div>
        </section>

        ${!readyToHandover
          ? `<div class="inline-feedback warning">Order still has unpicked items. <a href="picking.html?id=${qId}" style="text-decoration:underline">Complete picking first →</a></div>`
          : o.status !== "Ready for pickup"
            ? `<div class="inline-feedback warning">Order isn't sealed in Packing yet. <a href="packing.html?id=${qId}" style="text-decoration:underline">Seal & tag bags →</a> or verify OTP below.</div>`
            : ""}

        <form id="handover-form" class="card stack">
          <div>
            <h2 class="card-title" style="margin:0 0 3px">Verify Rider Pickup OTP</h2>
            <p class="muted" style="margin:0;font-size:12.5px">Ask the rider for the 6-digit dispatch code</p>
          </div>

          <div class="field">
            <label for="handover-code">6-Digit Handover Code</label>
            <input id="handover-code" name="code" class="input tnum" type="text" inputmode="numeric" maxlength="6" placeholder="••••••" required style="font-size:24px;font-weight:900;letter-spacing:0.25em;text-align:center">
          </div>

          <div class="row-between">
            <span class="muted" style="font-size:12px">Demo OTP: <strong class="tnum">${esc(o.code)}</strong></span>
            <button type="button" id="fill-otp" class="btn btn-sm btn-secondary">Fill Demo Code</button>
          </div>

          <label class="row-center" style="font-size:13px;font-weight:650;cursor:pointer">
            <input id="bags-confirm" type="checkbox" checked required style="width:17px;height:17px;accent-color:var(--accent)">
            Confirmed all ${o.bagCount || 1} sealed bag(s) handed to rider
          </label>

          <div id="handover-feedback"></div>
          <button type="submit" class="btn btn-success btn-block" ${!readyToHandover ? "disabled" : ""}>Confirm Handover & Complete Order</button>
        </form>
      </div>
    `;

    main.querySelector("#fill-otp").onclick = () => {
      main.querySelector("#handover-code").value = o.code;
    };

    main.querySelector("#handover-form").onsubmit = (e) => {
      e.preventDefault();
      const entered = main.querySelector("#handover-code").value.trim();
      const res = Store.completeHandover(o.id, entered);
      if (!res.ok) {
        main.querySelector("#handover-feedback").innerHTML = `<div class="inline-feedback error">${esc(res.message)}</div>`;
        toast(res.message, "error");
        return;
      }
      toast(`${o.id} handed over cleanly!`, "success");
      updateHeaderBadges();
      renderHandover(main);
    };

    setStickyCta("");
  }

  function renderHistory(main) {
    let query = "";

    function draw() {
      const done = Store.getOrders().filter((o) => o.status === "Handed over");
      const filtered = done.filter((o) => {
        if (!query) return true;
        return `${o.id} ${o.customer} ${o.rider?.name || ""}`.toLowerCase().includes(query);
      });
      const metrics = Store.getMetrics();

      main.querySelector("#hist-summary").innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-card">
            <span class="kpi-label">Completed</span>
            <strong class="kpi-val tnum">${done.length}</strong>
            <span class="kpi-sub">Dispatched orders</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Avg Pick Time</span>
            <strong class="kpi-val tnum">${formatDuration(metrics.avgSec)}</strong>
            <span class="kpi-sub">Per order</span>
          </div>
        </div>
      `;

      const listEl = main.querySelector("#hist-list");
      if (!filtered.length) {
        listEl.innerHTML = `
          <div class="empty-state">
            ${ICONS.history}
            <h3>No completed orders yet</h3>
            <p>Once you verify a rider handover code, completed orders appear here.</p>
            <a class="btn btn-soft btn-sm" href="orders.html">Go to Order Queue</a>
          </div>
        `;
        return;
      }

      listEl.innerHTML = filtered.map((o) => `
        <article class="card stack-sm">
          <div class="row-between">
            <strong class="tnum">${esc(o.id)}</strong>
            <span class="badge badge-success">Handed Over</span>
          </div>
          <div class="muted" style="font-size:13px">
            <strong style="color:var(--ink)">${esc(o.customer)}</strong> · ${o.items.length} products · ${o.bagCount || 1} bag(s)
          </div>
          <div class="row-between" style="font-size:12px;color:var(--muted)">
            <span>Rider: ${esc(o.rider?.name || "—")}</span>
            <span class="tnum">${formatDuration(o.pickDurationSec)} · ${relTime(o.completedAt)}</span>
          </div>
          <a class="btn btn-sm btn-secondary" href="order-details.html?id=${encodeURIComponent(o.id)}">View Manifest</a>
        </article>
      `).join("");
    }

    main.innerHTML = `
      <div class="stack">
        <div id="hist-summary"></div>
        <div class="search-wrap">
          ${ICONS.search}
          <input id="hist-search" class="input" type="search" placeholder="Search completed order or rider…">
        </div>
        <div id="hist-list" class="stack"></div>
      </div>
    `;

    main.querySelector("#hist-search").addEventListener("input", (e) => {
      query = e.target.value.trim().toLowerCase();
      draw();
    });
    draw();
  }

  function renderPerformance(main) {
    const m = Store.getMetrics();
    const goalPct = Math.min(100, Math.round((m.completedCount / m.dailyTarget) * 100));

    main.innerHTML = `
      <div class="stack">
        <section class="hero-card">
          <div class="hero-eyebrow">
            <span>Daily Dispatch Goal</span>
            <span class="badge badge-dark tnum">${m.completedCount} / ${m.dailyTarget}</span>
          </div>
          <h2 class="hero-title tnum">${goalPct}% of Shift Target</h2>
          <p class="hero-meta">Metrics update live from every order you pick, scan, weigh, and hand over.</p>
          <div class="hero-progress"><span style="width:${goalPct}%"></span></div>
        </section>

        <div class="kpi-grid">
          <div class="kpi-card">
            <span class="kpi-label">Items Picked</span>
            <strong class="kpi-val tnum">${m.pickedItems}/${m.totalItems}</strong>
            <span class="kpi-sub">Across active & done</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Scan Verified</span>
            <strong class="kpi-val tnum">${m.scanRatePct}%</strong>
            <span class="kpi-sub">${m.scanVerified} scanned lines</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Pick Accuracy</span>
            <strong class="kpi-val tnum">${m.accuracyPct}%</strong>
            <span class="kpi-sub">${m.oosItems} shortage(s)</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Avg Pick Time</span>
            <strong class="kpi-val tnum">${formatDuration(m.avgSec)}</strong>
            <span class="kpi-sub">${m.subApproved} swap(s) approved</span>
          </div>
        </div>

        <section class="card stack-sm">
          <div class="card-title" style="margin:0"><span>Shift Quality Breakdown</span></div>
          <div class="row-between" style="font-size:13.5px"><span>Orders Handed Over</span><strong class="tnum">${m.completedCount}</strong></div>
          <div class="row-between" style="font-size:13.5px"><span>Ready for Rider</span><strong class="tnum">${m.readyCount}</strong></div>
          <div class="row-between" style="font-size:13.5px"><span>In Progress</span><strong class="tnum">${m.activeCount}</strong></div>
          <div class="row-between" style="font-size:13.5px"><span>New Unaccepted</span><strong class="tnum">${m.pendingCount}</strong></div>
        </section>
      </div>
    `;
  }

  function renderProfile(main) {
    const prefs = Store.getPrefs();
    const onShift = Store.isOnShift();
    const m = Store.getMetrics();
    let confirmReset = false;

    function draw() {
      const p = Store.getPrefs();
      const shiftNow = Store.isOnShift();
      const initials = (session.name || "AP").split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase() || "AP";

      main.innerHTML = `
        <div class="stack">
          <section class="card row-between">
            <div class="row-center" style="gap:12px">
              <div style="width:52px;height:52px;border-radius:16px;background:var(--accent-action);color:#fff;display:grid;place-items:center;font-weight:850;font-size:19px">${esc(initials)}</div>
              <div>
                <h2 style="margin:0;font-size:17px">${esc(session.name)}</h2>
                <p class="muted" style="margin:2px 0 0;font-size:12.5px">${esc(session.id)} · ${esc(session.email)}</p>
                <p class="muted" style="margin:2px 0 0;font-size:12px">${esc(session.hub)}</p>
              </div>
            </div>
            <button type="button" id="prof-shift" class="shift-toggle ${shiftNow ? "online" : "break"}">
              <span class="pulse-dot"></span>${shiftNow ? "On Shift" : "Break"}
            </button>
          </section>

          <div class="kpi-grid">
            <a class="kpi-card" href="performance.html">
              <span class="kpi-label">Performance</span>
              <strong class="kpi-val tnum">${m.accuracyPct}%</strong>
              <span class="kpi-sub">Tap for full metrics →</span>
            </a>
            <a class="kpi-card" href="history.html">
              <span class="kpi-label">History</span>
              <strong class="kpi-val tnum">${m.completedCount}</strong>
              <span class="kpi-sub">Completed orders →</span>
            </a>
          </div>

          <section class="card">
            <div class="card-title"><span>Scanner & Floor Preferences</span></div>
            <div class="toggle-row">
              <div>
                <div style="font-size:13.5px;font-weight:700">Audio Scan Chime</div>
                <div class="muted" style="font-size:12px">Beep when barcodes or actions succeed</div>
              </div>
              <label class="switch">
                <input type="checkbox" data-pref="sound" ${p.sound ? "checked" : ""}>
                <span class="switch-slider"></span>
              </label>
            </div>
            <div class="toggle-row">
              <div>
                <div style="font-size:13.5px;font-weight:700">Haptic Vibration</div>
                <div class="muted" style="font-size:12px">Vibrate phone on scan & handover</div>
              </div>
              <label class="switch">
                <input type="checkbox" data-pref="haptics" ${p.haptics ? "checked" : ""}>
                <span class="switch-slider"></span>
              </label>
            </div>
            <div class="toggle-row">
              <div>
                <div style="font-size:13.5px;font-weight:700">Auto Completion Alert</div>
                <div class="muted" style="font-size:12px">Notify when last item is scanned</div>
              </div>
              <label class="switch">
                <input type="checkbox" data-pref="autoAdvance" ${p.autoAdvance ? "checked" : ""}>
                <span class="switch-slider"></span>
              </label>
            </div>
            <button type="button" id="test-scan-feedback" class="btn btn-soft btn-block">Test Scan Feedback</button>
          </section>

          <section class="card stack-sm">
            <div class="card-title" style="margin:0"><span>Workspace Actions</span></div>
            ${confirmReset
              ? `<div class="inline-feedback warning">Reset all demo orders & activity back to initial state?</div>
                 <div class="btn-row">
                   <button type="button" id="cancel-reset" class="btn btn-secondary">Cancel</button>
                   <button type="button" id="confirm-reset" class="btn btn-danger-soft">Yes, Reset Data</button>
                 </div>`
              : `<button type="button" id="ask-reset" class="btn btn-secondary btn-block">Reset Demo Orders & Activity</button>`}
            <button type="button" id="logout-btn" class="btn btn-danger-soft btn-block">Sign Out of WMS</button>
          </section>
        </div>
      `;

      main.querySelector("#prof-shift").onclick = () => {
        const next = Store.toggleShift();
        toast(next ? "On Shift" : "On Break");
        draw();
      };

      main.querySelectorAll("[data-pref]").forEach((cb) => {
        cb.onchange = () => {
          Store.updatePrefs({ [cb.dataset.pref]: cb.checked });
          toast("Preference saved");
        };
      });

      main.querySelector("#test-scan-feedback").onclick = () => {
        Store.feedback("success");
        toast("Feedback preview sent · Check device sound and vibration");
      };

      main.querySelector("#ask-reset")?.addEventListener("click", () => {
        confirmReset = true;
        draw();
      });

      main.querySelector("#cancel-reset")?.addEventListener("click", () => {
        confirmReset = false;
        draw();
      });

      main.querySelector("#confirm-reset")?.addEventListener("click", () => {
        Store.resetDemoData();
        confirmReset = false;
        toast("Workspace restored to initial demo orders", "success");
        updateHeaderBadges();
        draw();
      });

      main.querySelector("#logout-btn").onclick = () => {
        Store.signOut();
        location.replace("login.html");
      };
    }

    draw();
  }

  function renderNotifications(main) {
    let filter = "All";

    function draw() {
      const all = Store.getNotifications();
      const shown = filter === "Unread" ? all.filter((n) => n.unread) : all;

      main.innerHTML = `
        <div class="stack">
          <div class="row-between">
            <div class="chip-row">
              <button type="button" class="chip ${filter === "All" ? "active" : ""}" data-nfilter="All">All <span class="chip-count tnum">${all.length}</span></button>
              <button type="button" class="chip ${filter === "Unread" ? "active" : ""}" data-nfilter="Unread">Unread <span class="chip-count tnum">${all.filter((n) => n.unread).length}</span></button>
            </div>
            <button type="button" id="mark-all-read" class="strip-btn">Mark all read</button>
          </div>

          <div class="stack-sm">
            ${shown.length
              ? shown.map((n) => `
                <a class="card card-compact stack-sm" href="${esc(n.href)}" data-ntf="${esc(n.id)}" style="${n.unread ? "border-left:4px solid var(--accent)" : "opacity:0.82"}">
                  <div class="row-between">
                    <strong style="font-size:13.5px">${esc(n.title)}</strong>
                    <span class="muted" style="font-size:11px">${relTime(n.time)}</span>
                  </div>
                  <p class="muted" style="margin:0;font-size:12.5px">${esc(n.body)}</p>
                </a>
              `).join("")
              : `<div class="empty-state">${ICONS.bell}<h3>All caught up!</h3><p>No ${filter === "Unread" ? "unread " : ""}alerts right now.</p></div>`}
          </div>
        </div>
      `;

      main.querySelectorAll("[data-nfilter]").forEach((btn) => {
        btn.onclick = () => {
          filter = btn.dataset.nfilter;
          draw();
        };
      });

      main.querySelector("#mark-all-read").onclick = () => {
        Store.markAllNotificationsRead();
        toast("All notifications marked read");
        updateHeaderBadges();
        draw();
      };

      main.querySelectorAll("[data-ntf]").forEach((link) => {
        link.onclick = () => {
          Store.markNotificationRead(link.dataset.ntf);
        };
      });
    }

    draw();
  }

  buildFrameShell();
  const main = document.querySelector("#app-main");
  if (!main) return;

  const RENDERERS = {
    dashboard: renderDashboard,
    orders: renderOrders,
    "order-details": renderOrderDetails,
    picking: renderPicking,
    scanner: renderScanner,
    verification: renderVerification,
    "out-of-stock": renderOutOfStock,
    substitution: renderSubstitution,
    "weight-entry": renderWeightEntry,
    packing: renderPacking,
    completion: renderCompletion,
    handover: renderHandover,
    history: renderHistory,
    performance: renderPerformance,
    profile: renderProfile,
    notifications: renderNotifications
  };

  (RENDERERS[page] || renderDashboard)(main);
})();
