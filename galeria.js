(() => {
  "use strict";
  const grid = document.getElementById("activityGrid");
  const count = document.getElementById("galleryCount");
  const search = document.getElementById("activitySearch");
  let activities = [];

  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function render() {
    const term = (search.value || "").trim().toLocaleLowerCase("es");
    const visible = activities.filter((item) =>
      [item.titulo, item.descripcion, item.tema, item.estudiante, item.asignatura]
        .filter(Boolean).join(" ").toLocaleLowerCase("es").includes(term)
    );
    grid.replaceChildren();
    count.textContent = visible.length === 1 ? "1 actividad publicada" : visible.length + " actividades publicadas";
    if (!visible.length) {
      grid.append(node("p", "gallery-empty", activities.length
        ? "No encontramos actividades con ese criterio. Prueba otra búsqueda."
        : "Aún no hay actividades publicadas. ¡Pronto encontrarás aquí los trabajos del grupo!"));
      return;
    }
    visible.forEach((item) => {
      const card = node("article", "activity-card");
      card.append(node("span", "activity-card__tag", item.asignatura || "Enfermería UO"));
      card.append(node("h3", "", item.titulo));
      card.append(node("p", "", item.descripcion));
      card.append(node("p", "activity-card__meta", [item.estudiante, item.tema].filter(Boolean).join(" · ")));
      const link = node("a", "button button--primary", "Abrir actividad ↗");
      link.href = item.ruta;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", "Abrir actividad: " + item.titulo + " en una pestaña nueva");
      card.append(link);
      grid.append(card);
    });
  }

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
        item.ruta.endsWith("/index.html")
      ) : [];
      render();
    })
    .catch(() => {
      count.textContent = "Catálogo no disponible";
      grid.replaceChildren(node("p", "gallery-empty", "No fue posible cargar las actividades. Intenta actualizar la página más tarde."));
    });
})();
