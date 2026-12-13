/* Add a public or unlisted, embeddable YouTube URL per project when ready. */
const PORTFOLIO_DEMOS = Object.freeze({
  "agent-tool-experimentation-platform": "",
  "flipeet-pay": [
    {
      key: "pitch",
      url: "https://www.youtube.com/watch?v=H-3pz2035cM",
      title: "Flipeet Pay project pitch",
      label: "PROJECT PITCH · 2025",
      status: "Colosseum Breakout project pitch",
    },
    {
      key: "technical",
      url: "https://www.youtube.com/watch?v=SDVjvWUYlxc",
      title: "Flipeet Pay technical demo",
      label: "TECHNICAL DEMO · 2025",
      status: "Colosseum Breakout technical demo",
    },
  ],
  "flipeet-raise": "https://www.youtube.com/watch?v=I7nZEGY5L7Y",
  "rag-experimentation-platform": "",
  "mental-health-text-classification": "",
  syncboard: "",
  "school-portal": "",
  payflow: "",
});
function portfolioYouTubeId(value) {
  try {
    const u = new URL(value);
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    if (u.protocol !== "https:") return null;
    let id = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "m.youtube.com") {
      id =
        u.pathname === "/watch"
          ? u.searchParams.get("v")
          : u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)?.[1];
    }
    return /^[\w-]{11}$/.test(id || "") ? id : null;
  } catch {
    return null;
  }
}
for (const demo of document.querySelectorAll("[data-project-demo]")) {
  const entry = PORTFOLIO_DEMOS[demo.dataset.projectDemo];
  const label = demo.querySelector(".demo-label");
  const list = Array.isArray(entry)
    ? entry
    : [
        {
          url: entry,
          title:
            demo.dataset.demoLabel ||
            demo
              .getAttribute("aria-label")
              .replace(/^Project overview for /, "YouTube demo for "),
          label: demo.dataset.demoLabel ? label.textContent : "YOUTUBE DEMO",
          status: demo.dataset.demoLabel || "Ready to watch",
        },
      ];
  const videos = list
    .map((video) => ({ ...video, id: portfolioYouTubeId(video.url) }))
    .filter((video) => video.id);
  if (!videos.length) continue;
  demo.classList.remove("banner-only");
  const screen = demo.querySelector(".demo-screen");
  const play = demo.querySelector(".demo-play");
  const stop = demo.querySelector(".demo-stop");
  const status = demo.querySelector(".demo-status");
  const external = demo.querySelector(".demo-youtube");
  const picker = demo.querySelector(".demo-selector");
  const buttons = [...demo.querySelectorAll("[data-video-choice]")];
  const posters = [...demo.querySelectorAll("[data-video-poster]")];
  let active;
  function stopPlayback() {
    screen.querySelector("iframe")?.remove();
    demo.removeAttribute("data-playing");
    stop.hidden = true;
    play.hidden = false;
  }
  function choose(video) {
    if (active?.id === video.id) return;
    stopPlayback();
    active = video;
    label.textContent = video.label;
    status.textContent = video.status;
    external.href = "https://www.youtube.com/watch?v=" + video.id;
    external.hidden = false;
    if (video.key) {
      play.setAttribute("aria-label", "Play the " + video.title);
      for (const b of buttons)
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.videoChoice === video.key),
        );
      for (const poster of posters)
        poster.hidden = poster.dataset.videoPoster !== video.key;
    }
  }
  choose(videos[0]);
  if (picker && videos.length > 1) {
    picker.hidden = false;
    for (const b of buttons) {
      const video = videos.find((v) => v.key === b.dataset.videoChoice);
      if (video) b.addEventListener("click", () => choose(video));
      else b.hidden = true;
    }
  }
  play.addEventListener("click", () => {
    if (demo.hasAttribute("data-playing")) return;
    const player = document.createElement("iframe");
    player.src =
      "https://www.youtube-nocookie.com/embed/" +
      active.id +
      "?autoplay=1&playsinline=1&cc_load_policy=1";
    player.title = active.title;
    player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";
    screen.append(player);
    demo.setAttribute("data-playing", "");
    play.hidden = true;
    stop.hidden = false;
    status.textContent = "Playing: " + active.title;
    player.focus();
  });
  stop.addEventListener("click", () => {
    stopPlayback();
    status.textContent = active.status;
    play.focus();
  });
}
