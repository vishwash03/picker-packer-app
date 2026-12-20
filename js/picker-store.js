(() => {
  "use strict";

  const KEYS = {
    ORDERS: "sameep-picker-v2-orders",
    ACTIVE_ID: "sameep-picker-v2-active-order",
    SESSION: "sameep-picker-v2-session",
    LEGACY_SESSION: "sameep-picker-demo-session",
    LOGIN_OTP: "sameep-picker-login-otp",
    PREFS: "sameep-picker-v2-prefs",
    ACTIVITY: "sameep-picker-v2-activity",
    NOTIFICATIONS: "sameep-picker-v2-notifications",
    SHIFT: "sameep-picker-v2-shift",
    SEQ: "sameep-picker-v2-seq"
  };

  const DEFAULT_ACCOUNT = {
    id: "PICKER-001",
    name: "Asha Picker",
    email: "picker@sameep.in",
    phone: "+919876543210",
    hub: "Connaught Place Dark Store #04",
    zone: "Zone A · Central"
  };

  const CATALOG_SUBSTITUTES = [
    { name: "Dubar Basmati Rice", sku: "SM-DUBAR-BASMATI", size: "5 kg", price: 599, image: "India-Gate-Dubar-Basmati-Rice-Long-Slender-Grains.webp", category: "Pantry & Groceries" },
    { name: "Kolam Rice", sku: "SM-KOLAM-RICE", size: "5 kg", price: 399, image: "GTS-Original-Kolam-Rice.webp", category: "Pantry & Groceries" },
    { name: "Daily Good Rice", sku: "SM-DAILY-GOOD-RICE", size: "1 kg", price: 99, image: "3ee4afb8-0d98-469d-9972-6a3c27ea499f.jpeg", category: "Pantry & Groceries" },
    { name: "Red Bull Energy Drink", sku: "SM-ENERGY-DRINK", size: "250 ml Can", price: 125, image: "Red-Bull-Energy-Drink-Ready-To-Drink-Beverage.webp", category: "Cafe" },
    { name: "Green Chutney Style", sku: "SM-GREEN-CHUTNEY", size: "75 g", price: 20, image: "Kurkure-Namkeen-Green-Chutney-Style-Crunchy-Snacks.webp", category: "Packaged Food" },
    { name: "Sandal Handwash", sku: "SM-SANDAL-HANDWASH", size: "Pump bottle", price: 149, image: "Medimix-Sandal-Handwash-Pump-Infused-with-Sandalwood-for-Germ-Protection-Moisturized-Hands.webp", category: "Beauty" },
    { name: "Sweet Orange", sku: "SM-SWEET-ORANGE", size: "1 kg", price: 240, image: "e907fc8c-92d6-415a-84aa-6f90b6e35e41.jpg", category: "Fresh" },
    { name: "Brown Chana", sku: "SM-BROWN-CHANA", size: "500 g", price: 69, image: "f078a8dc-a9b6-41a6-9c6f-721d4892b8ee.png", category: "Pantry & Groceries" }
  ];

  const EXTRA_ORDER_POOL = [
    {
      customer: "Meera Joshi",
      priority: "Express · 10 min",
      slot: "Express Now",
      rider: { name: "Rohan Verma", code: "RDR-204", phone: "+919811045210", bay: "Bay #2" },
      items: [
        { name: "High Fibre Poha", size: "1 kg", sku: "SM-HIGH-FIBRE-POHA", barcode: "8901234567896", aisle: "A2 · Grains", qty: 1, price: 109, image: "Tata-Sampann-High-in-Fibre-Poha.webp" },
        { name: "Coconut Oil", size: "500 ml", sku: "SM-COCONUT-OIL", barcode: "8901234567898", aisle: "B1 · Oils", qty: 1, price: 199, image: "Parachute-Coconut-Oil-Edible-.webp" },
        { name: "Fresh Onion", size: "1 kg", sku: "SM-FRESH-ONION", barcode: "8901234567891", aisle: "F2 · Crate 1", qty: 1, weighted: true, expectedWeightKg: 1.0, price: 45, image: "Onion.webp" }
      ]
    },
    {
      customer: "Siddharth Rao",
      priority: "Priority",
      slot: "Within 25 min",
      rider: { name: "Karan Singh", code: "RDR-118", phone: "+919820133412", bay: "Bay #1" },
      items: [
        { name: "Diet Coke", size: "330 ml Can", sku: "SM-DIET-COKE", barcode: "8901234567892", aisle: "C1 · Chiller 4", qty: 2, price: 40, image: "Diet-Coke-Can-Cola-Sparkling-Soft-Drink-The-Coca-Cola-Company.webp" },
        { name: "Chilli Chataka", size: "75 g", sku: "SM-CHILLI-CHATAKA", barcode: "8901234567900", aisle: "S1 · Snacks", qty: 2, price: 20, image: "Kurkure-Namkeen-Chilli-Chataka-Crunchy-Snacks.webp" },
        { name: "Kitchen Cleaner Spray", size: "500 ml", sku: "SM-KITCHEN-SPRAY", barcode: "8901234567902", aisle: "H3 · Home Care", qty: 1, price: 199, image: "Happi-Planet-Kitchen-Cleaner-Spray-Suitable-for-Stoves-Chimneys-Appliances-Cabinets.webp" }
      ]
    }
  ];

  function createItem(raw, idx) {
    return {
      id: raw.id || `item-${idx + 1}`,
      name: raw.name,
      size: raw.size || "Unit",
      sku: raw.sku,
      barcode: raw.barcode,
      aisle: raw.aisle || "A1 · Shelf 1",
      image: raw.image || "",
      qty: Number(raw.qty) || 1,
      pickedQty: Number(raw.pickedQty) || 0,
      picked: Boolean(raw.picked),
      scanVerified: Boolean(raw.scanVerified),
      verified: Boolean(raw.verified),
      packed: Boolean(raw.packed),
      weighted: Boolean(raw.weighted),
      expectedWeightKg: raw.weighted ? (Number(raw.expectedWeightKg) || 1.0) : null,
      actualWeightKg: raw.actualWeightKg ?? null,
      price: Number(raw.price) || 0,
      outOfStock: Boolean(raw.outOfStock),
      unavailableQty: Number(raw.unavailableQty) || 0,
      shortageReason: raw.shortageReason || "",
      shortageNote: raw.shortageNote || "",
      substitution: raw.substitution || null,
      qc: raw.qc || {
        barcodeMatch: Boolean(raw.scanVerified),
        qtyMatch: Boolean(raw.picked),
        expiryOk: Boolean(raw.verified),
        packIntact: Boolean(raw.verified)
      }
    };
  }

  function makeSeedOrders() {
    const now = Date.now();
    return [
      {
        id: "ORD-1042",
        status: "New",
        priority: "Express · 10 min",
        slot: "Express · 10m SLA",
        code: "654321",
        customer: "Asha Kumar",
        phone: "+91 98711 22490",
        zone: "Zone A",
        bagCount: 1,
        packingTags: ["Tamper Seal"],
        rider: { name: "Rohan Verma", code: "RDR-204", phone: "+919811045210", bay: "Bay #2" },
        startedAt: null,
        completedAt: null,
        pickDurationSec: null,
        createdAt: new Date(now - 4 * 60000).toISOString(),
        items: [
          createItem({
            id: "1042-1",
            name: "Sona Masoori Rice",
            size: "5 kg",
            sku: "SM-SONA-MASOORI",
            barcode: "8901234567890",
            aisle: "A1 · Rack 2",
            image: "BestValue-Sona-Masoori-Raw-Rice.webp",
            qty: 1,
            price: 449
          }, 0),
          createItem({
            id: "1042-2",
            name: "Fresh Onion",
            size: "1 kg",
            sku: "SM-FRESH-ONION",
            barcode: "8901234567891",
            aisle: "F2 · Crate 1",
            image: "Onion.webp",
            qty: 1,
            weighted: true,
            expectedWeightKg: 1.0,
            price: 45
          }, 1),
          createItem({
            id: "1042-3",
            name: "Diet Coke",
            size: "330 ml Can",
            sku: "SM-DIET-COKE",
            barcode: "8901234567892",
            aisle: "C1 · Chiller 4",
            image: "Diet-Coke-Can-Cola-Sparkling-Soft-Drink-The-Coca-Cola-Company.webp",
            qty: 2,
            price: 40
          }, 2),
          createItem({
            id: "1042-4",
            name: "Turmeric Powder",
            size: "100 g",
            sku: "SM-TURMERIC",
            barcode: "8901234567893",
            aisle: "A3 · Spices",
            image: "Aashirvaad-Turmeric-Powder-Haldi-Powder.webp",
            qty: 1,
            price: 65
          }, 3)
        ]
      },
      {
        id: "ORD-1041",
        status: "Picking",
        priority: "Priority",
        slot: "Due in 14 mins",
        code: "482910",
        customer: "Vikram Mehta",
        phone: "+91 98188 77431",
        zone: "Zone B",
        bagCount: 2,
        packingTags: ["Fresh Bag", "Tamper Seal"],
        rider: { name: "Karan Singh", code: "RDR-118", phone: "+919820133412", bay: "Bay #1" },
        startedAt: new Date(now - 6 * 60000).toISOString(),
        completedAt: null,
        pickDurationSec: null,
        createdAt: new Date(now - 11 * 60000).toISOString(),
        items: [
          createItem({
            id: "1041-1",
            name: "Sweet Orange",
            size: "1 kg",
            sku: "SM-SWEET-ORANGE",
            barcode: "8901234567894",
            aisle: "F1 · Citrus Bin",
            image: "e907fc8c-92d6-415a-84aa-6f90b6e35e41.jpg",
            qty: 1,
            pickedQty: 1,
            picked: true,
            scanVerified: true,
            verified: true,
            weighted: true,
            expectedWeightKg: 1.0,
            actualWeightKg: 1.04,
            price: 240
          }, 0),
          createItem({
            id: "1041-2",
            name: "Nourishing Body Wash",
            size: "1 L",
            sku: "SM-BODY-WASH",
            barcode: "8901234567895",
            aisle: "B2 · Personal Care",
            image: "Dove-Gentle-Nourishing-Body-Wash-24H-Moisture-Lock-For-Sensitive-Skin.webp",
            qty: 1,
            price: 399
          }, 1),
          createItem({
            id: "1041-3",
            name: "High Fibre Poha",
            size: "1 kg",
            sku: "SM-HIGH-FIBRE-POHA",
            barcode: "8901234567896",
            aisle: "A2 · Grains",
            image: "Tata-Sampann-High-in-Fibre-Poha.webp",
            qty: 2,
            pickedQty: 1,
            price: 109
          }, 2)
        ]
      },
      {
        id: "ORD-1039",
        status: "Ready for pickup",
        priority: "Standard",
        slot: "Rider arriving",
        code: "739204",
        customer: "Neha Sharma",
        phone: "+91 98104 99210",
        zone: "Zone C",
        bagCount: 2,
        packingTags: ["Chilled", "Tamper Seal"],
        rider: { name: "Rohan Verma", code: "RDR-204", phone: "+919811045210", bay: "Bay #2" },
        startedAt: new Date(now - 18 * 60000).toISOString(),
        completedAt: null,
        pickDurationSec: 265,
        createdAt: new Date(now - 22 * 60000).toISOString(),
        items: [
          createItem({
            id: "1039-1",
            name: "Cold Brew",
            size: "300 ml",
            sku: "SM-COLD-BREW",
            barcode: "8901234567897",
            aisle: "C2 · Cold Case",
            image: "Red-Bull-Energy-Drink-Ready-To-Drink-Beverage.webp",
            qty: 2,
            pickedQty: 2,
            picked: true,
            scanVerified: true,
            verified: true,
            packed: true,
            price: 560
          }, 0),
          createItem({
            id: "1039-2",
            name: "Coconut Oil",
            size: "500 ml",
            sku: "SM-COCONUT-OIL",
            barcode: "8901234567898",
            aisle: "B1 · Oils",
            image: "Parachute-Coconut-Oil-Edible-.webp",
            qty: 1,
            pickedQty: 1,
            picked: true,
            scanVerified: true,
            verified: true,
            packed: true,
            price: 199
          }, 1)
        ]
      },
      {
        id: "ORD-1035",
        status: "Handed over",
        priority: "Standard",
        slot: "Completed",
        code: "192837",
        customer: "Rahul Verma",
        phone: "+91 98991 31024",
        zone: "Zone A",
        bagCount: 2,
        packingTags: ["Tamper Seal"],
        rider: { name: "Deepak Yadav", code: "RDR-095", phone: "+919899100234", bay: "Bay #3" },
        startedAt: new Date(now - 52 * 60000).toISOString(),
        completedAt: new Date(now - 46 * 60000).toISOString(),
        pickDurationSec: 236,
        createdAt: new Date(now - 55 * 60000).toISOString(),
        items: [
          createItem({
            id: "1035-1",
            name: "Kolam Rice",
            size: "5 kg",
            sku: "SM-KOLAM-RICE",
            barcode: "8901234567899",
            aisle: "A1 · Rack 4",
            image: "GTS-Original-Kolam-Rice.webp",
            qty: 1,
            pickedQty: 1,
            picked: true,
            scanVerified: true,
            verified: true,
            packed: true,
            price: 399
          }, 0),
          createItem({
            id: "1035-2",
            name: "Chilli Chataka",
            size: "75 g",
            sku: "SM-CHILLI-CHATAKA",
            barcode: "8901234567900",
            aisle: "S1 · Snacks",
            image: "Kurkure-Namkeen-Chilli-Chataka-Crunchy-Snacks.webp",
            qty: 3,
            pickedQty: 3,
            picked: true,
            scanVerified: true,
            verified: true,
            packed: true,
            price: 20
          }, 1)
        ]
      }
    ];
  }

  function makeSeedActivity() {
    const now = Date.now();
    return [
      { id: "act-1", text: "New Express order ORD-1042 assigned (4 items)", orderId: "ORD-1042", time: new Date(now - 4 * 60000).toISOString() },
      { id: "act-2", text: "Sweet Orange weighed at 1.040 kg for ORD-1041", orderId: "ORD-1041", time: new Date(now - 5 * 60000).toISOString() },
      { id: "act-3", text: "ORD-1039 marked Ready for pickup (Bay #2)", orderId: "ORD-1039", time: new Date(now - 14 * 60000).toISOString() },
      { id: "act-4", text: "ORD-1035 handed over to Deepak Yadav", orderId: "ORD-1035", time: new Date(now - 46 * 60000).toISOString() }
    ];
  }

  function makeSeedNotifications() {
    const now = Date.now();
    return [
      {
        id: "ntf-1",
        title: "Express order assigned: ORD-1042",
        body: "4 items for Asha Kumar · 10 min dispatch SLA.",
        href: "order-details.html?id=ORD-1042",
        orderId: "ORD-1042",
        tone: "accent",
        unread: true,
        time: new Date(now - 4 * 60000).toISOString()
      },
      {
        id: "ntf-2",
        title: "Rider arriving at Bay #2",
        body: "Rohan Verma is 2 mins away to pick up ORD-1039 (Code 739204).",
        href: "handover.html?id=ORD-1039",
        orderId: "ORD-1039",
        tone: "success",
        unread: true,
        time: new Date(now - 9 * 60000).toISOString()
      },
      {
        id: "ntf-3",
        title: "Active pick paused on ORD-1041",
        body: "2 items remaining for Vikram Mehta in Zone B.",
        href: "picking.html?id=ORD-1041",
        orderId: "ORD-1041",
        tone: "warning",
        unread: false,
        time: new Date(now - 15 * 60000).toISOString()
      }
    ];
  }

  function readJson(storage, key, fallback) {
    try {
      const raw = storage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(storage, key, value) {
    storage.setItem(key, JSON.stringify(value));
  }

  function ensureInitialized() {
    const existing = readJson(localStorage, KEYS.ORDERS, null);
    if (!Array.isArray(existing) || existing.length === 0) {
      writeJson(localStorage, KEYS.ORDERS, makeSeedOrders());
    }
    if (!localStorage.getItem(KEYS.ACTIVITY)) {
      writeJson(localStorage, KEYS.ACTIVITY, makeSeedActivity());
    }
    if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
      writeJson(localStorage, KEYS.NOTIFICATIONS, makeSeedNotifications());
    }
    if (!localStorage.getItem(KEYS.PREFS)) {
      writeJson(localStorage, KEYS.PREFS, {
        sound: true,
        haptics: true,
        autoAdvance: true,
        dailyTarget: 15
      });
    }
    if (!localStorage.getItem(KEYS.SHIFT)) {
      localStorage.setItem(KEYS.SHIFT, "online");
    }
    if (!localStorage.getItem(KEYS.SEQ)) {
      localStorage.setItem(KEYS.SEQ, "1043");
    }
  }

  ensureInitialized();

  function getOrders() {
    ensureInitialized();
    return readJson(localStorage, KEYS.ORDERS, []);
  }

  function saveOrders(orders) {
    writeJson(localStorage, KEYS.ORDERS, orders);
  }

  function getSession() {
    const s = readJson(sessionStorage, KEYS.SESSION, null) || readJson(localStorage, KEYS.SESSION, null);
    if (s && s.id) return s;
    const legacy = readJson(sessionStorage, KEYS.LEGACY_SESSION, null) || readJson(localStorage, KEYS.LEGACY_SESSION, null);
    if (legacy && legacy.id) {
      return {
        ...DEFAULT_ACCOUNT,
        email: legacy.id,
        signedInAt: new Date().toISOString()
      };
    }
    return null;
  }

  function normalizePhone(phone) {
    let digits = String(phone || "").replace(/\D/g, "");
    if (digits.length === 10) digits = `91${digits}`;
    if (digits.length === 11 && digits.startsWith("0")) digits = `91${digits.slice(1)}`;
    return digits;
  }

  function requestLoginOtp(phone, remember) {
    sessionStorage.removeItem(KEYS.LOGIN_OTP);
    const displayPhone = String(phone || "").trim();
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone !== normalizePhone(DEFAULT_ACCOUNT.phone)) {
      return { ok: false, message: "No picker account is registered with this phone number." };
    }
    if (!window.crypto?.getRandomValues) {
      return { ok: false, message: "Secure code generation is unavailable in this browser." };
    }

    const randomValue = new Uint32Array(1);
    window.crypto.getRandomValues(randomValue);
    const code = String(randomValue[0] % 1000000).padStart(6, "0");
    writeJson(sessionStorage, KEYS.LOGIN_OTP, {
      phone: cleanPhone,
      displayPhone,
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
      remember: Boolean(remember)
    });
    return {
      ok: true,
      phone: cleanPhone,
      displayPhone,
      demoCode: code,
      remember: Boolean(remember)
    };
  }

  function getPendingLoginOtp() {
    const pending = readJson(sessionStorage, KEYS.LOGIN_OTP, null);
    if (!pending) {
      return { ok: false, message: "No active OTP. Return to login and request a new code." };
    }
    if (Date.now() >= pending.expiresAt) {
      sessionStorage.removeItem(KEYS.LOGIN_OTP);
      return { ok: false, message: "That OTP has expired. Request a new one." };
    }
    return {
      ok: true,
      phone: pending.phone,
      displayPhone: pending.displayPhone || `+${pending.phone}`,
      demoCode: pending.code,
      expiresAt: pending.expiresAt,
      remember: Boolean(pending.remember)
    };
  }

  function signInWithOtp(code) {
    const pending = readJson(sessionStorage, KEYS.LOGIN_OTP, null);
    if (!pending) {
      return { ok: false, message: "Request a new OTP from the login screen." };
    }
    if (Date.now() >= pending.expiresAt) {
      sessionStorage.removeItem(KEYS.LOGIN_OTP);
      return { ok: false, message: "That OTP has expired. Request a new one." };
    }
    if (!/^\d{6}$/.test(String(code || "").trim()) || String(code).trim() !== pending.code) {
      return { ok: false, message: "Incorrect OTP. Check the code and try again." };
    }

    const session = {
      id: DEFAULT_ACCOUNT.id,
      name: DEFAULT_ACCOUNT.name,
      email: DEFAULT_ACCOUNT.email,
      phone: DEFAULT_ACCOUNT.phone,
      hub: DEFAULT_ACCOUNT.hub,
      zone: DEFAULT_ACCOUNT.zone,
      remember: Boolean(pending.remember),
      signedInAt: new Date().toISOString()
    };

    sessionStorage.removeItem(KEYS.LOGIN_OTP);
    writeJson(sessionStorage, KEYS.SESSION, session);
    writeJson(sessionStorage, KEYS.LEGACY_SESSION, { id: session.email });
    if (pending.remember) {
      writeJson(localStorage, KEYS.SESSION, session);
      writeJson(localStorage, KEYS.LEGACY_SESSION, { id: session.email });
    } else {
      localStorage.removeItem(KEYS.SESSION);
      localStorage.removeItem(KEYS.LEGACY_SESSION);
    }
    return { ok: true, session };
  }

  function signOut() {
    sessionStorage.removeItem(KEYS.SESSION);
    sessionStorage.removeItem(KEYS.LEGACY_SESSION);
    sessionStorage.removeItem(KEYS.LOGIN_OTP);
    localStorage.removeItem(KEYS.SESSION);
    localStorage.removeItem(KEYS.LEGACY_SESSION);
  }

  function getPrefs() {
    ensureInitialized();
    return readJson(localStorage, KEYS.PREFS, { sound: true, haptics: true, autoAdvance: true, dailyTarget: 15 });
  }

  function updatePrefs(patch) {
    const next = { ...getPrefs(), ...patch };
    writeJson(localStorage, KEYS.PREFS, next);
    return next;
  }

  function isOnShift() {
    return (localStorage.getItem(KEYS.SHIFT) || "online") === "online";
  }

  function toggleShift() {
    const next = isOnShift() ? "break" : "online";
    localStorage.setItem(KEYS.SHIFT, next);
    logActivity(next === "online" ? "Went On Shift (accepting orders)" : "Switched to On Break");
    return next === "online";
  }

  function getActivity() {
    return readJson(localStorage, KEYS.ACTIVITY, []);
  }

  function logActivity(text, orderId = null) {
    const list = getActivity();
    list.unshift({
      id: `act-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      text,
      orderId,
      time: new Date().toISOString()
    });
    writeJson(localStorage, KEYS.ACTIVITY, list.slice(0, 30));
  }

  function getNotifications() {
    return readJson(localStorage, KEYS.NOTIFICATIONS, []);
  }

  function pushNotification({ title, body, href, orderId, tone = "accent" }) {
    const list = getNotifications();
    list.unshift({
      id: `ntf-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      title,
      body,
      href: href || (orderId ? `order-details.html?id=${encodeURIComponent(orderId)}` : "orders.html"),
      orderId: orderId || null,
      tone,
      unread: true,
      time: new Date().toISOString()
    });
    writeJson(localStorage, KEYS.NOTIFICATIONS, list.slice(0, 40));
  }

  function markNotificationRead(id) {
    const list = getNotifications().map((n) => (n.id === id ? { ...n, unread: false } : n));
    writeJson(localStorage, KEYS.NOTIFICATIONS, list);
  }

  function markAllNotificationsRead() {
    const list = getNotifications().map((n) => ({ ...n, unread: false }));
    writeJson(localStorage, KEYS.NOTIFICATIONS, list);
  }

  function getActiveOrderId() {
    const urlId = new URLSearchParams(location.search).get("id");
    const orders = getOrders();
    if (urlId && orders.some((o) => o.id === urlId)) {
      localStorage.setItem(KEYS.ACTIVE_ID, urlId);
      return urlId;
    }
    const stored = localStorage.getItem(KEYS.ACTIVE_ID);
    if (stored && orders.some((o) => o.id === stored)) {
      return stored;
    }
    const priority =
      orders.find((o) => ["Picking", "Accepted", "Packing"].includes(o.status)) ||
      orders.find((o) => o.status === "New") ||
      orders.find((o) => o.status === "Ready for pickup") ||
      orders[0];
    if (priority) localStorage.setItem(KEYS.ACTIVE_ID, priority.id);
    return priority ? priority.id : null;
  }

  function setActiveOrderId(orderId) {
    localStorage.setItem(KEYS.ACTIVE_ID, orderId);
  }

  function getOrder(orderId) {
    const orders = getOrders();
    const targetId = orderId || getActiveOrderId();
    return orders.find((o) => o.id === targetId) || orders[0] || null;
  }

  function mutateOrder(orderId, updater) {
    const orders = getOrders();
    const index = orders.findIndex((o) => o.id === orderId);
    if (index === -1) return null;
    const order = orders[index];
    const result = updater(order);
    saveOrders(orders);
    return { order, result };
  }

  function isItemResolved(item) {
    if (item.outOfStock && item.substitution?.status !== "approved") {
      return true;
    }
    return Boolean(item.picked);
  }

  function isItemPackable(item) {
    if (item.outOfStock && item.substitution?.status !== "approved") return false;
    return Boolean(item.picked);
  }

  function getOrderProgress(order) {
    if (!order || !order.items.length) {
      return { totalUnits: 0, pickedUnits: 0, totalLines: 0, resolvedLines: 0, packableLines: 0, packedLines: 0, pct: 0 };
    }
    const totalUnits = order.items.reduce((sum, item) => sum + item.qty, 0);
    const pickedUnits = order.items.reduce((sum, item) => {
      if (item.outOfStock && item.substitution?.status !== "approved") return sum + item.qty;
      return sum + Math.min(item.qty, item.pickedQty || 0);
    }, 0);
    const resolvedLines = order.items.filter(isItemResolved).length;
    const packable = order.items.filter(isItemPackable);
    const packedLines = packable.filter((i) => i.packed).length;
    const pct = totalUnits ? Math.round((pickedUnits / totalUnits) * 100) : 0;
    return {
      totalUnits,
      pickedUnits,
      totalLines: order.items.length,
      resolvedLines,
      packableLines: packable.length,
      packedLines,
      pct
    };
  }

  function feedback(type = "tap") {
    const prefs = getPrefs();
    if (prefs.haptics && navigator.vibrate) {
      try {
        navigator.vibrate(type === "error" ? [40, 40, 40] : type === "success" ? [25, 30, 35] : 15);
      } catch {}
    }
    if (prefs.sound) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type === "error" ? "sawtooth" : "sine";
        osc.frequency.value = type === "error" ? 260 : type === "success" ? 880 : 620;
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (type === "success" ? 0.14 : 0.08));
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
        setTimeout(() => ctx.close().catch(() => {}), 250);
      } catch {}
    }
  }

  function acceptOrder(orderId) {
    const out = mutateOrder(orderId, (o) => {
      if (o.status === "New") o.status = "Accepted";
      if (!o.startedAt) o.startedAt = new Date().toISOString();
    });
    if (!out) return null;
    setActiveOrderId(orderId);
    logActivity(`Accepted order ${orderId} for ${out.order.customer}`, orderId);
    feedback("success");
    return out.order;
  }

  function startPicking(orderId) {
    const out = mutateOrder(orderId, (o) => {
      if (["New", "Accepted"].includes(o.status)) o.status = "Picking";
      if (!o.startedAt) o.startedAt = new Date().toISOString();
    });
    if (!out) return null;
    setActiveOrderId(orderId);
    logActivity(`Picking started on ${orderId}`, orderId);
    return out.order;
  }

  function setItemPickedQty(orderId, itemId, nextQty) {
    const res = mutateOrder(orderId, (o) => {
      const item = o.items.find((i) => i.id === itemId);
      if (!item) return null;
      if (["New", "Accepted"].includes(o.status)) {
        o.status = "Picking";
        if (!o.startedAt) o.startedAt = new Date().toISOString();
      }
      const clamped = Math.max(0, Math.min(item.qty, Number(nextQty) || 0));
      item.pickedQty = clamped;
      item.picked = clamped >= item.qty;
      if (item.picked) {
        item.outOfStock = false;
        item.qc.qtyMatch = true;
      } else {
        item.packed = false;
      }
      return item;
    });
    if (res?.result) {
      feedback(res.result.picked ? "success" : "tap");
      if (res.result.picked) logActivity(`Picked ${res.result.name} (${orderId})`, orderId);
    }
    return res?.result || null;
  }

  function verifyBarcode(orderId, rawCode) {
    const code = String(rawCode || "").trim();
    if (!code) return { ok: false, message: "Enter or scan a barcode." };

    const res = mutateOrder(orderId, (o) => {
      const item = o.items.find(
        (i) => i.barcode === code || i.sku.toLowerCase() === code.toLowerCase()
      );
      if (!item) return { ok: false, message: `Barcode "${code}" does not match any item in ${o.id}.` };
      if (item.outOfStock && item.substitution?.status !== "approved") {
        return { ok: false, message: `${item.name} is marked out of stock.` };
      }
      if (["New", "Accepted"].includes(o.status)) {
        o.status = "Picking";
        if (!o.startedAt) o.startedAt = new Date().toISOString();
      }
      const wasFull = item.picked && item.pickedQty >= item.qty;
      if (item.pickedQty < item.qty) {
        item.pickedQty += 1;
      }
      item.scanVerified = true;
      item.qc.barcodeMatch = true;
      item.picked = item.pickedQty >= item.qty;
      if (item.picked) {
        item.verified = true;
        item.qc.qtyMatch = true;
        item.qc.expiryOk = true;
        item.qc.packIntact = true;
      }
      return {
        ok: true,
        item,
        alreadyFull: wasFull,
        message: wasFull
          ? `Already verified: ${item.name} (${item.pickedQty}/${item.qty})`
          : item.picked
            ? `Verified ${item.name} (${item.pickedQty}/${item.qty})`
            : `Scanned ${item.name} (${item.pickedQty}/${item.qty})`
      };
    });

    if (!res) return { ok: false, message: "Order not found." };
    feedback(res.result.ok ? "success" : "error");
    if (res.result.ok) logActivity(`Scanned ${res.result.item.name} in ${orderId}`, orderId);
    return res.result;
  }

  function updateItemQC(orderId, itemId, qcPatch) {
    const res = mutateOrder(orderId, (o) => {
      const item = o.items.find((i) => i.id === itemId);
      if (!item) return null;
      item.qc = { ...item.qc, ...qcPatch };
      item.verified = Boolean(item.qc.barcodeMatch && item.qc.qtyMatch && item.qc.expiryOk && item.qc.packIntact);
      if (item.verified && !item.picked && !item.outOfStock) {
        item.pickedQty = item.qty;
        item.picked = true;
      }
      return item;
    });
    if (res?.result?.verified) feedback("success");
    return res?.result || null;
  }

  function verifyAllOrderItems(orderId) {
    const res = mutateOrder(orderId, (o) => {
      if (["New", "Accepted"].includes(o.status)) {
        o.status = "Picking";
        if (!o.startedAt) o.startedAt = new Date().toISOString();
      }
      o.items.forEach((item) => {
        if (item.outOfStock && item.substitution?.status !== "approved") return;
        item.pickedQty = item.qty;
        item.picked = true;
        item.verified = true;
        item.qc = { barcodeMatch: true, qtyMatch: true, expiryOk: true, packIntact: true };
      });
    });
    if (res) {
      logActivity(`Completed QC verification for ${orderId}`, orderId);
      feedback("success");
    }
    return res?.order || null;
  }

  function reportOutOfStock(orderId, itemId, unavailableQty, reason, note) {
    const res = mutateOrder(orderId, (o) => {
      const item = o.items.find((i) => i.id === itemId);
      if (!item) return null;
      if (["New", "Accepted"].includes(o.status)) {
        o.status = "Picking";
        if (!o.startedAt) o.startedAt = new Date().toISOString();
      }
      item.outOfStock = true;
      item.unavailableQty = Math.max(1, Math.min(item.qty, Number(unavailableQty) || 1));
      item.shortageReason = reason || "Shelf Empty";
      item.shortageNote = String(note || "").trim();
      item.picked = false;
      item.pickedQty = Math.max(0, item.qty - item.unavailableQty);
      item.packed = false;
      return item;
    });
    if (res?.result) {
      logActivity(`Reported shortage: ${res.result.name} in ${orderId} (${reason})`, orderId);
      pushNotification({
        title: `Shortage logged in ${orderId}`,
        body: `${res.result.name}: ${res.result.unavailableQty} unavailable (${reason}).`,
        href: `substitution.html?id=${encodeURIComponent(orderId)}&item=${encodeURIComponent(itemId)}`,
        orderId,
        tone: "warning"
      });
      feedback("tap");
    }
    return res?.result || null;
  }

  function clearOutOfStock(orderId, itemId) {
    const res = mutateOrder(orderId, (o) => {
      const item = o.items.find((i) => i.id === itemId);
      if (!item) return null;
      item.outOfStock = false;
      item.unavailableQty = 0;
      item.shortageReason = "";
      item.shortageNote = "";
      item.substitution = null;
      return item;
    });
    if (res?.result) {
      logActivity(`Restored stock flag for ${res.result.name} (${orderId})`, orderId);
      feedback("tap");
    }
    return res?.result || null;
  }

  function proposeSubstitution(orderId, itemId, replacement) {
    const res = mutateOrder(orderId, (o) => {
      const item = o.items.find((i) => i.id === itemId);
      if (!item) return null;
      const repPrice = Number(replacement.price) || item.price;
      item.outOfStock = true;
      item.substitution = {
        name: String(replacement.name || "").trim(),
        sku: replacement.sku || "CUSTOM-SUB",
        size: replacement.size || "Alt unit",
        price: repPrice,
        delta: repPrice - item.price,
        status: "pending",
        proposedAt: new Date().toISOString()
      };
      return item;
    });
    if (res?.result) {
      logActivity(`Proposed substitute ${res.result.substitution.name} for ${res.result.name} (${orderId})`, orderId);
      feedback("tap");
    }
    return res?.result || null;
  }

  function resolveSubstitution(orderId, itemId, decision) {
    const res = mutateOrder(orderId, (o) => {
      const item = o.items.find((i) => i.id === itemId);
      if (!item || !item.substitution) return null;
      item.substitution.status = decision;
      if (decision === "approved") {
        item.pickedQty = item.qty;
        item.picked = true;
        item.verified = true;
        item.qc.qtyMatch = true;
      } else {
        item.picked = false;
        item.pickedQty = 0;
        item.packed = false;
      }
      return item;
    });
    if (res?.result) {
      const label = decision === "approved" ? "approved" : "declined";
      logActivity(`Customer ${label} substitute for ${res.result.name} (${orderId})`, orderId);
      pushNotification({
        title: `Substitute ${label} (${orderId})`,
        body: `${res.result.substitution.name} was ${label} for ${res.result.name}.`,
        href: `picking.html?id=${encodeURIComponent(orderId)}`,
        orderId,
        tone: decision === "approved" ? "success" : "danger"
      });
      feedback(decision === "approved" ? "success" : "tap");
    }
    return res?.result || null;
  }

  function saveWeight(orderId, itemId, actualWeightKg) {
    const val = Number(actualWeightKg);
    if (!Number.isFinite(val) || val <= 0) return { ok: false, message: "Enter a positive weight in kg." };
    const res = mutateOrder(orderId, (o) => {
      const item = o.items.find((i) => i.id === itemId);
      if (!item) return null;
      if (["New", "Accepted"].includes(o.status)) {
        o.status = "Picking";
        if (!o.startedAt) o.startedAt = new Date().toISOString();
      }
      const expected = item.expectedWeightKg || 1.0;
      const varianceKg = Number((val - expected).toFixed(3));
      const variancePct = Number((((val - expected) / expected) * 100).toFixed(1));
      const adjustedPrice = Math.round((item.price / expected) * val);
      item.actualWeightKg = Number(val.toFixed(3));
      item.varianceKg = varianceKg;
      item.variancePct = variancePct;
      item.adjustedPrice = adjustedPrice;
      item.pickedQty = item.qty;
      item.picked = true;
      item.verified = true;
      item.qc.qtyMatch = true;
      return item;
    });
    if (!res?.result) return { ok: false, message: "Item not found." };
    logActivity(`Recorded weight ${val.toFixed(3)} kg for ${res.result.name} (${orderId})`, orderId);
    feedback("success");
    return { ok: true, item: res.result };
  }

  function toggleItemPacked(orderId, itemId, packed) {
    const res = mutateOrder(orderId, (o) => {
      const item = o.items.find((i) => i.id === itemId);
      if (!item) return null;
      if (!isItemPackable(item)) return { error: "Pick and verify this item before packing." };
      item.packed = Boolean(packed);
      if (o.items.some((i) => i.packed) && o.status === "Picking") {
        o.status = "Packing";
      }
      return item;
    });
    if (res?.result?.error) {
      feedback("error");
      return { ok: false, message: res.result.error };
    }
    feedback("tap");
    return { ok: true, item: res?.result };
  }

  function packAllVerified(orderId) {
    const res = mutateOrder(orderId, (o) => {
      const packable = o.items.filter(isItemPackable);
      if (!packable.length) return { error: "No picked items ready to pack yet." };
      const unpicked = o.items.filter((i) => !isItemResolved(i));
      if (unpicked.length) {
        return { error: `${unpicked.length} item(s) still need picking or shortage handling.` };
      }
      packable.forEach((i) => (i.packed = true));
      o.status = "Packing";
      return o;
    });
    if (res?.result?.error) {
      feedback("error");
      return { ok: false, message: res.result.error };
    }
    logActivity(`Packed all items for ${orderId}`, orderId);
    feedback("success");
    return { ok: true, order: res?.order };
  }

  function updatePackingMeta(orderId, patch) {
    const res = mutateOrder(orderId, (o) => {
      if (patch.bagCount !== undefined) o.bagCount = Math.max(1, Math.min(12, Number(patch.bagCount) || 1));
      if (patch.packingTags !== undefined) o.packingTags = patch.packingTags;
      return o;
    });
    return res?.order || null;
  }

  function markReadyForPickup(orderId) {
    const res = mutateOrder(orderId, (o) => {
      const unpicked = o.items.filter((i) => !isItemResolved(i));
      if (unpicked.length) return { error: `Complete picking for ${unpicked.length} item(s) first.` };
      const packable = o.items.filter(isItemPackable);
      if (packable.some((i) => !i.packed)) {
        return { error: "Pack all verified items before marking ready." };
      }
      o.status = "Ready for pickup";
      if (o.startedAt && !o.pickDurationSec) {
        o.pickDurationSec = Math.max(60, Math.round((Date.now() - new Date(o.startedAt).getTime()) / 1000));
      }
      return o;
    });
    if (res?.result?.error) {
      feedback("error");
      return { ok: false, message: res.result.error };
    }
    logActivity(`${orderId} sealed & marked Ready for pickup (Code ${res.order.code})`, orderId);
    pushNotification({
      title: `${orderId} ready for rider pickup`,
      body: `${res.order.bagCount} bag(s) staged at ${res.order.rider?.bay || "Bay #1"} · Code ${res.order.code}.`,
      href: `handover.html?id=${encodeURIComponent(orderId)}`,
      orderId,
      tone: "success"
    });
    feedback("success");
    return { ok: true, order: res.order };
  }

  function completeHandover(orderId, enteredCode) {
    const code = String(enteredCode || "").trim();
    const res = mutateOrder(orderId, (o) => {
      if (code !== o.code) return { error: "Handover code does not match. Verify with the rider." };
      const unpicked = o.items.filter((i) => !isItemResolved(i));
      if (unpicked.length) return { error: "Order still has unpicked items." };
      o.items.forEach((i) => {
        if (isItemPackable(i)) i.packed = true;
      });
      o.status = "Handed over";
      o.completedAt = new Date().toISOString();
      if (!o.pickDurationSec) {
        const start = o.startedAt ? new Date(o.startedAt).getTime() : Date.now() - 180000;
        o.pickDurationSec = Math.max(45, Math.round((Date.now() - start) / 1000));
      }
      return o;
    });
    if (!res) return { ok: false, message: "Order not found." };
    if (res.result?.error) {
      feedback("error");
      return { ok: false, message: res.result.error };
    }
    logActivity(`Handed over ${orderId} to ${res.order.rider?.name || "Rider"}`, orderId);
    pushNotification({
      title: `Handover complete: ${orderId}`,
      body: `Dispatched ${res.order.bagCount} bag(s) with ${res.order.rider?.name || "rider"}.`,
      href: `history.html`,
      orderId,
      tone: "success"
    });
    feedback("success");
    return { ok: true, order: res.order };
  }

  function simulateNewOrder() {
    const orders = getOrders();
    const seq = Number(localStorage.getItem(KEYS.SEQ) || "1043");
    localStorage.setItem(KEYS.SEQ, String(seq + 1));
    const template = EXTRA_ORDER_POOL[seq % EXTRA_ORDER_POOL.length];
    const id = `ORD-${seq}`;
    const code = String(100000 + ((seq * 7919) % 899999));
    const created = {
      id,
      status: "New",
      priority: template.priority,
      slot: template.slot,
      code,
      customer: template.customer,
      phone: "+91 98112 55320",
      zone: "Zone A",
      bagCount: 1,
      packingTags: ["Tamper Seal"],
      rider: template.rider,
      startedAt: null,
      completedAt: null,
      pickDurationSec: null,
      createdAt: new Date().toISOString(),
      items: template.items.map((x, idx) => createItem({ ...x, id: `${seq}-${idx + 1}` }, idx))
    };
    orders.unshift(created);
    saveOrders(orders);
    setActiveOrderId(id);
    logActivity(`New order ${id} arrived for ${created.customer}`, id);
    pushNotification({
      title: `New order assigned: ${id}`,
      body: `${created.items.length} products for ${created.customer} (${created.priority}).`,
      href: `order-details.html?id=${encodeURIComponent(id)}`,
      orderId: id,
      tone: "accent"
    });
    feedback("success");
    return created;
  }

  function resetDemoData() {
    writeJson(localStorage, KEYS.ORDERS, makeSeedOrders());
    writeJson(localStorage, KEYS.ACTIVITY, makeSeedActivity());
    writeJson(localStorage, KEYS.NOTIFICATIONS, makeSeedNotifications());
    localStorage.setItem(KEYS.ACTIVE_ID, "ORD-1042");
    localStorage.setItem(KEYS.SHIFT, "online");
    localStorage.setItem(KEYS.SEQ, "1043");
    feedback("tap");
  }

  function getMetrics() {
    const orders = getOrders();
    const prefs = getPrefs();
    const allItems = orders.flatMap((o) => o.items);
    const completed = orders.filter((o) => o.status === "Handed over");
    const ready = orders.filter((o) => o.status === "Ready for pickup");
    const active = orders.filter((o) => ["Accepted", "Picking", "Packing"].includes(o.status));
    const pending = orders.filter((o) => o.status === "New");
    const pickedItems = allItems.filter((i) => i.picked).length;
    const scanVerified = allItems.filter((i) => i.scanVerified).length;
    const oosItems = allItems.filter((i) => i.outOfStock && i.substitution?.status !== "approved").length;
    const subApproved = allItems.filter((i) => i.substitution?.status === "approved").length;
    const durations = orders.map((o) => o.pickDurationSec).filter((d) => Number.isFinite(d) && d > 0);
    const avgSec = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;
    const accuracyPct = pickedItems ? Math.max(92, Math.round(((pickedItems - oosItems * 0.25) / pickedItems) * 100)) : 100;
    const scanRatePct = pickedItems ? Math.round((scanVerified / pickedItems) * 100) : 0;
    return {
      totalOrders: orders.length,
      pendingCount: pending.length,
      activeCount: active.length,
      readyCount: ready.length,
      completedCount: completed.length,
      pickedItems,
      totalItems: allItems.length,
      scanVerified,
      scanRatePct,
      oosItems,
      subApproved,
      avgSec,
      accuracyPct,
      dailyTarget: prefs.dailyTarget || 15
    };
  }

  window.PickerStore = {
    DEFAULT_ACCOUNT,
    CATALOG_SUBSTITUTES,
    getSession,
    requestLoginOtp,
    getPendingLoginOtp,
    signInWithOtp,
    signOut,
    getPrefs,
    updatePrefs,
    isOnShift,
    toggleShift,
    getOrders,
    getOrder,
    getActiveOrderId,
    setActiveOrderId,
    getOrderProgress,
    isItemResolved,
    isItemPackable,
    getActivity,
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    acceptOrder,
    startPicking,
    setItemPickedQty,
    verifyBarcode,
    updateItemQC,
    verifyAllOrderItems,
    reportOutOfStock,
    clearOutOfStock,
    proposeSubstitution,
    resolveSubstitution,
    saveWeight,
    toggleItemPacked,
    packAllVerified,
    updatePackingMeta,
    markReadyForPickup,
    completeHandover,
    simulateNewOrder,
    resetDemoData,
    getMetrics,
    feedback
  };
})();
