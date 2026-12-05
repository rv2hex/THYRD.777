/* THRYD. — Third Eye
   One rack, five pieces, five turning cards. Hover pulls out, drag turns,
   click opens details, WhatsApp takes the booking. No backend. */

/* Store config — the only thing to change for a new client. */
const STORE = {
  whatsapp: "919136306780",           // THRYD — from the @thryd.777 link-in-bio
  instagram: "https://www.instagram.com/thryd.777/",
  email: "hello@thryd.co",
  currency: "$",
};

/* Demo notice — set notice to "" when the store goes live. */
const DEMO = {
  notice: "Demo site for now — this is a preview build. Orders aren't processed here; book on WhatsApp.",
  oncePerSession: true,
};

/* Phones turn a coat with a sideways swipe; vertical swipes still scroll. */
const COARSE = window.matchMedia("(hover:none), (pointer:coarse)");

const PRODUCTS = [
  {
    id: "evil-prince",
    name: "The Evil Prince",
    price: 890,
    type: "Long coat",
    fit: "Roomy",
    tone: "Ink / silver",
    desc: "A long, double-breasted coat cut roomy through the body — silver frogging, a chain across the chest, velvet cuffs. Heavy enough to hang loose, sharp enough to wear out.",
    views: {
      side:    "assets/products/evil-prince/1_side.png",
      front:   "assets/products/evil-prince/1_front.png",
      back:    "assets/products/evil-prince/1_back.png",
      sideRev: "assets/products/evil-prince/1_side.png",
    },
    hooks: { side: 2.19, front: 2.57, back: 2.57 },
  },
  {
    id: "evil-queen",
    name: "The Evil Queen",
    price: 1180,
    type: "Court dress",
    fit: "Full cut",
    tone: "Ink / gold",
    desc: "A floor-sweeping court dress in gold-embroidered brocade — corseted waist, full skirt and a train that drags. Done in ink and gold, meant to be seen twice.",
    views: {
      side:    "assets/products/evil-queen/Evil_princess_side.png",
      front:   "assets/products/evil-queen/Evil_princess_front.png",
      back:    "assets/products/evil-queen/Evil_princess_back.png",
      sideRev: "assets/products/evil-queen/Evil_princess_side.png",
    },
    hooks: { side: 1.51, front: 1.84, back: 1.08 },
  },
  {
    id: "leather-n-rough",
    name: "Leather N' Rough",
    price: 1240,
    type: "Leather trench",
    fit: "Boxy",
    tone: "Washed black",
    desc: "Waxed leather trench with buckled straps, a D-ring harness and a stand collar. Cut long and boxy, built for weather and worn open.",
    views: {
      side:    "assets/products/leather-n-rough/2_side.png",
      front:   "assets/products/leather-n-rough/2_front.png",
      back:    "assets/products/leather-n-rough/2_back.png",
      sideRev: "assets/products/leather-n-rough/2_side.png",
    },
    hooks: { side: 2.67, front: 2.55, back: 2.54 },
  },
  {
    id: "f-vampire",
    name: "The Vampire, Femme",
    price: 1090,
    type: "Coat dress",
    fit: "Oversized",
    tone: "Ink / oxblood",
    desc: "A brocade coat dress with a high collar and a nipped waist, lined in blood-red satin. Wear it open, let it hang — it moves either way.",
    views: {
      side:    "assets/products/f-vampire/female_side.png",
      front:   "assets/products/f-vampire/female_front.png",
      back:    "assets/products/f-vampire/Female_back.png",
      sideRev: "assets/products/f-vampire/female_side.png",
    },
    hooks: { side: 2.50, front: 1.58, back: 1.12 },
  },
  {
    id: "vampire",
    name: "The Vampire",
    price: 980,
    type: "Tailcoat",
    fit: "Roomy",
    tone: "Ink / crimson",
    desc: "A brocade tailcoat with a notched lapel, watch chains and a blood-red satin lining. Roomy through the shoulders, made to move.",
    views: {
      side:    "assets/products/vampire/3_side.png",
      front:   "assets/products/vampire/3_front.png",
      back:    "assets/products/vampire/3_back.png",
      sideRev: "assets/products/vampire/3_side.png",
    },
    hooks: { side: 2.79, front: 1.49, back: 1.54 },
  },
];

const VIEWS = ["side", "front", "sideRev", "back"];  // turn right: side → front → OTHER side → back
const STEP = 90;     // 360/4 = 90° per view
const SIZES = ["XS", "S", "M", "L", "XL"];
const money = (n) => STORE.currency + n.toLocaleString("en-US");

const pieces = [];
let active = null;        // product-view piece currently on stage
let activeSize = "M";
const bag = [];           // { product, size, qty }

/* ---------------- WhatsApp booking ---------------- */
const waLink = (text) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;
function waProductLink(p, size) {
  const msg = `Hi THRYD! I'd like to book ${p.name} (${money(p.price)})` +
    (size ? ` — size ${size}.` : `. I'll confirm my size on chat.`);
  return waLink(msg);
}

/* ---------------- build the rail ---------------- */
function buildRack(products, mount) {
  const GAPS = [0, 12, 3, 16, 7];        // uneven spacing, like a real rail
  products.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.className = "rack-piece";
    btn.dataset.id = p.id;
    btn.style.setProperty("--hook", p.hooks.side);
    btn.style.marginInlineStart = (i ? GAPS[i % GAPS.length] : 0) + "px";
    btn.setAttribute("aria-label", COARSE.matches
      ? `${p.name} — ${money(p.price)}. Swipe sideways to turn, tap for details.`
      : `${p.name} — ${money(p.price)}. Drag to turn, click for details.`);

    const swing = document.createElement("span");   // this is what sways in the wind
    swing.className = "swing";

    const turn = document.createElement("div");
    turn.className = "turn";

    const imgs = VIEWS.map((v) => {
      const im = document.createElement("img");
      im.className = "turn-layer";
      im.src = p.views[v];
      im.alt = `${p.name} — ${v} view`;
      im.draggable = false;
      if (v === "sideRev") im.dataset.flip = "1";   // mirrored other-side view
      im.style.top = -(p.hooks[v.replace("Rev", "")] * 2 + 2).toFixed(2) + "%";   // bar rests in the hook's crook
      turn.appendChild(im);
      return im;
    });

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.innerHTML = `${p.name} · <b>${money(p.price)}</b>`;

    swing.append(turn, tag);
    btn.appendChild(swing);
    mount.appendChild(btn);

    const pc = { p, btn, swing, imgs, angle: 0, anim: null, pinned: false,
                 dragging: false, sw: 0, swv: 0, swOn: false };
    pieces.push(pc);
    wire(pc);
    paint(pc);
  });
}

/* ---------------- rotation ---------------- */
const norm = (d) => ((d + 180) % 360 + 360) % 360 - 180;

function paint(state) {
  state.imgs.forEach((img, i) => {
    const d = norm(state.angle - i * STEP);
    const ad = Math.abs(d);
    const op = Math.min(1, Math.max(0, (75 - ad) / 30));
    img.style.opacity = op.toFixed(3);
    img.style.visibility = op > 0.004 ? "visible" : "hidden";
    img.style.zIndex = ad <= 45 ? 3 : 1;                 // nearest face on top
    /* mirror the "other side" view — inline so it survives rotateY */
    img.style.transform = `translateX(-50%) perspective(1400px) rotateY(${d.toFixed(2)}deg)` +
      (img.dataset.flip ? " scaleX(-1)" : "");
  });
}

function spin(state, target, ms = 520) {
  cancelAnimationFrame(state.anim);
  const from = state.angle;
  const delta = target - from;
  if (Math.abs(delta) < 0.4) { state.angle = target; paint(state); return; }
  const t0 = performance.now();
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const step = () => {
    const t = Math.min(1, Math.max(0, (performance.now() - t0) / ms));
    state.angle = from + delta * ease(t);
    paint(state);
    if (t < 1) state.anim = requestAnimationFrame(step);
    else { state.angle = target; paint(state); state.anim = null; }
  };
  state.anim = requestAnimationFrame(step);
}

const nearest = (state, t) => t + 360 * Math.round((state.angle - t) / 360);
const toFront = (state) => spin(state, nearest(state, 90));
const toSide  = (state) => spin(state, nearest(state, 0));
const snap    = (state, ms = 420) => spin(state, Math.round(state.angle / STEP) * STEP, ms);

/* Settle on the nearest face. A short flick — or a deliberate slow drag —
   advances exactly one face; it can never coast past the side the drag was
   aiming at. */
function settle(state, v = 0, moved = 0, startAngle = state.angle) {
  const base = Math.round(state.angle / STEP) * STEP;
  const startBase = Math.round(startAngle / STEP) * STEP;
  const dir = Math.sign(v || (state.angle - startAngle));
  const flicked = Math.abs(v) > 0.08 || moved > 32;
  const target = moved < 90 && flicked && base === startBase && dir
    ? base + dir * STEP
    : base;
  spin(state, nearest(state, target), 380);
  return target;
}

/* ---------------- wind: every cloth sways on its own ---------------- */
/* neighbours feel it when one cloth is pulled, dragged or dropped */
function disturb(src, strength) {
  const si = pieces.indexOf(src);
  pieces.forEach((o, j) => {
    if (o === src) return;
    const d = Math.max(1, Math.abs(j - si));
    o.swv = Math.max(-10, Math.min(10, o.swv + strength * (j > si ? 1 : -1) / (d * d)));
  });
}

/* each coat has its own breath of air — different tempo, same breeze */
const GUST = [[0.52, 0.4], [0.71, 2.2], [0.44, 4.1], [0.63, 5.5], [0.57, 1.3]];
let windLast = performance.now();

function windTick(now) {
  const dt = Math.min(0.05, Math.max(0, (now - windLast) / 1000));
  windLast = now;
  const t = now / 1000;
  pieces.forEach((pc, i) => {
    const [f, ph] = GUST[i % GUST.length];
    const held = pc.btn.classList.contains("out") ? 0.22 : 1;   // in hand → nearly still
    const air = held * (0.7 * Math.sin(t * f + ph) + 0.25 * Math.sin(t * f * 2.7 + ph * 1.7));
    pc.swv += (air - 1.5 * pc.sw - 0.35 * pc.swv) * dt;         // light spring + damping
    pc.sw += pc.swv * dt;
    if (pc.sw > 4)  { pc.sw = 4;  pc.swv = Math.min(pc.swv, 0); }
    if (pc.sw < -4) { pc.sw = -4; pc.swv = Math.max(pc.swv, 0); }
    if (Math.abs(pc.sw) > 0.01 || Math.abs(pc.swv) > 0.01 || pc.swOn) {
      pc.swing.style.transform = `rotate(${pc.sw.toFixed(3)}deg)`;
      pc.swOn = Math.abs(pc.sw) > 0.01 || Math.abs(pc.swv) > 0.01;
    }
  });
  requestAnimationFrame(windTick);
}
requestAnimationFrame(windTick);

/* a stray breeze every few seconds so the rail never feels frozen */
setInterval(() => {
  const pc = pieces[(Math.random() * pieces.length) | 0];
  if (pc) pc.swv += (Math.random() * 2 - 1) * 1.1;
}, 4600);

/* ---------------- interaction ---------------- */
const railItems = document.getElementById("railItems");
let rackFocus = null;                // the piece currently held out (mouse)
let touchFocus = null;               // the piece turned out on a phone

/* The reference rail: the held piece turns to the front and the rest slide
   along the pipe to make room — the neighbours feel the hanger move. */
function rackSpread(focus, base = 26, step = 10) {
  const at = pieces.indexOf(focus);
  pieces.forEach((pc, i) => {
    if (pc === focus) { pc.btn.style.setProperty("--spread", "0px"); return; }
    const d = i - at;
    const push = base + Math.min(Math.abs(d) - 1, 2) * step;   // 26 / 36 / 46px
    pc.btn.style.setProperty("--spread", (Math.sign(d) * push).toFixed(1) + "px");
  });
}
function rackClearSpread() {
  pieces.forEach((pc) => pc.btn.style.setProperty("--spread", "0px"));
}
function rackFocusOn(pc, turn = true) {
  if (rackFocus && rackFocus !== pc) {
    rackFocus.btn.classList.remove("out");
    toSide(rackFocus);
  }
  rackFocus = pc;
  railItems.classList.add("focusing");
  pc.btn.classList.add("out");
  rackSpread(pc);
  if (turn) toFront(pc);
  disturb(pc, 1.7);                  // it pushes air → the others sway
}
function rackFocusOff(pc) {
  if (rackFocus !== pc || pc.pinned || pc.dragging) return;
  rackFocus = null;
  pc.btn.classList.remove("out");
  toSide(pc);
  disturb(pc, -1.1);
  if (touchFocus) {
    rackSpread(touchFocus, 32, 12);   // a turned phone piece keeps its room
  } else {
    railItems.classList.remove("focusing");
    rackClearSpread();
  }
}
function rackClearFocus(turnToSide = false) {
  rackFocus = null;
  touchFocus = null;
  railItems.classList.remove("focusing");
  pieces.forEach((pc) => {
    pc.btn.classList.remove("out");
    pc.btn.classList.remove("is-turned");
    pc.btn.style.setProperty("--spread", "0px");
    if (turnToSide && !pc.dragging) toSide(pc);
  });
}

/* on a phone the turned piece opens its neighbours up; no lift, no tag,
   just the same hanger reaction the mouse gets on desktop */
function rackTouchFocus(pc, angle) {
  const face = ((Math.round(angle / STEP) % 4) + 4) % 4;
  if (face === 0) {
    if (touchFocus !== pc) return;
    touchFocus = null;
    pc.btn.classList.remove("is-turned");
    railItems.classList.remove("focusing");
    rackClearSpread();
    return;
  }
  if (touchFocus && touchFocus !== pc) {
    touchFocus.btn.classList.remove("is-turned");
    toSide(touchFocus);
  }
  touchFocus = pc;
  pc.btn.classList.add("is-turned");
  railItems.classList.add("focusing");
  rackSpread(pc, 32, 12);
  rackCenterPiece(pc);               // slide the rack so the wide face fits
}

function rackCenterPiece(pc) {
  if (!PHONE_RACK.matches || !rackRail) return;
  const cluster = rackCluster.getBoundingClientRect();
  const b = pc.btn.getBoundingClientRect();
  const inCluster = (b.left + b.width / 2) - cluster.left;
  const pieceCenter = rackCluster.offsetLeft + inCluster;
  rackSetOffset(rackRail.clientWidth / 2 - pieceCenter, true);
}

function wire(pc) {
  const { btn } = pc;
  let startX = 0, startY = 0, startAngle = 0, moved = 0, lastX = 0, lastT = 0, vAng = 0;
  let axis = null;                   // null → undecided; "x" turns; "y" scrolls
  let touch = false;

  const pullOut = () => rackFocusOn(pc);
  const putBack = () => rackFocusOff(pc);

  btn.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "touch" || COARSE.matches || pc.dragging) return;
    pullOut();
  });
  btn.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "touch" || COARSE.matches) return;
    // Ignore the synthetic leave fired right after a drag: the pointer was
    // captured, so leaving the element then is not a real "moved away".
    if (pc.justDragged) { pc.justDragged = false; return; }
    putBack();
  });

  btn.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    touch = e.pointerType !== "mouse";
    axis = null;
    pc.dragging = true; moved = 0; vAng = 0;
    startX = lastX = e.clientX;
    startY = e.clientY;
    startAngle = pc.angle;
    lastT = performance.now();
    cancelAnimationFrame(pc.anim);
    if (!touch) {
      try { btn.setPointerCapture(e.pointerId); } catch {}
      pullOut();
    }
    /* touch gets implicit pointer capture, and no lift/tag — just the turn */
  });

  btn.addEventListener("pointermove", (e) => {
    if (!pc.dragging) return;
    const dxTotal = e.clientX - startX;
    const dyTotal = e.clientY - startY;

    if (axis === null) {
      if (Math.abs(dxTotal) < 6 && Math.abs(dyTotal) < 6) return;
      /* a vertical swipe belongs to the page: let the browser scroll */
      if (touch && Math.abs(dyTotal) > Math.abs(dxTotal) * 0.9) {
        axis = "y";
        pc.dragging = false;
        return;
      }
      axis = "x";
    }
    if (axis !== "x") return;

    if (!touch && !btn.classList.contains("out")) pullOut();

    const now = performance.now();
    const dx = e.clientX - lastX;
    const dt = Math.max(1, now - lastT);
    const dAng = dx * 0.5;                   // drag left → turns the other way
    moved = Math.max(moved, Math.abs(dxTotal));
    pc.angle += dAng;
    vAng = dAng / dt;
    disturb(pc, dAng * 0.07);                // brushing past the others
    lastX = e.clientX; lastT = now;
    paint(pc);
  });

  btn.addEventListener("pointerup", () => {
    if (!pc.dragging) return;
    pc.dragging = false;
    if (axis === "y") return;
    if (moved < 8) {
      if (!touch) pc.justDragged = true;
      openPview(pc.p.id);
      return;
    }
    if (!touch) pc.justDragged = true;
    const target = settle(pc, vAng, moved, startAngle);
    if (touch) rackTouchFocus(pc, target);
  });

  /* a browser scroll cancels the pointer — don't treat that as a tap */
  btn.addEventListener("pointercancel", () => {
    if (!pc.dragging) return;
    pc.dragging = false;
    if (axis === "x") snap(pc, 300);
  });

  /* keyboard */
  btn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      rackFocusOn(pc, false);
      const i = Math.round(pc.angle / STEP) + (e.key === "ArrowLeft" ? -1 : 1);
      spin(pc, nearest(pc, STEP * ((i % 4 + 4) % 4)));
    }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPview(pc.p.id); }
  });
}

/* ---------------- collection cards ---------------- */
const cardsMount = document.getElementById("cards");

function buildCards(products, mount) {
  products.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "card reveal";
    card.dataset.id = p.id;
    card.style.setProperty("--i", i);
    card.style.setProperty("--d", (i * 0.07).toFixed(2) + "s");

    const stage = document.createElement("div");
    stage.className = "card-stage";
    stage.tabIndex = 0;
    stage.setAttribute("role", "group");
    stage.setAttribute("aria-label", COARSE.matches
      ? `${p.name} — tap for details`
      : `${p.name} — drag or use arrow keys to turn, Enter for details`);

    const bar = document.createElement("span");
    bar.className = "card-bar";

    const turn = document.createElement("div");
    turn.className = "card-turn";
    turn.style.setProperty("--hook", p.hooks.side);

    const imgs = VIEWS.map((v) => {
      const im = document.createElement("img");
      im.className = "turn-layer";
      im.src = p.views[v];
      im.alt = `${p.name} — ${v} view`;
      im.draggable = false;
      im.loading = "lazy";
      if (v === "sideRev") im.dataset.flip = "1";
      im.style.top = -(p.hooks[v.replace("Rev", "")] + 1.4).toFixed(2) + "%";   // hook sits over the card bar
      turn.appendChild(im);
      return im;
    });

    const priceTag = document.createElement("span");
    priceTag.className = "card-tag";
    priceTag.textContent = money(p.price);

    const hint = document.createElement("span");
    hint.className = "card-hint";
    hint.textContent = "↔ drag to turn";

    stage.append(bar, turn, priceTag, hint);

    const info = document.createElement("div");
    info.className = "card-info";
    info.innerHTML = `
      <h3>${p.name}</h3>
      <p class="card-price">${money(p.price)}</p>
      <p class="card-meta">${p.fit} · ${p.tone}</p>`;

    const actions = document.createElement("div");
    actions.className = "card-actions";
    actions.innerHTML = `
      <a class="card-book" href="${waProductLink(p)}" target="_blank" rel="noopener">Book on WhatsApp <span>↗</span></a>
      <button class="card-open" type="button">Sizes &amp; details</button>`;

    const top = document.createElement("div");
    top.className = "card-top";
    top.innerHTML = `<span class="card-no">0${i + 1}</span><span class="card-kind">${p.type}</span>`;

    card.append(top, stage, info, actions);
    mount.appendChild(card);

    /* state shaped like a rack piece so paint / spin / fling are shared */
    const st = { p, imgs, angle: 90, anim: null, dragging: false, wheelTimer: null, justDragged: false };
    paint(st);
    wireCard(card, st, p);

    actions.querySelector(".card-open").addEventListener("click", () => openProduct(p.id));
  });
}

function wireCard(card, st, p) {
  const stage = card.querySelector(".card-stage");

  /* touch: tap opens; the page keeps its scroll */
  if (COARSE.matches) {
    stage.addEventListener("click", () => openProduct(p.id));
    stage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProduct(p.id); }
    });
    return;
  }

  let startX = 0, lastX = 0, lastT = 0, v = 0, moved = 0, startAngle = st.angle;

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    st.dragging = true; moved = 0; v = 0;
    startX = lastX = e.clientX;
    startAngle = st.angle;
    lastT = performance.now();
    cancelAnimationFrame(st.anim);
    stage.setPointerCapture(e.pointerId);
    card.classList.add("turning");
  });

  stage.addEventListener("pointermove", (e) => {
    if (!st.dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dt = Math.max(1, now - lastT);
    moved = Math.max(moved, Math.abs(e.clientX - startX));
    st.angle += dx * 0.55;
    v = (dx * 0.55) / dt;
    lastX = e.clientX; lastT = now;
    paint(st);
  });

  stage.addEventListener("pointerup", () => {
    if (!st.dragging) return;
    st.dragging = false;
    card.classList.remove("turning");
    if (moved < 6) { openProduct(p.id); return; }
    st.justDragged = true;
    settle(st, v, moved, startAngle);
  });

  stage.addEventListener("pointercancel", () => {
    if (!st.dragging) return;
    st.dragging = false;
    card.classList.remove("turning");
    snap(st);
  });

  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const i = Math.round(st.angle / STEP) + (e.key === "ArrowLeft" ? -1 : 1);
      spin(st, nearest(st, STEP * ((i % 4 + 4) % 4)));
    }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProduct(p.id); }
  });
}

/* open the rail gallery from a card — same view as the hero */
function openProduct(id) {
  openPview(id);
}

/* ---------------- product view ----------------
   The preview is the rail, not a cut-out floating in a sheet. The piece
   hangs from its own hook on a full-width pipe, neighbours peek in at the
   edges, and the buy panel sits under the rail. */
const pview    = document.getElementById("pview");
const pvStage  = document.getElementById("pvStage");
const pvRail   = document.getElementById("pvRail");
const pvSizes  = document.getElementById("pvSizes");
const pvDots   = document.getElementById("pvDots");
const pvBook   = document.getElementById("pvBook");
const pvAdd    = document.getElementById("pvAdd");
const pvClose  = document.getElementById("pvClose");
const bagPanel = document.getElementById("bag");
const ckPanel  = document.getElementById("checkoutPanel");
const scrim    = document.getElementById("scrim");
const menu     = document.getElementById("menu");
const menuBtn  = document.getElementById("menuBtn");

const pvPieces = [];
let pvActive = 0;
let pvLastFocus = null;
let pvWheelTimer = null;

/* keep the page still while an overlay is open */
function syncLock() {
  const open = !pview.hidden || !bagPanel.hidden || !ckPanel.hidden || !menu.hidden;
  document.body.classList.toggle("locked", open);
}

/* one hanging piece per product */
function buildProductView() {
  PRODUCTS.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pv-piece";
    btn.dataset.id = p.id;
    btn.style.setProperty("--hook", p.hooks.side);
    btn.setAttribute("aria-label", `${p.name} — ${money(p.price)}`);

    const swing = document.createElement("span");
    swing.className = "pv-swing";

    const turn = document.createElement("div");
    turn.className = "pv-turn";

    const imgs = VIEWS.map((v) => {
      const im = document.createElement("img");
      im.className = "turn-layer";
      im.src = p.views[v];
      im.alt = `${p.name} — ${v} view`;
      im.draggable = false;
      if (v === "sideRev") im.dataset.flip = "1";
      /* same hook seating as the hero rack: the crook's centre lands on
         the bar's centreline, so the pipe passes through the hook */
      im.style.top = -(p.hooks[v.replace("Rev", "")] - 0.1).toFixed(2) + "%";
      turn.appendChild(im);
      return im;
    });

    const tag = document.createElement("span");
    tag.className = "pv-tag";
    tag.innerHTML = `<span class="pv-tag-brand">THRYD.</span><span class="pv-tag-price">${money(p.price)}</span>`;

    swing.append(turn, tag);
    btn.appendChild(swing);
    pvRail.appendChild(btn);

    const st = { p, imgs, btn, angle: 90, anim: null, dragging: false, ar: 0.6, index: i };
    paint(st);
    pvPieces.push(st);
    wirePviewPiece(st);

    /* the box is as wide as the widest view, so turning stays centred */
    const setAr = () => {
      let ar = 0;
      imgs.forEach((im) => {
        if (im.naturalWidth && im.naturalHeight) ar = Math.max(ar, im.naturalWidth / im.naturalHeight);
      });
      if (!ar) return;
      st.ar = ar;
      btn.style.setProperty("--ar", ar.toFixed(3));
      if (!pview.hidden && pvActive === i) pvLayout();
    };
    imgs.forEach((im) => {
      if (im.naturalWidth) setAr();
      else im.addEventListener("load", setAr, { once: true });
    });
  });

  pvDots.innerHTML = PRODUCTS.map((p, i) =>
    `<button type="button" class="pview-dot${i === 0 ? " on" : ""}" data-i="${i}" aria-label="${p.name} — ${money(p.price)}"></button>`).join("");

  pvDots.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) pvShow(Number(b.dataset.i));
  });
}

function wirePviewPiece(st) {
  const { btn } = st;
  let startX = 0, lastX = 0, lastT = 0, v = 0, moved = 0, startAngle = st.angle;

  btn.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    st.dragging = true; moved = 0; v = 0;
    startX = lastX = e.clientX;
    startAngle = st.angle;
    lastT = performance.now();
    cancelAnimationFrame(st.anim);
    try { btn.setPointerCapture(e.pointerId); } catch {}
  });

  btn.addEventListener("pointermove", (e) => {
    if (!st.dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dt = Math.max(1, now - lastT);
    moved = Math.max(moved, Math.abs(e.clientX - startX));
    lastX = e.clientX; lastT = now;
    if (st.index !== pvActive) return;     // neighbours are a picker, not a turntable
    st.angle += dx * 0.5;
    v = (dx * 0.5) / dt;
    paint(st);
  });

  const end = () => {
    if (!st.dragging) return;
    st.dragging = false;
    if (moved < 6) {
      if (st.index !== pvActive) pvShow(st.index);
      return;
    }
    if (st.index !== pvActive) return;
    settle(st, v, moved, startAngle);
  };
  btn.addEventListener("pointerup", end);
  btn.addEventListener("pointercancel", end);
}

/* where every piece sits on the rail for the current selection */
function pvLayout() {
  if (pview.hidden) return;
  const stageH = pvStage.clientHeight;
  const h = Math.max(170, stageH - 24);
  const ar = pvPieces[pvActive] ? pvPieces[pvActive].ar : 0.6;
  pvRail.style.setProperty("--pv-h", h.toFixed(1) + "px");

  const boxW = h * ar;
  const spacing = Math.min(window.innerWidth * 0.42, Math.max(boxW * 0.82, 230));
  const n = pvPieces.length;

  pvPieces.forEach((st) => {
    /* the rail loops: the last pieces hang to the left of the first one */
    let d = st.index - pvActive;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    const ad = Math.abs(d);

    /* the piece that wraps from one far end to the other would fly across
       the stage — it sits at the faded edge, so let it teleport there */
    const jump = st.slot !== undefined &&
      Math.abs(st.slot) === Math.floor(n / 2) && Math.abs(d) === Math.floor(n / 2) &&
      Math.sign(st.slot) !== Math.sign(d);
    if (jump) st.btn.style.transition = "none";
    st.slot = d;

    const s = ad === 0 ? 1 : Math.max(0.4, 0.6 - (ad - 1) * 0.04);
    st.btn.style.setProperty("--dx", (d * spacing).toFixed(1) + "px");
    st.btn.style.setProperty("--s", s.toFixed(3));
    st.btn.style.opacity = ad === 0 ? 1 : Math.max(0.16, 0.55 - (ad - 1) * 0.13);
    st.btn.style.zIndex = String(12 - ad);
    st.btn.classList.toggle("is-active", ad === 0);
    st.btn.tabIndex = ad === 0 ? 0 : -1;

    if (jump) {
      void st.btn.offsetWidth;          // commit the new spot with no tween
      st.btn.style.transition = "";
    }
  });
}

function renderSizes() {
  if (!active) return;
  pvSizes.innerHTML = SIZES.map((s) =>
    `<button type="button" data-size="${s}" class="${s === activeSize ? "on" : ""}" aria-pressed="${s === activeSize}">${s}</button>`).join("");
  pvBook.href = waProductLink(active.p, activeSize);
}

function pvRender(p) {
  document.getElementById("pvIndex").textContent = String(pvActive + 1).padStart(2, "0");
  document.getElementById("pvKind").textContent = `${p.type} · ${p.fit} · ${p.tone}`;
  document.getElementById("pvName").textContent = p.name;
  document.getElementById("pvPrice").textContent = money(p.price);
  document.getElementById("pvDesc").textContent = p.desc;
  renderSizes();
  [...pvDots.children].forEach((d, i) => d.classList.toggle("on", i === pvActive));
  pview.setAttribute("aria-label", `${p.name} — ${money(p.price)}`);
}

function pvShow(i) {
  const n = PRODUCTS.length;
  pvActive = ((i % n) + n) % n;
  activeSize = "M";
  active = pvPieces[pvActive];
  pvRender(active.p);
  pvLayout();
}

function openPview(id) {
  const i = PRODUCTS.findIndex((p) => p.id === id);
  if (i < 0) return;
  closeMenu();
  bagPanel.hidden = true;
  ckPanel.hidden = true;
  scrim.hidden = true;
  pvLastFocus = document.activeElement;
  pvActive = i;
  activeSize = "M";
  active = pvPieces[i];
  pvPieces.forEach((st) => st.btn.classList.remove("out"));
  spin(active, nearest(active, 90), 0);   // open on the front view
  pview.hidden = false;
  pview.classList.remove("closing");
  pvRender(active.p);
  pvLayout();
  pvAdd.textContent = "Add to bag";
  rackClearFocus(true);
  syncLock();
  requestAnimationFrame(() => pvLayout());
  pview.focus({ preventScroll: true });
}

function closePview(instant = false) {
  if (pview.hidden) return;
  const finish = () => {
    pview.hidden = true;
    pview.classList.remove("closing");
    active = null;
    syncLock();
  };
  if (instant || prefersReduced()) finish();
  else {
    pview.classList.add("closing");
    setTimeout(finish, 190);
  }
  rackClearFocus(true);
  if (pvLastFocus && pvLastFocus.focus) pvLastFocus.focus({ preventScroll: true });
}

/* wheel turns the piece on the rail, without trapping the page behind */
pvStage.addEventListener("wheel", (e) => {
  if (pview.hidden || !active) return;
  e.preventDefault();
  cancelAnimationFrame(active.anim);
  active.angle -= (e.deltaY || e.deltaX) * 0.25;
  paint(active);
  clearTimeout(pvWheelTimer);
  pvWheelTimer = setTimeout(() => snap(active, 300), 160);
}, { passive: false });

/* the rail keeps its proportions when the window changes */
window.addEventListener("resize", () => { if (!pview.hidden) pvLayout(); });

/* ---------------- phone rack pan ----------------
   The rail is a physical rack on phones: bigger pieces, two full in
   view, the neighbours cut off at the edges. Slide the empty rail or
   use the arrows. Dragging a coat still turns it — panning only starts
   on the rail itself. */
const rackRail = document.getElementById("rail");
const rackCluster = document.getElementById("cluster");
const rackPrev = document.getElementById("rackPrev");
const rackNext = document.getElementById("rackNext");
const PHONE_RACK = window.matchMedia("(max-width: 600px)");
const rackPan = {
  offset: 0, max: 0, piece: 0,
  startX: 0, startY: 0, startOffset: 0,
  dragging: false, moved: false, pointerId: null, captureEl: null,
};
let rackPhone = PHONE_RACK.matches;

function rackSetOffset(next, animate = true) {
  rackPan.offset = Math.max(-rackPan.max, Math.min(rackPan.max, next));
  rackCluster.classList.toggle("is-dragging", !animate);
  rackCluster.style.transform = Math.abs(rackPan.offset) > 0.5
    ? `translate3d(${rackPan.offset.toFixed(2)}px,0,0)`
    : "";
  if (rackPrev) rackPrev.disabled = !PHONE_RACK.matches || rackPan.offset <= -rackPan.max + 0.5;
  if (rackNext) rackNext.disabled = !PHONE_RACK.matches || rackPan.offset >= rackPan.max - 0.5;
}

function rackMeasure(initial = false) {
  if (!PHONE_RACK.matches) {
    rackPan.max = 0;
    rackPan.offset = 0;
    rackCluster.classList.remove("is-dragging");
    rackCluster.style.transform = "";
    if (rackPrev) rackPrev.disabled = true;
    if (rackNext) rackNext.disabled = true;
    return;
  }
  const first = rackCluster.querySelector(".rack-piece");
  rackPan.piece = first ? first.offsetWidth : 0;
  /* leave enough travel to bring the first or last hanger to the middle —
     the pipe simply shows empty at that end, like a real rail */
  rackPan.max = Math.max(0, (rackCluster.offsetWidth - rackPan.piece) / 2);
  if (initial) rackPan.offset = Math.min(rackPan.piece / 2, rackPan.max);
  rackSetOffset(rackPan.offset, true);
}

function rackStep(dir) {
  if (!PHONE_RACK.matches) return;
  rackSetOffset(rackPan.offset + dir * rackPan.piece, true);
}

function rackEndPan(e) {
  if (!rackPan.dragging) return;
  rackPan.dragging = false;
  rackPan.moved = false;
  rackCluster.classList.remove("is-dragging");
  rackRail.classList.remove("is-panning");
  rackMove?.classList.remove("is-panning");
  const el = rackPan.captureEl;
  if (el && rackPan.pointerId != null && el.hasPointerCapture?.(rackPan.pointerId)) {
    try { el.releasePointerCapture(rackPan.pointerId); } catch {}
  }
  rackPan.captureEl = null;
  rackPan.pointerId = null;
  rackSetOffset(rackPan.offset, true);
}

function rackPointerDown(e) {
  if (!PHONE_RACK.matches) return;
  if (e.target.closest(".rack-piece") || e.target.closest(".rack-move button")) return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  rackPan.startX = e.clientX;
  rackPan.startY = e.clientY;
  rackPan.startOffset = rackPan.offset;
  rackPan.dragging = true;
  rackPan.moved = false;
  rackPan.pointerId = e.pointerId;
  rackPan.captureEl = e.currentTarget;
  rackCluster.classList.add("is-dragging");
  rackRail.classList.add("is-panning");
  rackMove?.classList.add("is-panning");
  try { rackPan.captureEl.setPointerCapture(e.pointerId); } catch {}
}

function rackPointerMove(e) {
  if (!rackPan.dragging || e.pointerId !== rackPan.pointerId) return;
  const dx = e.clientX - rackPan.startX;
  const dy = e.clientY - rackPan.startY;
  if (!rackPan.moved) {
    if (Math.abs(dx) < 6) return;
    if (Math.abs(dx) <= Math.abs(dy)) { rackEndPan(e); return; }
    rackPan.moved = true;
  }
  e.preventDefault();
  rackSetOffset(rackPan.startOffset + dx, false);
}

function initRackPan() {
  if (!rackRail || !rackCluster) return;
  rackPrev?.addEventListener("click", () => rackStep(-1));
  rackNext?.addEventListener("click", () => rackStep(1));
  rackRail.addEventListener("pointerdown", rackPointerDown);
  rackMove?.addEventListener("pointerdown", rackPointerDown);
  window.addEventListener("pointermove", rackPointerMove, { passive: false });
  window.addEventListener("pointerup", rackEndPan);
  window.addEventListener("pointercancel", rackEndPan);

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const now = PHONE_RACK.matches;
      const switched = now !== rackPhone;
      rackPhone = now;
      rackMeasure(switched);
    }, 120);
  });

  requestAnimationFrame(() => rackMeasure(true));
}

pvClose.onclick = () => closePview();
pvSizes.addEventListener("click", (e) => {
  const b = e.target.closest("[data-size]");
  if (!b) return;
  activeSize = b.dataset.size;
  renderSizes();
});
document.getElementById("pvBag").onclick = () => {
  closePview(true);
  openBag();
};

/* ---------------- bag ---------------- */
function renderBag() {
  const count = bag.reduce((n, i) => n + i.qty, 0);
  document.getElementById("bagCount").textContent = count;
  document.getElementById("pvBagCount").textContent = count;
  document.getElementById("bagTotal").textContent =
    money(bag.reduce((n, i) => n + i.qty * i.product.price, 0));

  document.getElementById("bagItems").innerHTML = bag.length
    ? bag.map((i) => `
      <li>
        <img src="${i.product.views.front}" alt="${i.product.name}" />
        <div class="bi">
          <strong>${i.product.name}</strong>
          <span>Size ${i.size} · ${money(i.product.price)} × ${i.qty}</span>
        </div>
        <button class="bi-del" data-del="${i.product.id}-${i.size}" aria-label="Remove">✕</button>
      </li>`).join("")
    : `<li class="bag-empty">Your bag is empty.</li>`;
}

pvAdd.onclick = () => {
  if (!active) return;
  const line = bag.find((i) => i.product.id === active.p.id && i.size === activeSize);
  line ? line.qty++ : bag.push({ product: active.p, size: activeSize, qty: 1 });
  renderBag();
  pvAdd.textContent = "Added ✓";
  setTimeout(() => { pvAdd.textContent = "Add to bag"; }, 1200);
};

function closeBag() {
  bagPanel.hidden = true;
  scrim.hidden = true;
  syncLock();
}
function openBag() {
  closeMenu();
  closeCheckout();
  closePview(true);
  bagPanel.hidden = false;
  scrim.hidden = false;
  syncLock();
}
document.getElementById("bagBtn").onclick = openBag;
document.getElementById("bagClose").onclick = closeBag;
scrim.onclick = () => {
  if (!ckPanel.hidden) closeCheckout();
  else if (!bagPanel.hidden) closeBag();
  else scrim.hidden = true;
  syncLock();
};

/* Drag a bottom sheet down to dismiss it. Only the sheet's head starts the
   gesture, so swiping on the sizes or the CTAs never closes the panel. */
function sheetSwipe(el, close) {
  let y0 = null, t0 = 0;
  el.addEventListener("touchstart", (e) => {
    if (e.target.closest("button,a,input,textarea,select")) return;
    if (e.touches[0].clientY - el.getBoundingClientRect().top > 130) return;
    y0 = e.touches[0].clientY;
    t0 = performance.now();
  }, { passive: true });
  el.addEventListener("touchmove", (e) => {
    if (y0 === null) return;
    const dy = e.touches[0].clientY - y0;
    if (dy > 0) el.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  const end = (e) => {
    if (y0 === null) return;
    const dy = e.changedTouches[0].clientY - y0;
    const vel = dy / Math.max(1, performance.now() - t0);
    y0 = null;
    el.style.transform = "";
    if (dy > 80 || vel > 0.55) close();
  };
  el.addEventListener("touchend", end, { passive: true });
  el.addEventListener("touchcancel", () => { y0 = null; el.style.transform = ""; }, { passive: true });
}
sheetSwipe(bagPanel, closeBag);
sheetSwipe(ckPanel, closeCheckout);
document.getElementById("bagItems").addEventListener("click", (e) => {
  const d = e.target.closest("[data-del]");
  if (!d) return;
  const i = bag.findIndex((x) => `${x.product.id}-${x.size}` === d.dataset.del);
  if (i > -1) bag.splice(i, 1);
  renderBag();
});

/* ---------------- checkout ----------------
   No payment gateway: the order is handed off on WhatsApp, which is how a
   small studio actually confirms size + delivery. */
const ckForm    = document.getElementById("ckForm");
const ckError   = document.getElementById("ckError");
const ckFields  = ["ckName", "ckPhone", "ckCity"].map((id) => document.getElementById(id));
const ckNotes   = document.getElementById("ckNotes");

const ckTotal = () => bag.reduce((n, i) => n + i.qty * i.product.price, 0);

function renderCheckout() {
  document.getElementById("ckItems").innerHTML = bag.map((i) => `
    <li>
      <div>${i.product.name}<em>Size ${i.size} · ${money(i.product.price)} × ${i.qty}</em></div>
      <span>${money(i.product.price * i.qty)}</span>
    </li>`).join("");
  document.getElementById("ckTotal").textContent = money(ckTotal());
}

function openCheckout() {
  if (!bag.length) return;
  closeMenu();
  renderCheckout();
  ckError.hidden = true;
  closePview(true);
  bagPanel.hidden = true;
  ckPanel.hidden = false;
  scrim.hidden = false;
  syncLock();
  ckFields[0].focus({ preventScroll: true });
}

function closeCheckout() {
  ckPanel.hidden = true;
  scrim.hidden = true;
  syncLock();
}

/* crude but honest: an Indian mobile, or anything with 7+ digits */
function phoneLooksValid(v) {
  return (v.match(/\d/g) || []).length >= 7;
}

function orderMessage() {
  const [name, phone, city] = ckFields.map((f) => f.value.trim());
  const lines = [
    "Hi THRYD! Order from the website.",
    "",
    ...bag.map((i) => `• ${i.product.name} — size ${i.size}, qty ${i.qty} (${money(i.product.price * i.qty)})`),
    "",
    `Total: ${money(ckTotal())}`,
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `City: ${city}`,
  ];
  const notes = ckNotes.value.trim();
  if (notes) lines.push(`Notes: ${notes}`);
  return lines.join("\n");
}

ckForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const missing = ckFields.find((f) => !f.value.trim());
  const badPhone = ckFields[1].value.trim() && !phoneLooksValid(ckFields[1].value);

  ckFields.forEach((f) => f.removeAttribute("aria-invalid"));

  if (missing) {
    missing.setAttribute("aria-invalid", "true");
    ckError.textContent = "Please fill in your name, phone and city.";
    ckError.hidden = false;
    missing.focus();
    return;
  }
  if (badPhone) {
    ckFields[1].setAttribute("aria-invalid", "true");
    ckError.textContent = "That phone number looks too short — check it?";
    ckError.hidden = false;
    ckFields[1].focus();
    return;
  }

  ckError.hidden = true;
  const url = waLink(orderMessage());
  window.open(url, "_blank", "noopener");
});

document.getElementById("checkout").onclick = openCheckout;
document.getElementById("checkoutClose").onclick = closeCheckout;

/* ---------------- mobile menu ---------------- */
function openMenu() {
  if (!menu.hidden) return;
  closePview(true);
  bagPanel.hidden = true;
  ckPanel.hidden = true;
  scrim.hidden = true;
  menu.hidden = false;
  menuBtn.setAttribute("aria-expanded", "true");
  menuBtn.setAttribute("aria-label", "Close menu");
  document.body.classList.add("menu-open");
  syncLock();
}
function closeMenu() {
  if (menu.hidden) return;
  menu.hidden = true;
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Open menu");
  document.body.classList.remove("menu-open");
  syncLock();
}
menuBtn.onclick = () => (menu.hidden ? openMenu() : closeMenu());
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

/* ---------------- header, nav, reveals ---------------- */
const header = document.getElementById("top");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* close overlays when a page link is followed */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", () => {
    closePview(true);
    if (!bagPanel.hidden) closeBag();
    if (!ckPanel.hidden) closeCheckout();
    closeMenu();
  });
});

/* active nav link */
const navLinks = [...document.querySelectorAll("[data-nav]")];
const navSections = navLinks.map((a) => document.getElementById(a.dataset.nav)).filter(Boolean);
if ("IntersectionObserver" in window) {
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("active", a.dataset.nav === en.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
  navSections.forEach((s) => navIO.observe(s));
}

/* scroll reveals */
function initReveals() {
  const els = [...document.querySelectorAll(".reveal")];
  if (!("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      io.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  els.forEach((el) => io.observe(el));
}

/* ---------------- motion extras (ReactBits ports, vanilla) ---------------- */
const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* BlurText — split headings into words, blur them in */
function initSplits() {
  const els = [...document.querySelectorAll("[data-split]")];

  els.forEach((el) => {
    let idx = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          if (!child.textContent.trim()) return;
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span");
            w.className = "w";
            w.style.setProperty("--w", idx++);
            w.textContent = part;
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          walk(child);
        }
      });
    };
    walk(el);
    el.classList.add("split");
  });

  if (prefersReduced() || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("in"));
    return;
  }

  const heroH1 = document.querySelector(".hero h1[data-split]");
  requestAnimationFrame(() => requestAnimationFrame(() => { if (heroH1) heroH1.classList.add("in"); }));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      io.unobserve(en.target);
    });
  }, { threshold: 0.18 });
  els.forEach((el) => { if (el !== heroH1) io.observe(el); });
}

function initMotion() {
  const reduced = prefersReduced();

  /* SpotlightCard — card glow follows the cursor */
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
    });
  });

  /* Magnet — the red CTA leans toward the cursor */
  if (!reduced) {
    document.querySelectorAll(".btn-red").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${(x * 0.2).toFixed(1)}px, ${(y * 0.28).toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ClickSpark — red sparks from the pointer */
  if (!reduced) {
    const host = document.createElement("div");
    host.className = "sparks";
    document.body.appendChild(host);
    document.addEventListener("pointerdown", (e) => {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const s = document.createElement("i");
        const a = (i / n) * 360 + Math.random() * 20;
        const dist = 25 + Math.random() * 30;
        const rad = (a * Math.PI) / 180;
        s.style.left = e.clientX + "px";
        s.style.top = e.clientY + "px";
        s.style.setProperty("--a", a.toFixed(0) + "deg");
        s.style.setProperty("--dx", (Math.cos(rad) * dist).toFixed(1) + "px");
        s.style.setProperty("--dy", (Math.sin(rad) * dist).toFixed(1) + "px");
        s.style.animationDelay = (i * 3) + "ms";
        s.addEventListener("animationend", () => s.remove());
        host.appendChild(s);
      }
    }, { passive: true });
  }

  /* scroll progress */
  const bar = document.createElement("div");
  bar.className = "progress";
  document.body.appendChild(bar);
  const updateBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0})`;
  };
  window.addEventListener("scroll", updateBar, { passive: true });
  window.addEventListener("resize", updateBar);
  updateBar();

  /* CountUp — the red stat band */
  const band = document.querySelector(".stat-band");
  if (band) {
    const nums = [...band.querySelectorAll("[data-count]")];
    const run = () => nums.forEach((el) => {
      if (el.dataset.done) return;
      el.dataset.done = "1";
      const target = Number(el.dataset.count) || 0;
      const pad = el.dataset.pad === "1";
      const padTo = el.textContent.trim().length;
      const t0 = performance.now();
      const dur = 1400;
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        const v = Math.round(target * (1 - Math.pow(1 - t, 3)));
        el.textContent = pad ? String(v).padStart(padTo, "0") : String(v);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    if (reduced || !("IntersectionObserver" in window)) run();
    else {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((en) => en.isIntersecting)) { run(); io.disconnect(); }
      }, { threshold: 0.4 });
      io.observe(band);
    }
  }

  /* TiltedCard — the about logo sticker tilts under the cursor */
  const logoCard = document.querySelector(".about-logo");
  if (logoCard && !reduced) {
    logoCard.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = logoCard.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      logoCard.style.transform =
        `perspective(800px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    });
    logoCard.addEventListener("pointerleave", () => { logoCard.style.transform = ""; });
  }
}

/* close the menu if the viewport grows past the mobile breakpoint */
window.addEventListener("resize", () => {
  if (window.innerWidth > 1000 && !menu.hidden) closeMenu();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMenu();
    closeCheckout();
    bagPanel.hidden = true;
    closePview(true);
    scrim.hidden = true;
    syncLock();
    return;
  }
  if (!pview.hidden) {
    if (e.key === "ArrowRight") { e.preventDefault(); pvShow(pvActive + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); pvShow(pvActive - 1); }
  }
});

/* ---------------- go ---------------- */
buildRack(PRODUCTS, document.getElementById("cluster"));
buildProductView();
initRackPan();
buildCards(PRODUCTS, cardsMount);
initSplits();
initReveals();
initMotion();
PRODUCTS.forEach((p) => VIEWS.forEach((v) => { new Image().src = p.views[v]; }));
renderBag();
syncLock();

/* demo notice — once per session so reloads don't nag */
(function demoNotice() {
  if (!DEMO.notice) return;
  try {
    if (DEMO.oncePerSession && sessionStorage.getItem("thryd.demoSeen")) return;
    sessionStorage.setItem("thryd.demoSeen", "1");
  } catch (e) {}
  setTimeout(() => window.alert(DEMO.notice), 700);
})();
