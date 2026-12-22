// 見本のリンクは移動せず、何が入るかを知らせる
const toast = document.getElementById("toast");
let timer;
document.querySelectorAll("[data-sample]").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    toast.textContent = "見本のため移動しません：" + a.dataset.sample;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 2600);
  });
});

// 品書き: 札を押すと「正」の字が1画ずつ増え、お通し込みの合計を出す。5つの次は 0 に戻る
const OTOSHI = 440;
const fuda = [...document.querySelectorAll("button.fuda")];
const total = document.getElementById("total");
const set = (b, n) => {
  b.dataset.n = n;
  b.setAttribute("aria-label", `${b.dataset.name} ${Number(b.dataset.yen).toLocaleString("ja-JP")}円${n ? ` ${n}つ` : ""}`);
};
const sum = () => {
  total.textContent = fuda.reduce((t, b) => t + b.dataset.yen * b.dataset.n, OTOSHI).toLocaleString("ja-JP");
};
fuda.forEach((b) => b.addEventListener("click", () => { set(b, (Number(b.dataset.n) + 1) % 6); sum(); }));
document.getElementById("reset").addEventListener("click", () => { fuda.forEach((b) => set(b, 0)); sum(); });
