(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const kst = (iso) => {
    if (!iso) return "";
    const d = new Date(new Date(iso).getTime() + 9 * 3600e3);
    return isNaN(d) ? String(iso) : d.toISOString().replace("T", " ").slice(0, 16);
  };
  const isLocal = !(window.WEDDING && window.WEDDING.apiBase);
  let data = null;
  let key = sessionStorage.getItem("wedding_admin_key") || "";

  async function load() {
    $("#err").hidden = true;
    try {
      data = await WeddingAPI.adminList(key);
      sessionStorage.setItem("wedding_admin_key", key);
      $("#loginCard").hidden = true;
      $("#dash").hidden = false;
      render();
    } catch (e) {
      $("#err").textContent = e.message;
      $("#err").hidden = false;
      $("#loginCard").hidden = false;
      $("#dash").hidden = true;
    }
  }

  function render() {
    const r = data.rsvp || [];
    const g = data.guestbook || [];
    const c = (side, att) => r.filter((x) => (!side || x.side === side) && x.attend === att).length;
    $("#stats").innerHTML = [
      ["신랑측 참석", c("신랑측", "참석")],
      ["신부측 참석", c("신부측", "참석")],
      ["참석 합계", c(null, "참석")],
      ["미참석", c(null, "미참석")],
      ["방명록", g.length],
    ]
      .map(([k, v]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`)
      .join("");
    $("#hint").textContent = isLocal
      ? "로컬 서버 모드: 컴퓨터의 data/wedding.xlsx 에도 실시간으로 저장되고 있어요."
      : "공개 모드: 구글 시트에 저장되고 있어요. 시트에서 [파일 → 다운로드 → Microsoft Excel]로도 받을 수 있어요.";

    $("#rsvpTable").innerHTML =
      "<tr><th>#</th><th>제출일시</th><th>하객구분</th><th>참석여부</th><th>성함</th></tr>" +
      (r.length
        ? r
            .map(
              (x, i) =>
                `<tr><td>${i + 1}</td><td>${esc(kst(x.createdAt))}</td><td>${esc(x.side)}</td><td>${esc(x.attend)}</td><td>${esc(x.name)}</td></tr>`
            )
            .join("")
        : '<tr><td colspan="5" class="muted">아직 없어요</td></tr>');

    $("#gbTable").innerHTML =
      "<tr><th>#</th><th>작성일시</th><th>이름</th><th>한마디</th></tr>" +
      (g.length
        ? g
            .map(
              (x, i) =>
                `<tr><td>${i + 1}</td><td>${esc(kst(x.createdAt))}</td><td>${esc(x.name)}</td><td class="msg">${esc(x.message)}</td></tr>`
            )
            .join("")
        : '<tr><td colspan="4" class="muted">아직 없어요</td></tr>');
  }

  function download() {
    if (!window.XLSX) return alert("엑셀 라이브러리를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.");
    const r = data.rsvp || [];
    const g = data.guestbook || [];
    const wb = XLSX.utils.book_new();
    const ws1 = XLSX.utils.aoa_to_sheet([
      ["번호", "제출일시", "하객구분", "참석여부", "성함"],
      ...r.map((x, i) => [i + 1, kst(x.createdAt), x.side, x.attend, x.name]),
    ]);
    ws1["!cols"] = [{ wch: 6 }, { wch: 18 }, { wch: 10 }, { wch: 10 }, { wch: 14 }];
    const ws2 = XLSX.utils.aoa_to_sheet([
      ["번호", "작성일시", "이름", "한마디", "수정일시"],
      ...g.map((x, i) => [i + 1, kst(x.createdAt), x.name, x.message || "", kst(x.updatedAt)]),
    ]);
    ws2["!cols"] = [{ wch: 6 }, { wch: 18 }, { wch: 14 }, { wch: 50 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, ws1, "참석여부");
    XLSX.utils.book_append_sheet(wb, ws2, "방명록");
    const d = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "");
    XLSX.writeFile(wb, `방명록_참석여부_${d}.xlsx`);
  }

  $("#login").addEventListener("submit", (e) => {
    e.preventDefault();
    key = $("#key").value.trim();
    load();
  });
  $("#refresh").addEventListener("click", load);
  $("#download").addEventListener("click", download);
  if (key) load();
})();
