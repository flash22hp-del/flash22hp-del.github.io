// すみつぐ工務店 v5（Flash の見本）: 見本の説明・スマホのメニュー・物差しの帯が伸びる動き
(() => {
  const toast = document.getElementById("toast");
  let timer;
  const show = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 2800);
  };

  // 見本のため、電話・LINE・地図は移動しない。フォームは送信しない
  document.querySelectorAll("[data-sample]").forEach((a) => {
    a.addEventListener("click", (e) => { e.preventDefault(); show("見本のため移動しません：" + a.dataset.sample); });
  });
  const form = document.querySelector("form[data-sample-form]");
  if (form) form.addEventListener("submit", (e) => { e.preventDefault(); show("見本のため送信されません：実際のサイトでは、この内容が会社に届きます"); });

  // スマホのメニュー
  const btn = document.querySelector(".menu-btn");
  const nav = document.getElementById("spnav");
  const set = (open) => { btn.setAttribute("aria-expanded", String(open)); btn.textContent = open ? "閉じる" : "メニュー"; nav.hidden = !open; };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !nav.hidden) { set(false); btn.focus(); } });

  // 物差しの帯: 画面に入ったら左から伸びる（動きを減らす設定・非対応のブラウザでは最初から伸びている）
  const targets = document.querySelectorAll(".mono-list, .nen, .ayumi ol");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  targets.forEach((el) => { el.classList.add("wait"); io.observe(el); });
})();
