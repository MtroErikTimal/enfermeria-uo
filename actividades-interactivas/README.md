# Actividades interactivas de estudiantes

En esta carpeta se publicarán las actividades creadas por estudiantes de Enfermería UO con **HTML, CSS y JavaScript**.

## ¿Qué puedes subir?

Puedes entregar tu actividad como un archivo **HTML**. Hay dos formas válidas:

- **Un solo archivo:** `index.html` con el HTML, CSS dentro de `<style>` y JavaScript dentro de `<script>`.
- **Varios archivos:** `index.html`, `styles.css`, `script.js` y una carpeta `assets/` para imágenes u otros recursos.

## Cómo organizar tu actividad

1. Crea una carpeta propia dentro de `actividades-interactivas/`, usando el formato `apellido-nombre-tema` (ejemplo: `perez-ana-signos-vitales`).
2. Sube tu archivo HTML principal con el nombre exacto `index.html`.
3. Si utilizas CSS, JavaScript o imágenes externos, guárdalos dentro de tu misma carpeta. No uses rutas de archivos que estén en tu computadora.
4. Comprueba que la actividad abra y funcione en computadora y celular.
5. Envía tus cambios mediante un **Pull Request** a este repositorio para que el docente los revise y publique.

La estructura puede quedar así:

```text
actividades-interactivas/
└── perez-ana-signos-vitales/
    ├── index.html
    ├── styles.css       (opcional)
    ├── script.js        (opcional)
    └── assets/          (opcional)
        └── imagen.png
```

## Datos que debe incluir la actividad

Al inicio de la actividad muestra:
- Nombre del estudiante.
- Asignatura y grupo.
- Título de la actividad.
- Objetivo de aprendizaje.
- Instrucciones de uso.

## Requisitos

- Debe tener un propósito de aprendizaje relacionado con Enfermería.
- Debe incluir interacción funcional; no basta con mostrar texto o imágenes.
- La interfaz debe ser clara, legible y adaptable a pantallas pequeñas.
- Incluye retroalimentación para las respuestas o acciones del usuario.
- Utiliza información académica confiable.
- No incluyas nombres, fotografías, expedientes ni datos personales o clínicos identificables de pacientes.
- Revisa que todos los archivos y enlaces funcionen antes de enviar.

## ¿Cómo subir el archivo desde GitHub?

1. Entra al repositorio y abre la carpeta `actividades-interactivas/`.
2. Selecciona **Add file → Upload files** (Agregar archivo → Subir archivos).
3. Prepara los archivos dentro de una carpeta con tu apellido, nombre y tema; súbela con todos sus archivos.
4. Si trabajas desde un fork, confirma los cambios y crea un Pull Request hacia el repositorio original.

**Importante:** no subas tu actividad directamente en la raíz de `actividades-interactivas/`. Cada estudiante debe tener su propia subcarpeta. El archivo principal siempre debe llamarse `index.html`. La publicación en la galería se realiza después de la revisión docente.