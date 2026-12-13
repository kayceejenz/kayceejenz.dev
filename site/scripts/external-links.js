(() => {
  let pending, panel, lastLink;
  const messageType = "kayceejenz.external-link";
  const cancel = () => clearTimeout(pending);
  function external(value) {
    try {
      const url = new URL(value, location.href);
      return url.protocol === "https:" &&
        url.origin !== location.origin &&
        !url.username &&
        !url.password
        ? url
        : null;
    } catch {
      return null;
    }
  }
  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function show(url, source) {
    if (document.visibilityState === "hidden") return;
    lastLink = source;
    if (!panel) {
      const dialog = make("dialog", "ext-dialog");
      dialog.setAttribute("aria-label", "Open external link");
      const heading = make("h2", "", "Open external link");
      const explanation = make(
        "p",
        "",
        "If the preview won’t open this link, copy it and paste it into your browser.",
      );
      const field = make("input", "ext-address");
      field.type = "text";
      field.readOnly = true;
      field.setAttribute("aria-label", "External link address");
      const row = make("div", "ext-actions");
      const open = make("a", "ext-open", "Open in new tab");
      open.target = "_blank";
      open.rel = "noopener noreferrer";
      open.dataset.extFallback = "true";
      const copy = make("button", "ext-copy", "Copy link");
      copy.type = "button";
      const close = make("button", "ext-close", "Close");
      close.type = "button";
      const status = make("p", "ext-status");
      status.setAttribute("role", "status");
      row.append(open, copy, close);
      dialog.append(heading, explanation, field, row, status);
      document.body.append(dialog);
      dialog.addEventListener("close", () => lastLink?.focus());
      close.addEventListener("click", () => dialog.close());
      copy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(field.value);
          status.textContent = "Link copied.";
        } catch {
          field.focus();
          field.select();
          status.textContent =
            "Select and copy the address, then paste it into your browser.";
        }
      });
      panel = { dialog, open, field, status };
    }
    panel.open.href = url.href;
    panel.field.value = url.href;
    panel.status.textContent = "";
    if (!panel.dialog.open) panel.dialog.showModal();
  }
  function fallback(url, link) {
    if (document.visibilityState === "hidden") return;
    // Cards live in same-origin iframes. Keep the fallback in the full-size page.
    if (
      window.parent !== window &&
      /^\/about\/(github|linkedin)\/?$/.test(location.pathname)
    ) {
      try {
        if (window.parent.location.origin === location.origin) {
          window.parent.postMessage(
            { type: messageType, url: url.href },
            location.origin,
          );
          return;
        }
      } catch {}
    }
    show(url, link);
  }
  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.data?.type !== messageType)
      return;
    const frame = [...document.querySelectorAll(".profile-pair iframe")].find(
      (f) => f.contentWindow === event.source,
    );
    const url = frame && external(event.data.url);
    if (url) show(url, frame);
  });
  addEventListener("pagehide", cancel);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") cancel();
  });
  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const link = event.target.closest?.("a[href]");
    if (!link || link.dataset.extFallback || link.hasAttribute("download"))
      return;
    const url = external(link.href);
    if (!url) return;
    // Leave normal browser navigation in place. Only offer a fallback if this
    // document is still displayed after the link was activated.
    link.target = "_top";
    cancel();
    pending = setTimeout(() => fallback(url, link), 850);
  });
})();
