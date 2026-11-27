(() => {
  "use strict";
  const grid = document.getElementById("activityGrid");
  const count = document.getElementById("galleryCount");
  const search = document.getElementById("activitySearch");
  const viewer = document.getElementById("activityViewer");
  const viewerTitle = document.getElementById("activityViewerTitle");
  const frame = document.getElementById("activityFrame");
  const closeButtons = document.querySelectorAll("[data-close-viewer]");
  let activities = [];

  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function openActivity(item) {
    viewerTitle.textContent = item.titulo;
    frame.src = item.ruta;
    viewer.hidden = false;
    document.body.classList.add("gallery-viewer-open");
    viewer.querySelector(".activity-viewer__close").focus();
  }

  function closeViewer() {
    viewer.hidden = true;
    frame.src = "about:blank";
    document.body.classList.remove("gallery-viewer-open");
  }

  function render() {
    const term = (search.value || "").trim().toLocaleLowerCase("es");
    const visible = activities.filter((item) =>
      [item.titulo, item.descripcion, item.tema, item.estudiante, item.asignatura]
        .filter(Boolean).join(" ").toLocaleLowerCase("es").includes(term)
    );
    grid.replaceChildren();
    count.textContent = visible.length === 1 ? "1 actividad disponible" : visible.length + " actividades disponibles";
    if (!visible.length) {
      grid.append(node("p", "gallery-empty", activities.length
        ? "No encontramos actividades con ese criterio. Prueba otra búsqueda."
        : "Aún no hay actividades publicadas."));
      return;
    }
    visible.forEach((item) => {
      const card = node("article", "activity-card");
      card.append(node("span", "activity-card__tag", item.asignatura || "Enfermería UO"));
      card.append(node("h3", "", item.titulo));
      card.append(node("p", "", item.descripcion));
      card.append(node("p", "activity-card__meta", [item.estudiante, item.tema].filter(Boolean).join(" · ")));
      const button = node("button", "button button--primary", "Ejecutar actividad");
      button.type = "button";
      button.addEventListener("click", () => openActivity(item));
      card.append(button);
      const link = node("a", "activity-card__source", "Abrir en pestaña nueva ↗");
      link.href = item.ruta;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      card.append(link);
      grid.append(card);
    });
  }

  closeButtons.forEach((button) => button.addEventListener("click", closeViewer));
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) closeViewer();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !viewer.hidden) closeViewer();
  });
  search.addEventListener("input", render);

  fetch("./actividades-interactivas/actividades.json")
    .then((response) => {
      if (!response.ok) throw new Error("No se pudo cargar el catálogo");
      return response.json();
    })
    .then((data) => {
      activities = Array.isArray(data) ? data.filter((item) =>
        item && typeof item.titulo === "string" &&
        typeof item.descripcion === "string" &&
        typeof item.ruta === "string" &&
        item.ruta.startsWith("./actividades-interactivas/") &&
        /\\.html$/i.test(item.ruta)
      ) : [];
      render();
    })
    .catch(() => {
      count.textContent = "Catálogo no disponible";
      grid.replaceChildren(node("p", "gallery-empty", "No fue posible cargar las actividades. Actualiza la página más tarde."));
    });
})();