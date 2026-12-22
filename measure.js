(() => {
  "use strict";
  const id = "G-GPTJ05NLPD",
    pref = "ff-analytics-v1",
    flag = "ga-disable-" + id;
  if (
    location.origin !== "https://folderfits.kokokikaku.com" ||
    window.top !== window
  )
    return;
  const denied = () =>
    navigator.doNotTrack === "1" ||
    window.doNotTrack === "1" ||
    navigator.globalPrivacyControl === true;
  const choice = () => {
    try {
      return localStorage.getItem(pref);
    } catch {
      return "no";
    }
  };
  const enabled = () => !denied() && choice() === "yes";
  const allowed = new Set([
    "icon_export",
    "desktop_created",
    "set_preview",
    "set_created",
    "pro_preview",
  ]);
  const path =
    /^\/(?:(?:guide|privacy|windows|mac|updates|examples|pro|business|sales|accounting|construction|realestate|media|industry)\.html)?$/.test(
      location.pathname,
    )
      ? location.pathname
      : "/";
  let started = false;
  function command() {
    window.dataLayer.push(arguments);
  }
  function sync() {
    window[flag] = !enabled();
    if (window[flag] || started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    command("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted",
    });
    command("js", new Date());
    let ref = "";
    try {
      ref = new URL(document.referrer).origin + "/";
    } catch {}
    command("config", id, {
      page_location: location.origin + path,
      page_referrer: ref,
      page_title: document.title,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname,
      cookie_prefix: "ff",
      send_page_view: true,
    });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(s);
  }
  window.addEventListener("ff-activity", (e) => {
    if (enabled() && started && allowed.has(e.detail))
      command("event", e.detail, { send_to: id });
  });
  window.addEventListener("storage", (e) => {
    if (!e.key || e.key === pref) sync();
  });
  const box = document.createElement("aside");
  box.className = "ffAnalytics";
  box.setAttribute("aria-label", "アクセス解析の設定");
  function show() {
    box.hidden = false;
    box.replaceChildren();
    const note = document.createElement("span");
    note.textContent = denied()
      ? "ブラウザの追跡拒否設定により解析はオフです。"
      : (enabled() ? "アクセス解析はオンです。" : "アクセス解析はオフです。") +
        "改善のため、ページ閲覧や機能の利用をGoogle アナリティクスで計測してもよいですか？入力した名前や画像は送りません。";
    box.append(note);
    const a = document.createElement("a");
    a.href = "/privacy.html";
    a.textContent = "詳細";
    box.append(a);
    for (const [label, value] of denied()
      ? [["閉じる", "no"]]
      : [
          ["許可しない", "no"],
          ["許可する", "yes"],
        ]) {
      const b = document.createElement("button");
      b.textContent = label;
      b.type = "button";
      b.addEventListener("click", () => {
        try {
          localStorage.setItem(pref, value);
        } catch {
          note.textContent = "設定を保存できないため、解析を行いません。";
          return;
        }
        sync();
        box.hidden = true;
      });
      box.append(b);
    }
  }
  document.body.append(box);
  window.addEventListener("ff-privacy", () => {
    show();
    box.scrollIntoView({ block: "center" });
    box.querySelector("button")?.focus();
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest?.("[data-ff-privacy]"))
      window.dispatchEvent(new Event("ff-privacy"));
  });
  box.hidden = true;
  if (choice() === null && !denied()) show();
  sync();
})();
