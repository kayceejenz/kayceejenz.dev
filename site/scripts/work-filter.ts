const filters = document.querySelector<HTMLElement>(".filters");

if (filters) {
  const rows = document.querySelectorAll<HTMLLIElement>(".project-list li");
  const buttons = filters.querySelectorAll<HTMLButtonElement>("[data-filter]");
  const count = filters.querySelector<HTMLElement>(".result-count");

  function update(status: string) {
    let shown = 0;
    for (const row of rows) {
      row.hidden = status !== "all" && row.dataset.status !== status;
      if (!row.hidden) shown++;
    }
    for (const button of buttons) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.filter === status),
      );
    }
    if (count)
      count.textContent = `${shown} ${shown === 1 ? "project" : "projects"}`;
  }

  filters.hidden = false;
  update("all");
  for (const button of buttons) {
    button.addEventListener("click", () =>
      update(button.dataset.filter ?? "all"),
    );
  }
}
