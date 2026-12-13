(() => {
  const endpoint = "https://api.github.com/users/kayceejenz";
  const pollMs = 120000;
  const amount = {
    public_repos: document.querySelector("#public-repos"),
    followers: document.querySelector("#followers"),
  };
  let inFlight = false;
  let lastAttempt = 0;
  let cooldownUntil = 0;
  function retryAfter(response, now) {
    const retry = response.headers.get("retry-after");
    let retryTime = 0;
    if (retry)
      retryTime = /^\d+$/.test(retry)
        ? now + Number(retry) * 1000
        : Date.parse(retry) || 0;
    const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
    return Math.max(retryTime, reset || 0, now + pollMs);
  }
  async function refresh() {
    const now = Date.now();
    if (inFlight || document.visibilityState === "hidden") return;
    if (now < cooldownUntil || now - lastAttempt < pollMs) return;
    lastAttempt = now;
    inFlight = true;
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 8000);
    try {
      const response = await fetch(endpoint, {
        credentials: "omit",
        cache: "no-cache",
        signal: abort.signal,
      });
      if (
        response.status === 429 ||
        (response.status === 403 &&
          (response.headers.get("x-ratelimit-remaining") === "0" ||
            response.headers.has("retry-after")))
      ) {
        cooldownUntil = retryAfter(response, Date.now());
      }
      if (!response.ok) throw new Error("GitHub API not available");
      const profile = await response.json();
      if (
        profile.login?.toLowerCase() !== "kayceejenz" ||
        !Object.keys(amount).every(
          (k) => Number.isSafeInteger(profile[k]) && profile[k] >= 0,
        )
      ) {
        throw new Error("Unexpected GitHub profile data");
      }
      for (const k of Object.keys(amount))
        amount[k].textContent = profile[k].toLocaleString();
    } catch {
      // Keep the current counts if the API is unavailable.
    } finally {
      clearTimeout(timeout);
      inFlight = false;
    }
  }
  document.addEventListener("visibilitychange", () => refresh());
  setInterval(() => refresh(), pollMs);
  refresh();
})();
