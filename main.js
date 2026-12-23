// Flash LP: 業種で見本を入れ替える ＋ かんたん相談（業種・今のホームページ・公開の希望の3問 → LINE に答えを入れた文で開く）
// ＋ 料金の「やめた月の早見」（プランと月を押すと、払った分・やめるときに払う分・合計が替わる）
// 1問目（業種）は見本の切り替えと連動する。「最初の1通」の中でも選べて、そこには見本の無い「そのほか」がある。
(() => {
  const LINE_ADD = "https://line.me/R/ti/p/@667amiig"; // 友だち追加
  const LINE_ID = "%40667amiig"; // 公式 LINE の ID（@ は %40）
  // お問い合わせフォームの受け取り先。空のときはメールアプリを開く（mailto）。URL を入れると、その URL へ fetch で POST する
  const FORM_ENDPOINT = "https://ssgform.com/s/cqG44TTNPp4W";
  const FORM_MAIL = "flash22hp@gmail.com";
  const FORM_SUBJECT = "ホームページの相談（お問い合わせフォーム）";
  const isMobile =/iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const val = (b) => b.textContent.replace(/​/g, "").trim(); // BudouX の区切り（ゼロ幅スペース）を除く

  const panels = $$("[data-panel]");
  const tradeButtons = $$(".js-trade");
  const questions = $$("#soudan .q");
  const rest = $("#qRest");
  const msg = $("#qMsg");
  const send = $("#qSend");
  const sendLabel = $("#qSendLabel"); // ボタンの中の言葉（アイコンは残す）
  const pc = $("#qPc");
  const qr = $("#qQr");
  const copy = $("#qCopy");
  const COPY_LABEL = copy.textContent;
  // LINE へ進むボタンの言葉は2種類だけ: 友だち追加＝LABEL_ADD、文が入った状態で LINE を開く＝LABEL_OPEN
  const LABEL_ADD = "LINEで相談する";
  const LABEL_OPEN = "この文でLINEを開く";
  const tradeNow = $("#qTrade"); // 「最初の1通」の業種は1行の表示。選択肢は「変える」で開く
  const change = $("#qChange");
  const tradeList = $("#qTradeList");
  const openTrades = (on) => { tradeList.hidden = !on; change.setAttribute("aria-expanded", String(on)); };
  let answers = { "業種": tradeButtons[0].dataset.trade };
  document.documentElement.classList.add("js");

  // 見本: 選んだ業種の1枚だけ出す
  const showPanel = (trade, animate) => {
    if (!panels.some((p) => p.dataset.panel === trade)) return; // 「そのほか」には見本が無い。出ている見本はそのまま
    panels.forEach((p) => {
      const on = p.dataset.panel === trade;
      p.hidden = !on;
      p.classList.toggle("is-in", on && animate);
    });
    tradeButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.trade === trade)));
  };

  // 相談: 答えの表示と、送る文
  const render = () => {
    questions.forEach((q) => $$(".opt", q).forEach((b) => b.setAttribute("aria-pressed", String(answers[q.dataset.key] === val(b)))));
    tradeNow.textContent = answers["業種"];
    const left = questions.filter((q) => !answers[q.dataset.key]).length;
    const done = left === 0;
    // 文には答えた行だけを入れる。まだ選んでいない行は入れない（どの時点で送っても、そのまま通じる文にする）
    const lines = questions.map((q) => q.dataset.key).filter((key) => answers[key]).map((key) => `\n${key}：${answers[key]}`);
    msg.textContent = `ホームページの相談です。${lines.join("")}`;
    rest.hidden = done;
    if (!done) $("#qLeft").textContent = String(left);
    const sendsText = isMobile; // スマホは文が入った状態で LINE を開く。PC は友だち追加＋コピー
    send.href = sendsText ? `https://line.me/R/oaMessage/${LINE_ID}/?${encodeURIComponent(msg.textContent)}` : LINE_ADD;
    sendLabel.textContent = sendsText ? LABEL_OPEN : LABEL_ADD;
    pc.hidden = isMobile;
    qr.hidden = isMobile; // QR はパソコンだけ（スマホでは読めない）
    copy.hidden = isMobile; // 文のコピーはパソコンだけ（スマホは文が入った状態で LINE が開く）
    copy.textContent = COPY_LABEL;
  };
  const answer = (key, value) => { answers = { ...answers, [key]: value }; render(); };

  tradeButtons.forEach((b) => b.addEventListener("click", () => {
    showPanel(b.dataset.trade, true);
    answer("業種", b.dataset.trade);
  }));
  questions.forEach((q) => $$(".opt", q).forEach((b) => b.addEventListener("click", () => {
    const isTrade = q.dataset.key === "業種";
    if (isTrade) showPanel(val(b), false);
    answer(q.dataset.key, val(b));
    if (isTrade) { openTrades(false); change.focus(); } // 選んだら1行の表示に戻す
  })));
  change.addEventListener("click", () => openTrades(tradeList.hidden));
  $$(".js-consult").forEach((a) => a.addEventListener("click", () => answer("業種", a.dataset.trade))); // 見本の下の「この業種で相談の文を作る」
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(msg.textContent); copy.textContent = "コピーしました"; }
    catch { copy.textContent = "コピーできませんでした。文を選んでコピーしてください"; }
  });

  change.hidden = false;
  openTrades(false);
  showPanel(answers["業種"], false);
  render();

  // v7（2026-12-19）の動き。動きを止める設定の人には、最初から全部出しておく（CSS 側で隠さない）
  // 1) スクロールで出てくる。一度出たらそのまま
  const startReveal = () => {
    const items = $$(".rv, .rv-ph");
    if (typeof IntersectionObserver === "undefined") { items.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => io.observe(el));
    // 幕を開けて出す写真は、近づいた時点で読み込みを始める（幕が閉じている間は遅延読み込みが動かないことがある。JOKER v6 で判明）
    const pre = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = "eager"; }); pre.unobserve(e.target); }
    }, { rootMargin: "0px 0px 900px 0px" });
    $$(".rv-ph, .pages").forEach((el) => pre.observe(el)); // 実績の5ページは横に流す列なので、横に隠れた分も近づいたら読み込む
  };
  startReveal();

  // 2) PC の頭: 少し下がったら墨の地を敷く。下へ読み進めている間は隠し、上へ戻ると出す
  const startHead = () => {
    const head = $(".hd");
    if (!head) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      head.classList.toggle("is-solid", y > 80);
      if (Math.abs(y - last) > 6) { head.classList.toggle("is-away", y > last && y > 500); last = y; }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    head.addEventListener("focusin", () => head.classList.remove("is-away")); // キーボードで頭のリンクに来たら出す
    onScroll();
  };
  startHead();

  // 3) 1画面目の見本の壁と、流れる英字: 止めるボタン（押すと止まる・もう一度押すと動く）
  const startWallStop = () => {
    const btn = $("#wallStop");
    if (!btn) return;
    btn.addEventListener("click", () => { // 名前は変えず、押した状態（aria-pressed）で伝える
      const stop = !document.documentElement.classList.contains("is-still");
      document.documentElement.classList.toggle("is-still", stop);
      btn.setAttribute("aria-pressed", String(stop));
    });
  };
  startWallStop();

  // 下の固定の LINE の帯: 1画面目の「LINEで相談する」が見えている間は隠す（同じボタンが縦に2つ並ばないように）。
  // IntersectionObserver が無いブラウザでは何もしない（帯は出たまま）
  const startFixbar = () => {
    const bar = $(".fixbar");
    const go = $("#topGo");
    if (!bar || !go || typeof IntersectionObserver === "undefined") return;
    const setOff = (isOff) => bar.classList.toggle("is-off", isOff);
    const r = go.getBoundingClientRect();
    // ボタンが6割より多く見えたら帯を隠す。それより少ないときは帯が出て、見えかけのボタンは帯の下に隠れる（2つが同時に見えない）
    const SHOWN = 0.6;
    const seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    setOff(seen >= r.height * SHOWN); // 最初の1コマから合わせる
    new IntersectionObserver((entries) => entries.forEach((e) => setOff(e.intersectionRatio >= SHOWN)), { threshold: [SHOWN] }).observe(go);
  };
  startFixbar();

  // お問い合わせフォーム: 必須が空なら欄の下に注意を出す。そろっていれば、項目を並べた文でメールアプリを開く（FORM_ENDPOINT があれば POST）
  const startForm = () => {
    const form = $("#fForm");
    if (!form) return;
    const status = $("#fStatus");
    const copyMail = $("#fCopy");
    const COPY_MAIL_LABEL = copyMail.textContent;
    const FIELDS = [
      { id: "fName", label: "お名前", isRequired: true },
      { id: "fShop", label: "お店・会社の名前", isRequired: false },
      { id: "fMail", label: "メールアドレス", isRequired: true },
      { id: "fTel", label: "電話番号", isRequired: false },
      { id: "fBody", label: "ご相談の内容", isRequired: true },
    ];
    const MAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const read = () => FIELDS.map((f) => ({ ...f, el: $(`#${f.id}`), value: $(`#${f.id}`).value.trim() }));
    const problem = (f) => {
      if (f.isRequired && f.value === "") return "入力してください";
      if (f.id === "fMail" && !MAIL_SHAPE.test(f.value)) return "メールアドレスの形を確かめてください";
      return "";
    };
    const show = (f, text) => {
      const err = $(`#${f.id}Err`);
      if (err) err.textContent = text;
      if (text) f.el.setAttribute("aria-invalid", "true"); else f.el.removeAttribute("aria-invalid");
    };
    const bodyText = (fields) => fields.filter((f) => f.value !== "")
      .map((f) => (f.id === "fBody" ? `${f.label}：\n${f.value}` : `${f.label}：${f.value}`)).join("\n");
    const mailtoUrl = (fields) =>
      `mailto:${FORM_MAIL}?subject=${encodeURIComponent(FORM_SUBJECT)}&body=${encodeURIComponent(bodyText(fields).replace(/\r?\n/g, "\r\n"))}`;
    const openMail = (url) => { // 文字のリンクを押したのと同じ形で開く
      const a = document.createElement("a");
      a.href = url;
      a.hidden = true;
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    const post = async (fields) => {
      const data = Object.fromEntries(fields.map((f) => [f.label, f.value]));
      const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ subject: FORM_SUBJECT, ...data }) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    };

    form.noValidate = true; // 注意は欄の下に自分で出す（JS が動かないときはブラウザの必須チェックが働く）
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fields = read();
      const problems = fields.map((f) => ({ f, text: problem(f) }));
      problems.forEach(({ f, text }) => show(f, text));
      const firstBad = problems.find(({ text }) => text);
      status.textContent = "";
      if (firstBad) { firstBad.f.el.focus(); return; }
      if (!FORM_ENDPOINT) { openMail(mailtoUrl(fields)); return; }
      // 送信先（SSGform）がある: ふつうのフォーム送信で POST する（送信後は SSGform が ?sent=1#toiawase に戻す）
      status.textContent = "送信しています…";
      form.submit();
    });
    // SSGform から戻ってきたとき（?sent=1）は「送信しました」を出して、フォームの位置まで送る
    if (new URLSearchParams(location.search).get("sent") === "1") {
      status.textContent = "送信しました。15時〜24時（土日祝は12時〜）の間にお返事します。";
      form.reset();
      setTimeout(() => status.scrollIntoView({ block: "center" }), 300); // 「送信しました」は送信ボタンの下。段の頭へ送ると、スマホでは画面の外になる（2026-12-23）
    }
    FIELDS.forEach((f) => $(`#${f.id}`).addEventListener("input", (e) => { // 直したら注意を消す
      if (e.target.hasAttribute("aria-invalid")) show({ ...f, el: e.target }, "");
    }));
    copyMail.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(copyMail.dataset.mail); copyMail.textContent = "コピーしました"; }
      catch { copyMail.textContent = "コピーできませんでした"; }
      setTimeout(() => { copyMail.textContent = COPY_MAIL_LABEL; }, 2400);
    });
  };
  startForm();

})();
