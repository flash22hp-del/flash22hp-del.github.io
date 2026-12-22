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
