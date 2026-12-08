/* 미니미(아바타) SVG 렌더러 — 직접 그린 원본 일러스트 */
(function () {
  const OUT = "#4b3a2c";
  const SW = 1.8;

  const SKINS = ["#ffe3cc", "#f6cfac", "#dfae86"];
  const HAIR_COLORS = ["#3b2a20", "#1d1a18", "#8a5a3b", "#d8a65e", "#b5aca3"];

  const BODIES = [
    { id: "basic", label: "기본", tw: 30, th: 26, lh: 20 },
    { id: "tall", label: "키큰", tw: 28, th: 28, lh: 28 },
    { id: "chubby", label: "통통", tw: 38, th: 27, lh: 18 },
    { id: "kid", label: "꼬마", tw: 26, th: 20, lh: 13 },
  ];
  const FACES = [
    { id: "smile", label: "미소" },
    { id: "happy", label: "활짝" },
    { id: "wink", label: "윙크" },
    { id: "shy", label: "수줍" },
    { id: "wow", label: "놀람" },
    { id: "calm", label: "반달눈" },
  ];
  const HAIRS = [
    { id: "short", label: "짧은 머리" },
    { id: "side", label: "가르마" },
    { id: "spiky", label: "삐죽" },
    { id: "curly", label: "곱슬" },
    { id: "bob", label: "단발" },
    { id: "long", label: "긴 머리" },
    { id: "pony", label: "포니테일" },
    { id: "bun", label: "똥머리" },
  ];
  const OUTFITS = [
    { id: "suit", label: "정장", top: "#4a4a54", bottom: "#3d3d46", kind: "suit" },
    { id: "beige", label: "베이지 정장", top: "#b89e80", bottom: "#a68d71", kind: "suit" },
    { id: "pink", label: "핑크 원피스", top: "#f5b8c4", kind: "dress" },
    { id: "mint", label: "민트 원피스", top: "#bfe3d1", kind: "dress" },
    { id: "jeans", label: "셔츠&청바지", top: "#fbfaf7", bottom: "#6f8fb9", kind: "shirt" },
    { id: "knit", label: "니트", top: "#ecd9b2", bottom: "#6b5b4b", kind: "knit" },
    { id: "hoodie", label: "후드티", top: "#a7cbe9", bottom: "#4a4a4a", kind: "hoodie" },
    { id: "hanbok", label: "한복", top: "#f8c9d2", bottom: "#86a6d8", kind: "hanbok" },
    // 신랑·신부 전용
    { id: "tux", label: "턱시도", top: "#2e2e34", bottom: "#2a2a30", kind: "tux", hidden: true },
    { id: "gown", label: "웨딩드레스", top: "#fffdf8", kind: "gown", hidden: true },
  ];
  const ACCS = [
    { id: "none", label: "없음" },
    { id: "bouquet", label: "부케" },
    { id: "balloon", label: "하트 풍선" },
    { id: "glasses", label: "안경" },
    { id: "sunglass", label: "선글라스" },
    { id: "ribbon", label: "리본" },
    { id: "beret", label: "베레모" },
    { id: "sign", label: "축하 피켓" },
    { id: "camera", label: "카메라" },
    { id: "veil", label: "면사포", hidden: true },
  ];

  const PETS = [
    { id: "none", label: "없음" },
    { id: "dog", label: "강아지" },
    { id: "cat", label: "고양이" },
    { id: "bunny", label: "토끼" },
    { id: "chick", label: "병아리" },
  ];

  const byId = (arr, id) => arr.find((x) => x.id === id) || arr[0];
  const st = `stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;

  function defaults() {
    return { body: "basic", face: "smile", skin: 0, hair: "short", hairColor: 0, outfit: "suit", acc: "none", pet: "none" };
  }

  function random() {
    const pick = (a) => a.filter((x) => !x.hidden)[Math.floor(Math.random() * a.filter((x) => !x.hidden).length)];
    return {
      body: pick(BODIES).id,
      face: pick(FACES).id,
      skin: Math.floor(Math.random() * SKINS.length),
      hair: pick(HAIRS).id,
      hairColor: Math.floor(Math.random() * HAIR_COLORS.length),
      outfit: pick(OUTFITS).id,
      acc: pick(ACCS).id,
      pet: Math.random() < 0.35 ? pick(PETS.slice(1)).id : "none",
    };
  }

  function sanitize(c) {
    const d = defaults();
    if (!c || typeof c !== "object") return d;
    const ok = (arr, v) => (arr.some((x) => x.id === v) ? v : null);
    return {
      body: ok(BODIES, c.body) || d.body,
      face: ok(FACES, c.face) || d.face,
      skin: Number.isInteger(c.skin) && c.skin >= 0 && c.skin < SKINS.length ? c.skin : d.skin,
      hair: ok(HAIRS, c.hair) || d.hair,
      hairColor:
        Number.isInteger(c.hairColor) && c.hairColor >= 0 && c.hairColor < HAIR_COLORS.length ? c.hairColor : d.hairColor,
      outfit: ok(OUTFITS, c.outfit) || d.outfit,
      acc: ok(ACCS, c.acc) || d.acc,
      pet: ok(PETS, c.pet) || d.pet,
    };
  }

  // 발밑에 따라다니는 반려동물 (원점 = 발 높이)
  function pet(id) {
    const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${OUT}"/>`;
    switch (id) {
      case "dog":
        return `<path d="M-9,-5 q-4,-4 -2,-8" fill="none" ${st}/><ellipse cx="-2" cy="-5" rx="9" ry="5.5" fill="#e8c497" ${st}/><path d="M-7,-1 v3 M2,-1 v3" ${st}/><circle cx="7" cy="-11" r="6" fill="#e8c497" ${st}/><path d="M3,-15 q-3,1 -2,7 q3,-1 3,-6 Z M11,-15 q3,1 2,7 q-3,-1 -3,-6 Z" fill="#b98a5c" ${st}/>${eye(5.5, -11.5)}${eye(9, -11.5)}<circle cx="7.3" cy="-9" r="1" fill="${OUT}"/>`;
      case "cat":
        return `<path d="M-9,-6 q-6,-2 -4,-10 q2,4 3,6" fill="none" ${st}/><ellipse cx="-2" cy="-5" rx="8.5" ry="5.2" fill="#f2ad6b" ${st}/><path d="M-7,-1 v3 M2,-1 v3" ${st}/><path d="M2,-14 l1,-5 l3,3 h3 l3,-3 l1,5 q1,6 -5.5,6.5 q-6.5,-0.5 -5.5,-6.5 Z" fill="#f2ad6b" ${st}/>${eye(5, -12)}${eye(9.5, -12)}<path d="M6.5,-10 q0.8,0.8 1.6,0" fill="none" stroke="${OUT}" stroke-width="1"/>`;
      case "bunny":
        return `<circle cx="-9" cy="-6" r="2.6" fill="#fff" ${st}/><ellipse cx="-2" cy="-5" rx="8" ry="5.4" fill="#fffdf8" ${st}/><ellipse cx="4" cy="-22" rx="2.2" ry="6.5" fill="#fffdf8" ${st}/><ellipse cx="9" cy="-21" rx="2.2" ry="6.5" fill="#fffdf8" ${st} transform="rotate(15 9 -21)"/><circle cx="6.5" cy="-11" r="5.6" fill="#fffdf8" ${st}/>${eye(4.8, -11.5)}${eye(8.4, -11.5)}<circle cx="6.6" cy="-9.4" r="0.9" fill="#f08aa0"/>`;
      case "chick":
        return `<circle cx="0" cy="-7" r="7" fill="#ffe27a" ${st}/><path d="M6,-8 l4,1.5 l-4,1.5 Z" fill="#f2a33a" stroke="${OUT}" stroke-width="1"/>${eye(3, -9)}<path d="M-3,-6 q-3,1 -4,-2" fill="none" stroke="${OUT}" stroke-width="1.2"/><path d="M-2,0 v2.5 M2,0 v2.5" stroke="#f2a33a" stroke-width="1.6" stroke-linecap="round"/>`;
      default:
        return "";
    }
  }

  /* ---------- parts ---------- */
  function hairBack(id, col) {
    switch (id) {
      case "bob":
        return `<path d="M24,38 C21,12 79,12 76,38 L78,62 C72,67 64,65 63,60 L37,60 C36,65 28,67 22,62 Z" fill="${col}" ${st}/>`;
      case "long":
        return `<path d="M25,36 C21,10 79,10 75,36 L80,84 C72,89 62,87 59,82 L41,82 C38,87 28,89 20,84 Z" fill="${col}" ${st}/>`;
      case "pony":
        return `<path d="M66,22 C86,22 90,44 84,64 C82,70 76,72 74,68 C78,54 76,40 64,32 Z" fill="${col}" ${st}/>`;
      default:
        return "";
    }
  }

  function hairFront(id, col) {
    switch (id) {
      case "short":
        return `<path d="M27,40 C25,20 38,12 50,12 C64,12 76,20 73,40 C70,32 66,28 58,27 C52,31 42,31 36,28 C31,30 29,34 27,40 Z" fill="${col}" ${st}/>`;
      case "side":
        return `<path d="M27,44 C23,20 38,11 52,12 C67,12 78,22 73,42 C71,34 69,30 66,28 C57,26 46,29 39,33 C34,36 30,39 27,44 Z" fill="${col}" ${st}/>`;
      case "spiky":
        return `<path d="M27,39 L26,27 L32,21 L32,14 L40,16 L45,9 L51,14 L57,8 L60,15 L68,13 L68,21 L74,27 L73,39 C70,31 64,28 50,28 C38,28 31,31 27,39 Z" fill="${col}" ${st}/>`;
      case "curly": {
        let s = `<path d="M27,40 C25,20 38,12 50,12 C64,12 76,20 73,40 C66,30 34,30 27,40 Z" fill="${col}" ${st}/>`;
        const pts = [
          [28, 34], [30, 24], [37, 17], [46, 13], [55, 13], [64, 17], [70, 24], [72, 34],
        ];
        for (const [x, y] of pts) s += `<circle cx="${x}" cy="${y}" r="7" fill="${col}" ${st}/>`;
        s += `<path d="M24,36 C30,27 70,27 76,36 L72,28 C64,20 36,20 28,28 Z" fill="${col}"/>`;
        return s;
      }
      case "bob":
        return `<path d="M26,42 C24,18 38,12 50,12 C62,12 76,18 74,42 L73,33 C61,29 39,29 27,33 Z" fill="${col}" ${st}/>`;
      case "long":
        return `<path d="M26,48 C23,18 38,12 50,13 C62,12 77,18 74,48 C71,33 62,24 50,23 C38,24 29,33 26,48 Z" fill="${col}" ${st}/>`;
      case "pony":
        return `<path d="M27,40 C25,18 38,12 50,12 C63,12 76,18 73,40 C70,30 62,26 52,26 C42,27 34,30 27,40 Z" fill="${col}" ${st}/><circle cx="68" cy="24" r="3.4" fill="#e7798f" ${st}/>`;
      case "bun":
        return `<circle cx="50" cy="10" r="8.5" fill="${col}" ${st}/><path d="M27,40 C25,18 38,13 50,13 C62,13 75,18 73,40 C70,31 62,27 50,27 C38,27 30,31 27,40 Z" fill="${col}" ${st}/>`;
      default:
        return "";
    }
  }

  function face(id) {
    const blush = (r = 4, o = 0.55) =>
      `<ellipse cx="35" cy="49" rx="${r}" ry="${r * 0.6}" fill="#f4a0a0" opacity="${o}"/><ellipse cx="65" cy="49" rx="${r}" ry="${r * 0.6}" fill="#f4a0a0" opacity="${o}"/>`;
    const dots = (r = 2.3) => `<circle cx="41" cy="43" r="${r}" fill="${OUT}"/><circle cx="59" cy="43" r="${r}" fill="${OUT}"/>`;
    const smile = `<path d="M46,50 Q50,54 54,50" fill="none" ${st}/>`;
    switch (id) {
      case "happy":
        return `${blush()}<path d="M37.5,44 Q41,39.5 44.5,44 M55.5,44 Q59,39.5 62.5,44" fill="none" ${st}/><path d="M45,49 Q50,57 55,49 Z" fill="#e2706f" ${st}/>`;
      case "wink":
        return `${blush()}<circle cx="41" cy="43" r="2.3" fill="${OUT}"/><path d="M56.5,40.5 L61.5,43 L56.5,45.5" fill="none" ${st}/>${smile}`;
      case "shy":
        return `${blush(5.2, 0.75)}${dots(2.1)}<path d="M48,51 Q50,52.6 52,51" fill="none" ${st}/>`;
      case "wow":
        return `${blush(3.6, 0.45)}${dots(2.7)}<ellipse cx="50" cy="51.5" rx="2.4" ry="2.8" fill="#c85a5a" ${st}/>`;
      case "calm":
        return `${blush()}<path d="M37.5,42 Q41,46 44.5,42 M55.5,42 Q59,46 62.5,42" fill="none" ${st}/>${smile}`;
      default:
        return `${blush()}${dots()}${smile}`;
    }
  }

  function heart(cx, cy, s, fill) {
    return `<path transform="translate(${cx},${cy}) scale(${s})" d="M0,6 C-7,1 -10,-3 -10,-6 C-10,-10 -6,-12 -3.5,-12 C-1.8,-12 -0.6,-11 0,-9.6 C0.6,-11 1.8,-12 3.5,-12 C6,-12 10,-10 10,-6 C10,-3 7,1 0,6 Z" fill="${fill}" ${st}/>`;
  }

  function svg(cfgIn, opts = {}) {
    const c = sanitize(cfgIn);
    const B = byId(BODIES, c.body);
    const O = byId(OUTFITS, c.outfit);
    const skin = SKINS[c.skin];
    const hc = HAIR_COLORS[c.hairColor];
    const { tw, th, lh } = B;
    const T = 58;
    const tt = tw * 0.8;
    const footY = T + th + lh;
    const dy = 124 - (footY + 3);
    const front = ["bouquet", "sign", "camera"].includes(c.acc);
    const legW = Math.max(8, tw * 0.3);
    const gap = 3;
    const lx = 50 - gap / 2 - legW;
    const rx = 50 + gap / 2;
    const legTop = T + th - 3;
    const shoe = "#3a2e28";
    let s = "";

    // 면사포(뒤)
    if (c.acc === "veil") {
      s += `<path d="M34,22 C20,40 14,90 18,${footY + 2} L82,${footY + 2} C86,90 80,40 66,22 Z" fill="#ffffff" opacity="0.75" stroke="#d9d2c8" stroke-width="1.2"/>`;
    }
    s += hairBack(c.hair, hc);

    // 다리 / 신발
    const legFill = O.kind === "dress" ? skin : O.bottom || skin;
    if (O.kind !== "gown" && O.kind !== "hanbok") {
      s += `<rect x="${lx}" y="${legTop}" width="${legW}" height="${lh + 3}" rx="2" fill="${legFill}" ${st}/>`;
      s += `<rect x="${rx}" y="${legTop}" width="${legW}" height="${lh + 3}" rx="2" fill="${legFill}" ${st}/>`;
      s += `<ellipse cx="${lx + legW / 2 - 1.5}" cy="${footY + 1.5}" rx="${legW / 2 + 2.2}" ry="3.4" fill="${shoe}" ${st}/>`;
      s += `<ellipse cx="${rx + legW / 2 + 1.5}" cy="${footY + 1.5}" rx="${legW / 2 + 2.2}" ry="3.4" fill="${shoe}" ${st}/>`;
    }

    // 몸통
    const torso = (fill) =>
      `<path d="M${50 - tt / 2},${T} Q50,${T - 3} ${50 + tt / 2},${T} Q${50 + tw / 2 + 1},${T + 3} ${50 + tw / 2},${T + th} L${50 - tw / 2},${T + th} Q${50 - tw / 2 - 1},${T + 3} ${50 - tt / 2},${T} Z" fill="${fill}" ${st}/>`;

    const armPath = (side) => {
      const sx = 50 + side * (tt / 2 - 1);
      const sy = T + 4;
      const ex = front ? 50 + side * 7 : 50 + side * (tw / 2 + 3.5);
      const ey = front ? T + th * 0.62 : T + th - 3;
      return { d: `M${sx},${sy} L${ex},${ey}`, ex, ey };
    };
    const arms = (sleeve) => {
      let a = "";
      for (const side of [-1, 1]) {
        const p = armPath(side);
        a += `<path d="${p.d}" stroke="${OUT}" stroke-width="9.6" stroke-linecap="round" fill="none"/>`;
        a += `<path d="${p.d}" stroke="${sleeve}" stroke-width="6.2" stroke-linecap="round" fill="none"/>`;
        a += `<circle cx="${p.ex}" cy="${p.ey + 1}" r="3.4" fill="${skin}" ${st}/>`;
      }
      return a;
    };

    switch (O.kind) {
      case "suit":
      case "tux": {
        s += torso(O.top);
        s += `<path d="M45,${T - 1} L55,${T - 1} L50,${T + th * 0.55} Z" fill="#fff" ${st}/>`;
        if (O.kind === "tux") {
          s += `<path d="M44.5,${T + 2} L50,${T + 4.5} L55.5,${T + 2} L55.5,${T + 7} L50,${T + 4.5} L44.5,${T + 7} Z" fill="${OUT}"/>`;
        } else {
          s += `<path d="M50,${T + 1} L48,${T + 4} L50,${T + th * 0.5} L52,${T + 4} Z" fill="#9c6b5a" stroke="${OUT}" stroke-width="1"/>`;
        }
        s += `<path d="M45,${T - 1} L47,${T + th * 0.62} M55,${T - 1} L53,${T + th * 0.62}" stroke="${OUT}" stroke-width="1.2" fill="none"/>`;
        s += `<circle cx="50" cy="${T + th * 0.75}" r="1.1" fill="${OUT}"/>`;
        s += arms(O.top);
        break;
      }
      case "dress": {
        s += torso(O.top);
        s += `<path d="M${50 - tw / 2 + 1},${T + th * 0.55} L${50 + tw / 2 - 1},${T + th * 0.55} L${50 + tw * 0.78},${T + th + lh * 0.55} L${50 - tw * 0.78},${T + th + lh * 0.55} Z" fill="${O.top}" ${st}/>`;
        s += `<path d="M${50 - tw / 2 + 1},${T + th * 0.55} L${50 + tw / 2 - 1},${T + th * 0.55}" stroke="${OUT}" stroke-width="1.1" opacity=".5"/>`;
        s += arms(O.top);
        break;
      }
      case "gown": {
        s += torso(O.top);
        s += `<path d="M${50 - tw / 2 + 1},${T + th * 0.5} L${50 + tw / 2 - 1},${T + th * 0.5} C${50 + tw * 0.8},${T + th + 6} ${50 + tw},${footY - 4} ${50 + tw * 1.05},${footY + 3} L${50 - tw * 1.05},${footY + 3} C${50 - tw},${footY - 4} ${50 - tw * 0.8},${T + th + 6} ${50 - tw / 2 + 1},${T + th * 0.5} Z" fill="${O.top}" ${st}/>`;
        s += `<path d="M${50 - tw * 0.4},${footY - 8} Q50,${footY - 13} ${50 + tw * 0.4},${footY - 8}" stroke="#d9d2c8" stroke-width="1.2" fill="none"/>`;
        s += arms(skin);
        break;
      }
      case "shirt": {
        s += torso(O.top);
        s += `<path d="M44,${T - 1} L50,${T + 5} L56,${T - 1}" fill="none" ${st}/>`;
        s += `<path d="M50,${T + 5} L50,${T + th - 1}" stroke="${OUT}" stroke-width="1" opacity=".6"/>`;
        s += arms(O.top);
        break;
      }
      case "knit": {
        s += torso(O.top);
        s += `<path d="M45,${T - 1} Q50,${T + 4} 55,${T - 1}" fill="none" ${st}/>`;
        for (let i = -2; i <= 2; i++)
          s += `<path d="M${50 + i * (tw / 6)},${T + th - 4} L${50 + i * (tw / 6)},${T + th - 0.5}" stroke="${OUT}" stroke-width="1" opacity=".55"/>`;
        s += arms(O.top);
        break;
      }
      case "hoodie": {
        s += `<path d="M38,${T + 1} Q50,${T - 8} 62,${T + 1}" fill="${O.top}" ${st}/>`;
        s += torso(O.top);
        s += `<rect x="${50 - tw * 0.28}" y="${T + th * 0.52}" width="${tw * 0.56}" height="${th * 0.3}" rx="3" fill="none" ${st}/>`;
        s += `<path d="M47,${T + 1} L46.5,${T + 9} M53,${T + 1} L53.5,${T + 9}" stroke="${OUT}" stroke-width="1.1"/>`;
        s += arms(O.top);
        break;
      }
      case "hanbok": {
        s += `<path d="M${50 - tw / 2},${T + th * 0.38} L${50 + tw / 2},${T + th * 0.38} C${50 + tw * 0.75},${T + th + 4} ${50 + tw * 0.9},${footY - 4} ${50 + tw * 0.95},${footY + 3} L${50 - tw * 0.95},${footY + 3} C${50 - tw * 0.9},${footY - 4} ${50 - tw * 0.75},${T + th + 4} ${50 - tw / 2},${T + th * 0.38} Z" fill="${O.bottom}" ${st}/>`;
        s += `<path d="M${50 - tt / 2},${T} Q50,${T - 3} ${50 + tt / 2},${T} L${50 + tw / 2 + 1},${T + th * 0.42} L${50 - tw / 2 - 1},${T + th * 0.42} Z" fill="${O.top}" ${st}/>`;
        s += `<path d="M44,${T - 1} L52,${T + th * 0.38} M56,${T - 1} L50,${T + 5}" stroke="${OUT}" stroke-width="1.2" fill="none"/>`;
        s += `<path d="M52,${T + th * 0.34} q4,1 3,10 M52,${T + th * 0.34} q7,0 7,8" stroke="#d9455f" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        s += arms(O.top);
        break;
      }
    }

    // 머리
    s += `<circle cx="27" cy="43" r="4" fill="${skin}" ${st}/><circle cx="73" cy="43" r="4" fill="${skin}" ${st}/>`;
    s += `<circle cx="50" cy="38" r="23.5" fill="${skin}" ${st}/>`;
    s += face(c.face);
    s += hairFront(c.hair, hc);

    // 소품
    switch (c.acc) {
      case "bouquet": {
        const by = T + th * 0.62;
        s += `<path d="M48,${by + 2} L46,${by + 14} M50,${by + 2} L50,${by + 15} M52,${by + 2} L54,${by + 14}" stroke="#6c8f4e" stroke-width="2" stroke-linecap="round"/>`;
        s += `<ellipse cx="44" cy="${by - 1}" rx="4" ry="2.4" fill="#8db36b" ${st} transform="rotate(-25 44 ${by - 1})"/><ellipse cx="56" cy="${by - 1}" rx="4" ry="2.4" fill="#8db36b" ${st} transform="rotate(25 56 ${by - 1})"/>`;
        const fl = [[46, by - 4, "#fff"], [54, by - 4, "#f7c3cf"], [50, by - 7, "#fde28a"], [50, by - 1, "#f7c3cf"]];
        for (const [x, y, f] of fl) s += `<circle cx="${x}" cy="${y}" r="3.8" fill="${f}" ${st}/>`;
        break;
      }
      case "balloon": {
        const p = armPath(1);
        s += `<path d="M${p.ex},${p.ey} C${p.ex + 10},${p.ey - 30} ${p.ex - 2},${p.ey - 50} ${p.ex + 6},18" stroke="${OUT}" stroke-width="1" fill="none"/>`;
        s += heart(p.ex + 7, 14, 1.15, "#f47f99");
        s += `<path d="M${p.ex + 2},8 q2,-3 5,-2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
        break;
      }
      case "glasses":
        s += `<circle cx="41" cy="43" r="6.2" fill="#fff" fill-opacity=".25" ${st}/><circle cx="59" cy="43" r="6.2" fill="#fff" fill-opacity=".25" ${st}/><path d="M47.2,42.5 Q50,40.5 52.8,42.5" fill="none" ${st}/>`;
        break;
      case "sunglass":
        s += `<rect x="33.5" y="38.5" width="14" height="9" rx="4" fill="#2b2523" ${st}/><rect x="52.5" y="38.5" width="14" height="9" rx="4" fill="#2b2523" ${st}/><path d="M47.5,42 L52.5,42" ${st}/><path d="M36,41 l3,0" stroke="#fff" stroke-width="1.3" opacity=".7"/>`;
        break;
      case "ribbon":
        s += `<path d="M63,17 L55,11 L56,22 Z M63,17 L71,11 L70,22 Z" fill="#f47f99" ${st}/><circle cx="63" cy="17" r="2.6" fill="#e2627f" ${st}/>`;
        break;
      case "beret":
        s += `<path d="M24,26 C26,9 70,4 78,20 C70,24 40,26 24,26 Z" fill="#c9554f" ${st}/><path d="M52,8 l1,-4" ${st}/>`;
        break;
      case "sign": {
        const by = T + th * 0.62;
        s += `<path d="M50,${by + 14} L50,${by - 8}" stroke="#9b7653" stroke-width="2.6" stroke-linecap="round"/>`;
        s += heart(50, by - 12, 1.25, "#ff9fb2");
        s += `<text x="50" y="${by - 13}" font-size="5.2" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">축하해</text>`;
        break;
      }
      case "camera": {
        const by = T + th * 0.58;
        s += `<rect x="41" y="${by - 6}" width="18" height="12" rx="2.5" fill="#3a3a40" ${st}/><rect x="44" y="${by - 9}" width="6" height="3.5" rx="1" fill="#3a3a40" ${st}/><circle cx="50" cy="${by}" r="3.6" fill="#8fb6d8" ${st}/>`;
        break;
      }
      case "veil":
        s += `<path d="M34,20 C40,12 60,12 66,20" fill="none" stroke="#fff" stroke-width="3"/>`;
        for (const x of [37, 43, 50, 57, 63]) s += `<circle cx="${x}" cy="${x === 50 ? 13.5 : x === 43 || x === 57 ? 15 : 18}" r="2.3" fill="${x === 50 ? "#f7c3cf" : "#fff"}" ${st}/>`;
        break;
    }

    if (c.pet && c.pet !== "none") s += `<g transform="translate(${O.kind === "gown" || O.kind === "hanbok" ? 88 : 84},${footY + 3})">${pet(c.pet)}</g>`;

    const cls = opts.className ? ` class="${opts.className}"` : "";
    return `<svg${cls} viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(0,${dy})">${s}</g></svg>`;
  }

  window.Minimi = {
    svg,
    defaults,
    random,
    sanitize,
    SKINS,
    HAIR_COLORS,
    BODIES,
    FACES,
    HAIRS,
    OUTFITS,
    ACCS,
    PETS,
    GROOM: { body: "tall", face: "smile", skin: 0, hair: "side", hairColor: 0, outfit: "tux", acc: "none", pet: "none" },
    BRIDE: { body: "basic", face: "happy", skin: 0, hair: "long", hairColor: 0, outfit: "gown", acc: "veil", pet: "none" },
  };
})();
