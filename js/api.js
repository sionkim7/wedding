/* 저장소 어댑터 — 로컬 서버(/api)와 구글 Apps Script 를 같은 방식으로 호출 */
(function () {
  const base = () => (window.WEDDING && window.WEDDING.apiBase) || "api";

  async function parse(res) {
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error("서버 응답을 읽지 못했어요");
    }
    if (!data.ok) throw new Error(data.error || "요청을 처리하지 못했어요");
    return data;
  }

  async function get(action, params = {}) {
    const q = new URLSearchParams({ action, ...params, _: Date.now() });
    const res = await fetch(`${base()}?${q}`, { method: "GET" });
    return parse(res);
  }

  async function post(action, body = {}) {
    // text/plain → CORS preflight 없이 Apps Script 로도 전송 가능
    const res = await fetch(base(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, ...body }),
    });
    return parse(res);
  }

  window.WeddingAPI = {
    listGuestbook: () => get("guestbook.list"),
    createGuestbook: (d) => post("guestbook.create", d),
    updateGuestbook: (d) => post("guestbook.update", d),
    deleteGuestbook: (d) => post("guestbook.delete", d),
    moveGuestbook: (d) => post("guestbook.move", d),
    createRsvp: (d) => post("rsvp.create", d),
    adminList: (key) => post("admin.list", { key }),
  };
})();
