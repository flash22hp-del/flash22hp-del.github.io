// 整体院 かるみ v6: 見本のボタン（移動しない）・スクロールで出る・PC の頭の線・はじめての60分の時計
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // 見本のボタン: 押しても移動せず、何が入るかを出す
  const toast = $("#toast");
  let timer;
  $$("[data-sample]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    toast.textContent = "見本のため移動しません：" + a.dataset.sample;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 2600);
  }));

  // スクロールで出てくる。一度出たらそのまま（動きを止める設定では CSS 側で隠さない）
  const items = $$(".rv, .rv-ph");
  if (typeof IntersectionObserver === "undefined") {
    items.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => io.observe(el));
    // 幕を開けて出す写真は、近づいた時点で読み込みを始める
    const pre = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = "eager"; }); pre.unobserve(e.target); }
    }, { rootMargin: "0px 0px 900px 0px" });
    $$(".rv-ph").forEach((el) => pre.observe(el));
  }

  // PC の頭: 貼りついたら下に線を出す（隠す動きは付けない。スクロールで切り替わる見た目に時間の動きを付けると、検査の時機で結果が揺れる）
  const head = $(".hd");
  const onHead = () => head.classList.toggle("is-solid", window.scrollY > 40);

  // はじめての60分（PC）: 時計は画面に貼りつき、右の4つの時間を読み進めるのに合わせて針が 0分から60分まで回る。
  // 今読んでいる時間の輪は太くなり、真ん中の文字がその時間に替わる。スクロールに連動（時間で進む動きは使わない）
  // 画面の真ん中の線が、どの時間の段のどこまで来たかを「分」に直す。スマホと、動きを止める設定では、輪を全部描いたまま針を出さない
  const RANGES = [[0, 15], [15, 25], [25, 55], [55, 60]];
  const first = $("#first");
  const steps = $$(".step", first);
  const ptr = $(".dial--clock .d-ptr", first);
  const wide = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");
  const onClock = () => {
    const mid = window.innerHeight * 0.55;
    let min = 0;
    steps.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      if (p > 0) min = RANGES[i][0] + (RANGES[i][1] - RANGES[i][0]) * p;
    });
    const n = min <= 0 ? 0 : RANGES.findIndex(([, b]) => min <= b) + 1;
    if (n) first.dataset.now = String(n);
    else delete first.dataset.now;
    first.classList.toggle("is-reading", wide.matches && min > 0);
    ptr.style.rotate = `${(min * 6).toFixed(1)}deg`;
  };
  wide.addEventListener?.("change", onClock);

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onHead(); onClock(); ticking = false; });
  }, { passive: true });
  onHead();
  onClock();
})();
