const feature = document.querySelector("[data-youtube-id]");
if (feature) {
const videoId = feature.dataset.youtubeId;
const play = feature.querySelector(".play");
const dialog = document.querySelector("dialog");
const player = dialog.querySelector(".player");
if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
  feature.querySelector(".art-note").textContent = "Watch the project walkthrough";
  play.hidden = false;
  play.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + videoId + "?autoplay=1&cc_load_policy=1&playsinline=1";
    iframe.title = "Agent Tool Experiment walkthrough";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    player.replaceChildren(iframe);
    dialog.showModal();
  });
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {player.replaceChildren();play.focus();});
}
}
const filters = document.querySelector(".filters");
if (filters) {
  const rows = [...document.querySelectorAll(".project-list li")];
  const buttons = [...filters.querySelectorAll("[data-filter]")];
  const count = filters.querySelector(".result-count");
  function update(state) {
    let shown = 0;
    for (const row of rows) {
      row.hidden = state !== "all" && row.dataset.status !== state;
      if (!row.hidden) shown++;
    }
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.filter === state));
    count.textContent = shown + (shown === 1 ? " project" : " projects");
  }
  filters.hidden = false;
  update("all");
  for (const b of buttons) b.addEventListener("click", () => update(b.dataset.filter));
}

if ("IntersectionObserver" in window && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("just-revealed");
        reveal.unobserve(entry.target);
      }
    });
  }, { threshold: .16 });
  document.querySelectorAll("[data-reveal]").forEach(element => reveal.observe(element));
}
