(function () {
  "use strict";
  const C = window.WEDDING;
  const M = window.Minimi || {};
  const API = window.WeddingAPI;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chevron =
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="#666" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------------- 공통 ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function legacyCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    ta.remove();
    return ok;
  }

  async function copy(text, done = "복사되었습니다") {
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (e) {}
    }
    if (!ok) ok = legacyCopy(text);
    toast(ok ? done : `복사가 안 되면 길게 눌러 주세요: ${text}`);
  }

  let locks = 0;
  const lock = () => (++locks, document.body.classList.add("lock"));
  const unlock = () => {
    locks = Math.max(0, locks - 1);
    if (!locks) document.body.classList.remove("lock");
  };

  /* ---------------- 인트로 ---------------- */
  function intro() {
    const el = $("#intro");
    lock();
    let closed = false;
    const done = () => {
      if (closed) return;
      closed = true;
      el.classList.add("is-done");
      unlock();
      setTimeout(() => el.remove(), 1000);
    };
    el.addEventListener("click", done);
    setTimeout(done, 1700);
  }

  /* ---------------- 메인 ---------------- */
  function hero() {
    $("#heroGroom").textContent = C.groom.name;
    $("#heroBride").textContent = C.bride.name;
    $("#heroDate").textContent = C.dateText;
    $("#heroVenue").textContent = C.venue.hall;
    const box = $(".hero__sparkles");
    for (let i = 0; i < 16; i++) {
      const s = document.createElement("i");
      const size = 3 + Math.random() * 5;
      s.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${
        7 + Math.random() * 7
      }s;animation-delay:${-Math.random() * 12}s;opacity:${0.5 + Math.random() * 0.5}`;
      box.appendChild(s);
    }
  }

  function greeting() {
    $("#greetingText").innerHTML = C.greeting.map((l) => (l ? `<p>${esc(l)}</p>` : '<p class="gap"></p>')).join("");
    const row = (p, rel, name, cls) =>
      `<div class="parents__row"><span class="parents__p">${esc(p.father)}·${esc(p.mother)}의 ${esc(rel)}</span><span class="parents__n ${cls}">${esc(name)}</span></div>`;
    $("#parents").innerHTML =
      row(C.groom, C.groom.relation, C.groom.name, "parents__n--g") + row(C.bride, C.bride.relation, C.bride.name, "parents__n--b");
  }

  /* ---------------- 달력 / 카운트다운 ---------------- */
  const KST = 9 * 3600e3;
  const kstDay = (d) => {
    const t = new Date(d.getTime() + KST);
    return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  };

  function calendar() {
    const target = new Date(C.date);
    const k = new Date(target.getTime() + KST);
    const y = k.getUTCFullYear();
    const m = k.getUTCMonth();
    const day = k.getUTCDate();
    $("#dateKorean").textContent = C.dateKorean;
    $("#calMonth").textContent = `${m + 1}월`;
    const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
    const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const hol = new Set((C.holidays || []).map((s) => Number(s.slice(-2)) + "|" + s.slice(0, 7)));
    const ym = `${y}-${String(m + 1).padStart(2, "0")}`;
    let h = ["일", "월", "화", "수", "목", "금", "토"]
      .map((w, i) => `<span class="wk ${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${w}</span>`)
      .join("");
    for (let i = 0; i < first; i++) h += "<span></span>";
    for (let d = 1; d <= last; d++) {
      const wd = (first + d - 1) % 7;
      const cls = [wd === 0 ? "sun" : wd === 6 ? "sat" : "", hol.has(d + "|" + ym) ? "hol" : "", d === day ? "on" : ""].join(" ");
      h += `<span class="${cls}">${d === day ? `<b>${d}</b>` : d}</span>`;
    }
    $("#calGrid").innerHTML = h;

    const nums = {};
    $$("#countdown .count__num").forEach((n) => (nums[n.dataset.k] = n));
    const dday = $("#dday");
    const names = `<span class="g">${esc(C.groom.name)}</span><span class="h">♥</span><span class="b">${esc(C.bride.name)}</span>`;
    const tick = () => {
      const now = new Date();
      let diff = Math.max(0, target - now);
      const d = Math.floor(diff / 864e5);
      diff -= d * 864e5;
      const hh = Math.floor(diff / 36e5);
      diff -= hh * 36e5;
      const mm = Math.floor(diff / 6e4);
      const ss = Math.floor((diff - mm * 6e4) / 1e3);
      nums.d.textContent = d;
      nums.h.textContent = String(hh).padStart(2, "0");
      nums.m.textContent = String(mm).padStart(2, "0");
      nums.s.textContent = String(ss).padStart(2, "0");
      const left = Math.round((kstDay(target) - kstDay(now)) / 864e5);
      if (left > 0) dday.innerHTML = `${names}의 결혼식이 <span class="n">${left}일</span> 남았습니다.`;
      else if (left === 0) dday.innerHTML = `오늘은 ${names}의 결혼식 날입니다.`;
      else dday.innerHTML = `${names}의 결혼식이 <span class="n">${-left}일</span> 지났습니다.`;
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- 갤러리 ---------------- */
  function gallery() {
    const track = $("#galTrack");
    const list = C.gallery;
    track.innerHTML = list
      .map(
        (n, i) =>
          `<div class="gal__item" data-i="${i}"><img src="images/gallery/${n}_s.webp" alt="" loading="${
            i < 2 ? "eager" : "lazy"
          }" draggable="false"></div>`
      )
      .join("");
    const items = $$(".gal__item", track);
    const prev = $("#galPrev");
    const next = $("#galNext");
    const count = $("#galCount");
    let cur = 0;
    const update = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bd = Infinity;
      items.forEach((it, i) => {
        const c = it.offsetLeft + it.offsetWidth / 2;
        const dd = Math.abs(c - mid);
        if (dd < bd) (bd = dd), (best = i);
      });
      cur = best;
      count.textContent = `${cur + 1} / ${list.length}`;
      prev.disabled = cur === 0;
      next.disabled = cur === list.length - 1;
    };
    const go = (i) => {
      const it = items[Math.max(0, Math.min(items.length - 1, i))];
      track.scrollTo({ left: it.offsetLeft - (track.clientWidth - it.offsetWidth) / 2, behavior: "smooth" });
    };
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    prev.addEventListener("click", () => go(cur - 1));
    next.addEventListener("click", () => go(cur + 1));
    // 사진 크게 보기·길게 눌러 저장 막기
    document.addEventListener("contextmenu", (e) => {
      if (e.target.closest(".gal, .hero__frame")) e.preventDefault();
    });
    update();
  }

  function lightbox(start) {
    const lb = $("#lightbox");
    const tr = $("#lbTrack");
    const cnt = $("#lbCount");
    if (!tr.children.length) {
      tr.innerHTML = C.gallery
        .map((n) => `<figure><img src="images/gallery/${n}.webp" alt="" loading="lazy" draggable="false"></figure>`)
        .join("");
      tr.addEventListener(
        "scroll",
        () => {
          const i = Math.round(tr.scrollLeft / tr.clientWidth);
          cnt.textContent = `${i + 1} / ${C.gallery.length}`;
        },
        { passive: true }
      );
      $("#lbClose").addEventListener("click", closeLb);
      lb.addEventListener("click", (e) => {
        if (e.target.tagName === "FIGURE") closeLb();
      });
    }
    lb.hidden = false;
    lock();
    tr.scrollLeft = start * tr.clientWidth;
    cnt.textContent = `${start + 1} / ${C.gallery.length}`;
    function closeLb() {
      if (lb.hidden) return;
      lb.hidden = true;
      unlock();
    }
    lb._close = closeLb;
  }

  /* ---------------- 오시는 길 ---------------- */
  function venueSection() {
    const v = C.venue;
    $("#locHall").textContent = v.hall;
    $("#locAddr").textContent = v.address;
    $("#copyAddr").addEventListener("click", () => copy(v.address, "주소가 복사되었습니다"));

    const name = encodeURIComponent(v.name);
    $("#naviNaver").href = `https://map.naver.com/p/search/${name}`;
    $("#naviKakao").href = `https://map.kakao.com/link/to/${name},${v.lat},${v.lng}`;
    $("#naviTmap").addEventListener("click", (e) => {
      e.preventDefault();
      if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        toast("T MAP은 휴대폰에서 열 수 있어요");
        return;
      }
      location_href(`tmap://route?goalname=${name}&goalx=${v.lng}&goaly=${v.lat}`);
    });
    function location_href(u) {
      window.location.href = u;
    }

    $("#transport").innerHTML = C.transport
      .map(
        (t) =>
          `<div class="acc__item"><button class="acc__head" type="button"><span>${esc(t.title)}</span>${chevron}</button><div class="acc__body">${esc(
            t.body
          )}</div></div>`
      )
      .join("");
    accordion($("#transport"));

    // 지도 (화면 가까이 왔을 때 로드)
    const wrap = $("#mapWrap");
    const io = new IntersectionObserver(
      (ents) => {
        if (ents.some((e) => e.isIntersecting)) {
          io.disconnect();
          initMap();
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(wrap);

    function initMap() {
      if (!window.L) {
        $("#map").innerHTML = `<p style="padding:90px 0;margin:0;font-size:13px;color:#888">지도를 불러오지 못했어요</p>`;
        return;
      }
      const map = L.map("map", {
        center: [v.lat, v.lng],
        zoom: 17,
        zoomControl: false,
        dragging: false,
        scrollWheelZoom: false,
        touchZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
        tap: false,
        attributionControl: true,
      });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      const icon = L.divIcon({
        className: "",
        iconSize: [30, 40],
        iconAnchor: [15, 40],
        html: '<svg class="pin" viewBox="0 0 30 40"><path d="M15 39C15 39 28 24 28 14A13 13 0 0 0 2 14C2 24 15 39 15 39Z" fill="#8b7e5e" stroke="#fff" stroke-width="2"/><circle cx="15" cy="14" r="5" fill="#fff"/></svg>',
      });
      L.marker([v.lat, v.lng], { icon })
        .addTo(map)
        .bindTooltip(v.name, { permanent: true, direction: "top", offset: [0, -38], className: "map-label" });
      $("#mapLock").addEventListener("click", () => {
        wrap.classList.add("is-active");
        map.dragging.enable();
        map.touchZoom.enable();
        map.doubleClickZoom.enable();
        map.scrollWheelZoom.enable();
        L.control.zoom({ position: "topright" }).addTo(map);
      });
    }
  }

  function accordion(root) {
    root.addEventListener("click", (e) => {
      const h = e.target.closest(".acc__head");
      if (!h) return;
      const it = h.parentElement;
      const open = it.classList.contains("is-open");
      $$(".acc__item", root).forEach((x) => x.classList.remove("is-open"));
      if (!open) it.classList.add("is-open");
    });
  }

  /* ---------------- 계좌 ---------------- */
  function accounts() {
    const grp = (title, cls, list) =>
      `<div class="acc__item"><button class="acc__head ${cls}" type="button"><span>${title}</span>${chevron}</button><div class="acc__body">${list
        .map(
          (a) =>
            `<div class="bank"><div><div class="bank__who">${esc(a.role)}<b>${esc(a.name)}</b></div><div class="bank__num">${esc(a.bank)} ${esc(
              a.number
            )}</div></div><button class="bank__copy" type="button" data-copy="${esc(a.bank + " " + a.number)}">복사</button></div>`
        )
        .join("")}</div></div>`;
    const root = $("#accounts");
    root.innerHTML = grp("신랑 측", "acc__head--g", C.accounts.groom) + grp("신부 측", "acc__head--b", C.accounts.bride);
    accordion(root);
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-copy]");
      if (b) copy(b.dataset.copy, "계좌번호가 복사되었습니다");
    });
  }

  /* ---------------- 참석 여부 ---------------- */
  function rsvp() {
    const f = $("#rsvpForm");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const side = f.side.value;
      const attend = f.attend.value;
      const name = f.name.value.trim();
      if (!side) return toast("하객 구분을 선택해 주세요");
      if (!attend) return toast("참석 여부를 선택해 주세요");
      if (!name) return toast("성함을 입력해 주세요");
      const btn = $("button[type=submit]", f);
      btn.disabled = true;
      try {
        await API.createRsvp({ side, attend, name });
        f.reset();
        toast("참석 여부가 전달되었습니다. 감사합니다!");
      } catch (err) {
        toast(err.message || "전송하지 못했어요");
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ---------------- 미니미 방명록 (넓은 마당) ---------------- */
  const YW = 1080; // 마당 좌표: 가로 3화면
  const YH = 500;
  const AREA = { x0: 26, x1: 1054, y0: 224, y1: 396 };
  const COUPLE = { x: 540, y: 240 };
  const UNIT = 74; // 미니미 기본 폭
  const MINE_KEY = "minimi_mine_v1";
  const gb = { items: [], mine: null, visible: false };
  try {
    gb.mine = JSON.parse(localStorage.getItem(MINE_KEY) || "null");
  } catch (e) {}
  const saveMine = (m) => {
    gb.mine = m;
    try {
      if (m) localStorage.setItem(MINE_KEY, JSON.stringify(m));
      else localStorage.removeItem(MINE_KEY);
    } catch (e) {}
  };
  const mineItem = () => gb.mine && gb.items.find((x) => x.id === gb.mine.id);
  const scaleAt = (y) => 0.56 + ((y - AREA.y0) / (AREA.y1 - AREA.y0)) * 0.26;
  const clampPos = (p) => ({
    x: Math.round(Math.min(AREA.x1, Math.max(AREA.x0, p.x))),
    y: Math.round(Math.min(AREA.y1, Math.max(AREA.y0, p.y))),
  });
  const nearCouple = (p) => Math.abs(p.x - COUPLE.x) < 75 && p.y < COUPLE.y + 34;
  // 신랑신부 자리는 비워 두기
  const offCouple = (p) => (nearCouple(p) ? { x: p.x, y: COUPLE.y + 36 } : p);

  // 위치를 저장하지 않은 미니미는 id 로 자리를 정함 (누가 봐도 같은 자리)
  function hashPos(id) {
    let h = 2166136261;
    for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const r1 = ((h >>> 0) % 10007) / 10007;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const r2 = ((h >>> 0) % 10009) / 10009;
    const p = { x: AREA.x0 + r1 * (AREA.x1 - AREA.x0), y: AREA.y0 + r2 * (AREA.y1 - AREA.y0) };
    if (nearCouple(p)) p.y = COUPLE.y + 50 + r2 * 80;
    return clampPos(p);
  }
  const posOf = (raw, id) =>
    raw && typeof raw.x === "number" && typeof raw.y === "number" ? clampPos(raw) : hashPos(id);

  function yardDecor() {
    const bz = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    const cols = ["#ffe7a3", "#f7c3cf", "#cfe6f6", "#d9efc8"];
    let s = "";
    let k = 0;
    for (const [x0, y0, cx, cy, x1, y1] of [
      [360, 96, 450, 138, 540, 104],
      [540, 104, 630, 70, 720, 104],
    ]) {
      for (let t = 0.1; t < 1; t += 0.16) {
        const x = bz(t, x0, cx, x1);
        const y = bz(t, y0, cy, y1);
        s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 5}" stroke="#bda98c" stroke-width="1"/><circle cx="${x}" cy="${y + 8}" r="4" fill="${
          cols[k++ % 4]
        }" stroke="#bda98c" stroke-width="1"/>`;
      }
    }
    $("#bulbs").innerHTML = s;
    let seed = 7;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const fc = ["#fff", "#f7c3cf", "#fde28a", "#d8c8f0"];
    let f = "";
    for (let i = 0; i < 70; i++) {
      const x = 8 + rnd() * 1064;
      const y = 200 + rnd() * 290;
      const c = fc[i % 4];
      const r = 2.2 + rnd() * 1.2;
      f += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle cx="-${r}" r="${r}" fill="${c}"/><circle cx="${r}" r="${r}" fill="${c}"/><circle cy="-${r}" r="${r}" fill="${c}"/><circle cy="${r}" r="${r}" fill="${c}"/><circle r="${
        r * 0.7
      }" fill="#f2b04f"/></g>`;
    }
    for (let i = 0; i < 50; i++) {
      const x = 8 + rnd() * 1064;
      const y = 200 + rnd() * 290;
      f += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l2 -6 l2 6 m-1 0 l3 -5" stroke="#a7c287" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    }
    $("#flowers").innerHTML = f;
  }

  function place(el, p, scale = scaleAt(p.y)) {
    el.style.left = (p.x / YW) * 100 + "%";
    el.style.top = (p.y / YH) * 100 + "%";
    el.style.width = ((UNIT * scale) / YW) * 100 + "%";
    el.style.zIndex = Math.round(p.y);
  }

  function mmEl({ cfg, name, p, cls = "", data = "", delay = 0 }) {
    const w = ((UNIT * scaleAt(p.y)) / YW) * 100;
    return `<button type="button" class="mm ${cls}" ${data} style="left:${(p.x / YW) * 100}%;top:${(p.y / YH) * 100}%;width:${w}%;z-index:${Math.round(
      p.y
    )};--d:${delay}s"><span class="mm__name">${esc(name)}</span><span class="mm__body">${M.svg(cfg)}</span></button>`;
  }

  function renderCouple() {
    const nm = `${C.groom.name} · ${C.bride.name}`;
    const w = ((UNIT * 0.84 * 1.72) / YW) * 100;
    $("#yardCouple").innerHTML = `<button type="button" class="mm mm--couple" data-couple="1" style="left:${(COUPLE.x / YW) * 100}%;top:${
      (COUPLE.y / YH) * 100
    }%;width:${w}%;z-index:${COUPLE.y}"><span class="mm__name">${esc(nm)}</span><span class="mm__pair">${M.svg(M.GROOM)}${M.svg(
      M.BRIDE
    )}</span></button>`;
    $("#yardTitle").textContent = `${C.groom.short}♥${C.bride.short}의 미니홈피`;
    $("#yardCouple").dataset.names = nm;
  }

  function renderYard() {
    $("#yardGuests").innerHTML = gb.items
      .map((it, i) => {
        const mine = gb.mine && it.id === gb.mine.id;
        return mmEl({
          cfg: it.avatar,
          name: it.name,
          p: it.pos,
          cls: mine ? "mm--mine" : "",
          data: `data-id="${esc(it.id)}"`,
          delay: -((i * 0.37) % 3.2).toFixed(2),
        });
      })
      .join("");
    $("#yardCount").textContent = gb.items.length;
    const mi = mineItem();
    $("#openMaker").textContent = mi ? "내 미니미 꾸미기" : "미니미 만들기";
    $("#yardGuide").textContent = mi ? "잔디를 누르면 걸어가고, 끌어서 옮길 수도 있어요" : "이름과 한마디만 쓰면 바로 들어가요";
    hideBubble();
  }

  // 말풍선을 마당(트랙) 안에서, 지금 보이는 화면 밖으로 나가지 않게
  function bubbleAt(b, btn) {
    const track = $("#yardTrack");
    const stage = $("#yardStage");
    const tr = track.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2 - tr.left;
    const half = b.offsetWidth / 2;
    const left = Math.max(stage.scrollLeft + half + 6, Math.min(stage.scrollLeft + stage.clientWidth - half - 6, cx));
    b.style.left = left + "px";
    b.style.top = r.top - tr.top + "px";
    b.style.setProperty("--tail", `${half + (cx - left)}px`);
  }

  function showBubble(btn, title, msg) {
    const b = $("#yardBubble");
    b.innerHTML = `<b>${esc(title)}</b>${esc(msg)}`;
    b.hidden = false;
    bubbleAt(b, btn);
    $("#yardChat").hidden = true;
    btn.classList.remove("is-hop");
    void btn.offsetWidth;
    btn.classList.add("is-hop");
  }
  function hideBubble() {
    const b = $("#yardBubble");
    if (b) b.hidden = true;
  }

  // 가끔 하객 머리 위에 한마디가 짧게 떠요
  function chatter() {
    setInterval(() => {
      if (!gb.visible || document.hidden || !$("#yardBubble").hidden) return;
      const stage = $("#yardStage");
      const sr = stage.getBoundingClientRect();
      const els = $$("#yardGuests .mm").filter((el) => {
        const it = gb.items.find((x) => x.id === el.dataset.id);
        if (!it || !it.message) return false;
        const r = el.getBoundingClientRect();
        return r.left > sr.left + 10 && r.right < sr.right - 10;
      });
      if (!els.length) return;
      const el = els[Math.floor(Math.random() * els.length)];
      const it = gb.items.find((x) => x.id === el.dataset.id);
      const c = $("#yardChat");
      c.hidden = true;
      void c.offsetWidth;
      c.textContent = it.message;
      c.hidden = false;
      bubbleAt(c, el);
      clearTimeout(c._t);
      c._t = setTimeout(() => (c.hidden = true), 2800);
    }, 4200);
  }

  /* ----- 내 미니미 옮기기: 끌기 + 잔디 누르면 걸어가기 ----- */
  let saveTimer = null;
  function savePos(it) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!gb.mine) return;
      API.moveGuestbook({ id: gb.mine.id, token: gb.mine.token, x: it.pos.x, y: it.pos.y }).catch(() =>
        toast("자리를 저장하지 못했어요")
      );
    }, 600);
  }

  let walkTimer = null;
  function walkTo(el, it, target) {
    const to = offCouple(clampPos(target));
    const from = it.pos;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    if (dist < 3) return;
    const dur = Math.min(3, Math.max(0.35, dist / 150));
    el.classList.toggle("is-left", to.x < from.x);
    el.style.transition = `left ${dur}s linear, top ${dur}s linear, width ${dur}s linear`;
    el.classList.add("is-walking");
    hideBubble();
    place(el, to);
    it.pos = to;
    clearTimeout(walkTimer);
    walkTimer = setTimeout(() => {
      el.classList.remove("is-walking");
      el.style.transition = "";
    }, dur * 1000 + 40);
    savePos(it);
  }

  function yardScroll() {
    const stage = $("#yardStage");
    const prev = $("#yardPrev");
    const next = $("#yardNext");
    const update = () => {
      prev.hidden = stage.scrollLeft <= 4;
      next.hidden = stage.scrollLeft >= stage.scrollWidth - stage.clientWidth - 4;
    };
    const center = () => {
      stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
      update();
    };
    stage.addEventListener(
      "scroll",
      () => {
        update();
        if (Math.abs(stage.scrollLeft - (stage.scrollWidth - stage.clientWidth) / 2) > 30) $("#yardHint").classList.add("is-gone");
        $("#yardChat").hidden = true;
      },
      { passive: true }
    );
    prev.addEventListener("click", () => stage.scrollBy({ left: -stage.clientWidth * 0.8, behavior: "smooth" }));
    next.addEventListener("click", () => stage.scrollBy({ left: stage.clientWidth * 0.8, behavior: "smooth" }));
    window.addEventListener("resize", () => requestAnimationFrame(update));
    const io = new IntersectionObserver((ents) => (gb.visible = ents.some((e) => e.isIntersecting)), { threshold: 0.2 });
    io.observe(stage);
    requestAnimationFrame(center);
    return { center, update };
  }

  function scrollToEl(el, smooth = true) {
    const stage = $("#yardStage");
    stage.scrollTo({ left: el.offsetLeft - stage.clientWidth / 2, behavior: smooth ? "smooth" : "auto" });
  }

  async function loadGuestbook(focusId) {
    try {
      const r = await API.listGuestbook();
      gb.items = (r.items || []).map((x) => ({ ...x, pos: posOf(x.avatar, x.id), avatar: M.sanitize(x.avatar) }));
    } catch (e) {
      console.warn("guestbook load failed", e);
    }
    renderYard();
    if (focusId) {
      const el = $(`.mm[data-id="${CSS.escape(focusId)}"]`);
      const it = gb.items.find((x) => x.id === focusId);
      if (el && it) {
        scrollToEl(el);
        setTimeout(() => showBubble(el, it.name, it.message || "축하해요!"), 450);
      }
    }
  }

  // 지금 보이는 화면 안의 빈 잔디 자리
  function spawnPos() {
    const stage = $("#yardStage");
    const k = YW / stage.scrollWidth;
    const lo = Math.max(AREA.x0, (stage.scrollLeft + 40) * k);
    const hi = Math.min(AREA.x1, (stage.scrollLeft + stage.clientWidth - 40) * k);
    let best = null;
    for (let i = 0; i < 24; i++) {
      const p = clampPos({ x: lo + Math.random() * (hi - lo), y: AREA.y0 + 40 + Math.random() * (AREA.y1 - AREA.y0 - 40) });
      if (nearCouple(p)) continue;
      const d = Math.min(9999, ...gb.items.map((it) => Math.hypot(it.pos.x - p.x, (it.pos.y - p.y) * 1.6)));
      if (!best || d > best.d) best = { p, d };
    }
    return best ? best.p : clampPos({ x: (lo + hi) / 2, y: 330 });
  }

  function guestbook() {
    yardDecor();
    renderCouple();
    renderYard();
    const scroller = yardScroll();
    loadGuestbook();
    chatter();

    const stage = $("#yardStage");
    const track = $("#yardTrack");
    let drag = null;
    let justDragged = false;

    stage.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(".mm--mine");
      const it = el && mineItem();
      if (!it) return;
      drag = { el, it, id: e.pointerId, sx: e.clientX, sy: e.clientY, sl: stage.scrollLeft, k: YW / track.offsetWidth, start: { ...it.pos }, moved: false };
      try {
        el.setPointerCapture(e.pointerId);
      } catch (err) {}
    });
    stage.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = (e.clientX - drag.sx + (stage.scrollLeft - drag.sl)) * drag.k;
      const dy = (e.clientY - drag.sy) * drag.k;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 5) return;
        drag.moved = true;
        drag.el.classList.add("is-drag");
        drag.el.style.transition = "none";
        hideBubble();
      }
      const p = clampPos({ x: drag.start.x + dx, y: drag.start.y + dy });
      if (Math.abs(p.x - drag.it.pos.x) > 1) drag.el.classList.toggle("is-left", p.x < drag.it.pos.x);
      drag.it.pos = p;
      place(drag.el, p);
      // 가장자리로 끌면 마당이 따라 움직여요
      const sr = stage.getBoundingClientRect();
      if (e.clientX < sr.left + 28) stage.scrollLeft -= 8;
      else if (e.clientX > sr.right - 28) stage.scrollLeft += 8;
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      d.el.classList.remove("is-drag");
      d.el.style.transition = "";
      if (d.moved) {
        justDragged = true;
        setTimeout(() => (justDragged = false), 50);
        const fixed = offCouple(d.it.pos);
        if (fixed !== d.it.pos) {
          d.it.pos = fixed;
          d.el.style.transition = "top .25s ease";
          place(d.el, fixed);
        }
        savePos(d.it);
      }
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    let hinted = false;
    stage.addEventListener("click", (e) => {
      if (justDragged) return;
      const btn = e.target.closest(".mm");
      if (btn) {
        if (btn.dataset.couple) return showBubble(btn, $("#yardCouple").dataset.names, "저희 결혼해요! 축하해 주셔서 고맙습니다 :)");
        const it = gb.items.find((x) => x.id === btn.dataset.id);
        if (it) showBubble(btn, it.name, it.message || "축하해요!");
        if (btn.classList.contains("mm--mine") && !hinted) {
          hinted = true;
          toast("잔디를 누르면 내 미니미가 걸어가요");
        }
        return;
      }
      const wasOpen = !$("#yardBubble").hidden;
      hideBubble();
      const it = mineItem();
      if (!it || wasOpen) return;
      const tr = track.getBoundingClientRect();
      const p = { x: ((e.clientX - tr.left) * YW) / tr.width, y: ((e.clientY - tr.top) * YH) / tr.height };
      if (p.y < AREA.y0 - 24) return;
      const el = $(`.mm[data-id="${CSS.escape(it.id)}"]`);
      if (el) walkTo(el, it, p);
    });

    const yard = $("#yard");
    $("#yardExpand").addEventListener("click", () => {
      const ratio = stage.scrollLeft / Math.max(1, stage.scrollWidth - stage.clientWidth);
      const full = yard.classList.toggle("yard--full");
      full ? lock() : unlock();
      hideBubble();
      requestAnimationFrame(() => {
        stage.scrollLeft = ratio * (stage.scrollWidth - stage.clientWidth);
        scroller.update();
      });
    });
    $("#yardList").addEventListener("click", openList);
    $("#openMaker").addEventListener("click", () => openMaker());
    $("#gbList").addEventListener("click", (e) => {
      const li = e.target.closest("li[data-id]");
      if (!li) return;
      closeSheet($("#listSheet"));
      const el = $(`.mm[data-id="${CSS.escape(li.dataset.id)}"]`);
      const it = gb.items.find((x) => x.id === li.dataset.id);
      if (!el || !it) return;
      $("#yard").scrollIntoView({ behavior: "smooth", block: "center" });
      scrollToEl(el);
      setTimeout(() => showBubble(el, it.name, it.message || "축하해요!"), 600);
    });
  }

  function openSheet(el) {
    el.hidden = false;
    lock();
  }
  function closeSheet(el) {
    if (el.hidden) return;
    el.hidden = true;
    unlock();
  }
  $$(".sheet").forEach((sh) =>
    sh.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) closeSheet(sh);
    })
  );
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    $$(".sheet").forEach(closeSheet);
    const lb = $("#lightbox");
    if (!lb.hidden && lb._close) lb._close();
    const y = $("#yard");
    if (y.classList.contains("yard--full")) {
      y.classList.remove("yard--full");
      unlock();
    }
  });

  function openList() {
    const ul = $("#gbList");
    if (!gb.items.length) {
      ul.innerHTML = '<li class="gb-empty" style="display:block">아직 방명록이 없어요. 첫 미니미가 되어 주세요!</li>';
    } else {
      ul.innerHTML = gb.items
        .map((it) => {
          const d = new Date(it.createdAt);
          const when = isNaN(d) ? "" : `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, "0")}`;
          return `<li data-id="${esc(it.id)}">${M.svg(it.avatar)}<div><div class="who">${esc(it.name)}<span class="when">${when}</span></div><div class="msg">${esc(
            it.message || ""
          )}</div></div></li>`;
        })
        .join("");
    }
    $("#listTitle").textContent = `방명록 ${gb.items.length}`;
    openSheet($("#listSheet"));
  }

  /* ----- 미니미 만들기 ----- */
  const mk = { cfg: M.defaults ? M.defaults() : {}, tab: "body", edit: false, delArm: false };
  const TAB = {
    body: { key: "body", list: M.BODIES },
    face: { key: "face", list: M.FACES, sw: { key: "skin", colors: M.SKINS } },
    hair: { key: "hair", list: M.HAIRS, sw: { key: "hairColor", colors: M.HAIR_COLORS } },
    outfit: { key: "outfit", list: M.OUTFITS },
    acc: { key: "acc", list: M.ACCS },
    pet: { key: "pet", list: M.PETS },
  };

  function openMaker() {
    const mi = mineItem();
    mk.edit = !!mi;
    mk.delArm = false;
    mk.tab = "body";
    if (mi) {
      mk.cfg = M.sanitize(mi.avatar);
      $("#makerName").value = mi.name;
      $("#makerMsg").value = mi.message || "";
    } else {
      mk.cfg = M.random();
      $("#makerName").value = "";
      $("#makerMsg").value = "";
    }
    $("#makerTitle").textContent = mk.edit ? "내 미니미 고치기" : "내 미니미 만들기";
    $("#makerSubmit").textContent = mk.edit ? "고친 내용 저장하기" : "마당에 들어가기";
    $("#makerDelete").hidden = !mk.edit;
    $("#makerDelete").textContent = "내 미니미 지우기";
    $$("#makerTabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === mk.tab));
    counts();
    renderMaker();
    openSheet($("#maker"));
  }

  function counts() {
    const n = $("#makerName").value;
    $("#nameCnt").textContent = n.length;
    $("#msgCnt").textContent = $("#makerMsg").value.length;
    $("#makerSubmit").disabled = !n.trim();
  }

  function renderMaker() {
    $("#makerFig").innerHTML = M.svg(mk.cfg);
    const t = TAB[mk.tab];
    let h = "";
    if (t.sw) {
      h += `<div class="swatches">${t.sw.colors
        .map(
          (c, i) =>
            `<button type="button" data-sw="${i}" class="${mk.cfg[t.sw.key] === i ? "on" : ""}" style="background:${c}" aria-label="색상 ${
              i + 1
            }"></button>`
        )
        .join("")}</div>`;
    }
    h += `<div class="opts">${t.list
      .filter((o) => !o.hidden)
      .map(
        (o) =>
          `<button type="button" class="opt ${mk.cfg[t.key] === o.id ? "on" : ""}" data-opt="${o.id}">${M.svg({
            ...mk.cfg,
            [t.key]: o.id,
          })}<small>${esc(o.label)}</small></button>`
      )
      .join("")}</div>`;
    $("#makerPane").innerHTML = h;
  }

  function maker() {
    $("#makerTabs").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-tab]");
      if (!b) return;
      mk.tab = b.dataset.tab;
      $$("#makerTabs button").forEach((x) => x.classList.toggle("on", x === b));
      renderMaker();
    });
    $("#makerPane").addEventListener("click", (e) => {
      const t = TAB[mk.tab];
      const o = e.target.closest("[data-opt]");
      const s = e.target.closest("[data-sw]");
      if (o) mk.cfg[t.key] = o.dataset.opt;
      else if (s && t.sw) mk.cfg[t.sw.key] = Number(s.dataset.sw);
      else return;
      renderMaker();
    });
    $("#makerDice").addEventListener("click", () => {
      mk.cfg = M.random();
      renderMaker();
    });
    $("#makerName").addEventListener("input", counts);
    $("#makerMsg").addEventListener("input", counts);

    $("#makerSubmit").addEventListener("click", async () => {
      const name = $("#makerName").value.trim();
      const message = $("#makerMsg").value.trim();
      if (!name) return toast("이름을 써 주세요");
      const btn = $("#makerSubmit");
      btn.disabled = true;
      try {
        let id;
        if (mk.edit && gb.mine) {
          const cur = mineItem();
          const pos = cur ? cur.pos : spawnPos();
          await API.updateGuestbook({ id: gb.mine.id, token: gb.mine.token, name, message, avatar: { ...mk.cfg, ...pos } });
          id = gb.mine.id;
          toast("미니미를 고쳤어요");
        } else {
          const r = await API.createGuestbook({ name, message, avatar: { ...mk.cfg, ...spawnPos() } });
          saveMine({ id: r.item.id, token: r.token });
          id = r.item.id;
          toast("마당에 들어왔어요! 잔디를 누르면 걸어가요");
        }
        closeSheet($("#maker"));
        await loadGuestbook(id);
        $("#yard").scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (err) {
        toast(err.message || "저장하지 못했어요");
      } finally {
        counts();
      }
    });

    $("#makerDelete").addEventListener("click", async () => {
      const b = $("#makerDelete");
      if (!mk.delArm) {
        mk.delArm = true;
        b.textContent = "한 번 더 누르면 지워져요";
        return;
      }
      try {
        await API.deleteGuestbook({ id: gb.mine.id, token: gb.mine.token });
        saveMine(null);
        closeSheet($("#maker"));
        toast("미니미를 지웠어요");
        loadGuestbook();
      } catch (err) {
        toast(err.message || "지우지 못했어요");
      }
    });
  }

  /* ---------------- 공유 / 음악 / 등장효과 ---------------- */
  function share() {
    $("#shareBtn").addEventListener("click", async () => {
      const url = location_url();
      const data = { title: document.title, text: `${C.dateKorean}\n${C.venue.name}`, url };
      if (navigator.share) {
        try {
          await navigator.share(data);
          return;
        } catch (e) {
          if (e && e.name === "AbortError") return;
        }
      }
      copy(url, "링크가 복사되었습니다");
    });
    function location_url() {
      return window.location.href.split("#")[0];
    }
  }

  function music() {
    if (!C.music) return;
    const btn = $("#musicBtn");
    const audio = new Audio(C.music);
    audio.loop = true;
    audio.volume = 0.45; // 파일 자체도 작게 만들어 둠 (아이폰은 volume 을 무시)
    audio.preload = "auto";
    btn.hidden = false;
    let userOff = false;
    const setOn = (on) => btn.classList.toggle("is-on", on);
    const play = () => audio.play().then(() => setOn(true)).catch(() => setOn(false));
    // 휴대폰은 소리 자동재생을 막아서, 처음 화면을 누르는 순간 재생
    const kick = () => {
      ["pointerup", "touchend", "click", "keydown"].forEach((ev) => document.removeEventListener(ev, kick, true));
      if (!userOff && audio.paused) play();
    };
    ["pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, kick, true));
    play();
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (audio.paused) {
        userOff = false;
        play();
      } else {
        userOff = true;
        audio.pause();
        setOn(false);
      }
    });
    // 다른 앱으로 나가면 멈췄다가 돌아오면 이어서
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (!audio.paused) {
          audio.pause();
          audio._resume = true;
        }
      } else if (audio._resume && !userOff) {
        audio._resume = false;
        play();
      }
    });
  }

  function reveal() {
    const io = new IntersectionObserver(
      (ents) =>
        ents.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    $$(".reveal").forEach((el) => io.observe(el));
  }

  /* ---------------- 종료 (이 날짜부터 청첩장 내용 대신 감사 인사만) ---------------- */
  const CLOSE_AT = new Date(C.closeAt || "2027-03-10T00:00:00+09:00");
  if (Date.now() >= CLOSE_AT.getTime()) {
    document.title = `${C.groom.name}♥${C.bride.name}`;
    document.body.innerHTML = `<style>
      .closed{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
        background:#faf2ea;color:#694e32;text-align:center;padding:40px 24px;font-family:var(--ff-body)}
      .closed .closed__s{font-family:var(--ff-script);color:#f28aa2;font-size:40px;margin:0;transform:rotate(-5deg)}
      .closed h1{font:400 24px/1.5 var(--ff-title);letter-spacing:.2em;margin:6px 0 0}
      .closed p{margin:0;font-size:14.5px;line-height:1.9;color:#7a6650}</style>
      <main class="closed"><p class="closed__s">Thank you</p><h1>${esc(C.groom.name)} ♥ ${esc(C.bride.name)}</h1>
      <p>축복해 주신 덕분에 결혼식을 잘 마쳤습니다.<br>함께해 주셔서 진심으로 감사합니다.</p></main>`;
    return;
  }

  /* ---------------- 시작 ---------------- */
  intro();
  hero();
  greeting();
  calendar();
  gallery();
  venueSection();
  accounts();
  rsvp();
  if ($("#guestbook")) {
    guestbook();
    maker();
  }
  share();
  music();
  reveal();
})();
