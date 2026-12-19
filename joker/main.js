// JOKER POKER HOUSE v6 の動き（2026-12-18）。動きを止める設定の人には、最初から全部出しておく（CSS 側で隠さない）
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1) スクロールで出てくる。一度出たらそのまま
  const items = document.querySelectorAll(".rv, .rv-ph");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => io.observe(el));
    // 幕を開けて出す写真は、近づいた時点で読み込みを始める（幕が閉じている間はブラウザの遅延読み込みが動かないことがある。12/18 アクセスの店内写真）
    const pre = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = "eager"; }); pre.unobserve(e.target); }
    }, { rootMargin: "0px 0px 900px 0px" });
    document.querySelectorAll(".rv-ph").forEach((el) => pre.observe(el));
  } else {
    items.forEach((el) => el.classList.add("in"));
  }

  // 2) PC の頭: 少し下がったら墨の地を敷く。下へ読み進めている間は隠し、上へ戻ると出す（スマホは頭が流れるので関係しない）
  const head = document.querySelector(".head");
  if (head) {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      head.classList.toggle("is-solid", y > 120);
      if (Math.abs(y - last) > 6) { head.classList.toggle("is-away", y > last && y > 400); last = y; }
    };
    addEventListener("scroll", onScroll, { passive: true });
    head.addEventListener("focusin", () => head.classList.remove("is-away"));   // キーボードで頭のリンクに来たら出す
    onScroll();
  }

  // 3) 動画: 近づいたら1回だけ読み込んで、見えている動画で使い回す。動きを止める設定・通信を節約する設定では静止画のまま
  const vids = [...document.querySelectorAll("video[data-src]")];
  if (!vids.length || reduce || navigator.connection?.saveData) return;
  let blob = null;
  const load = async (src) => {
    // 下見の置き場（workers.dev）は動画の部分読み込み（Range）に応えないので、まとめて取ってから渡す（iPhone の Safari 対策）
    // 本番の github.io は部分読み込みに応えるので、そのまま流す（全部落ちるのを待たずに始まる）
    if (!location.hostname.endsWith("workers.dev") && location.hostname !== "localhost") return src;   // 手元の確認用サーバーも Range に応えない
    if (!blob) blob = fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => URL.createObjectURL(b)).catch(() => src);
    return blob;
  };
  const vo = new IntersectionObserver(async (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const v = e.target;
      vo.unobserve(v);
      if (!v.offsetParent) continue;   // スマホで隠している列は読み込まない
      const url = await load(v.dataset.src);
      v.addEventListener("loadedmetadata", () => { try { v.currentTime = +v.dataset.start || 0; } catch (err) { /* 位置を動かせなくても頭から流す */ } v.play().catch(() => {}); }, { once: true });
      // HTML の preload="none" のままだと、本番（ファイルを直接流す）では読み込みが始まらず再生されない（12/19 公開直後に判明。下見の置き場は blob なので素通りしていた）
      v.preload = "auto";
      v.src = url;
    }
  }, { rootMargin: "400px 0px" });
  vids.forEach((v) => vo.observe(v));
})();
