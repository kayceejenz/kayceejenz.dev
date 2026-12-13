document.querySelectorAll(".profile-pair iframe").forEach((frame) => {
  let observer;
  const observe = () => {
    observer?.disconnect();
    const card = frame.contentDocument?.querySelector(".card");
    if (!card) return;
    const resize = () => {
      const height = Math.ceil(card.getBoundingClientRect().height + 8);
      if (height > 0) frame.style.height = height + "px";
    };
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(resize);
      observer.observe(card);
    }
    resize();
  };
  frame.addEventListener("load", observe);
  observe();
});
