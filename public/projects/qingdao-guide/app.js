function updatePage(focusHeading) {
  const id = location.hash.slice(1);
  const current = document.getElementById(id);
  const page = current?.classList.contains("page") ? current : document.getElementById("home");
  const heading = page.querySelector("h1");
  document.title = page.id === "home" ? "青岛慢游｜家庭旅行攻略" : heading.textContent + "｜青岛慢游";
  // Day pages keep their parent tab selected, including direct links from WeChat.
  const tab = ["solo", "wednesday", "parents"].includes(page.id) ? "parents"
    : ["food", "nearby"].includes(page.id) ? page.id : "home";
  document.querySelectorAll(".tab-bar a").forEach(link => {
    if (link.dataset.tab === tab) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
  if (focusHeading) heading.focus({preventScroll:true});
}
addEventListener("hashchange", () => updatePage(true));
updatePage(false);
// HTTPS and localhost can install the worker. A standalone file remains readable without it.
if (window.isSecureContext && /^https?:$/.test(location.protocol) && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(error => console.warn("Offline cache unavailable", error));
}
