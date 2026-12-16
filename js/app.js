(function () {
  "use strict";

  const canvas2d = document.getElementById("canvas-2d");
  const canvas3d = document.getElementById("canvas-3d");
  const status = document.getElementById("status");
  const state = {
    engine: "2d",
    projection: "rect",
    topology: "curved",
    aspect: 1.6,
    clusters: 8,
    depth: 4,
    elevation: "pyramid",
    origin: { x: 0.5, y: 0.5 },
    frame: null,
    dragging: false
  };

  function getLayout() {
    const root = d3.hierarchy(FlareData.makeTree(state.clusters, state.depth));
    d3.cluster().size([Math.PI * 2, 1])(root);
    return { nodes: root.descendants(), links: root.links() };
  }

  function render() {
    if (!window.d3) {
      status.textContent = "D3.js could not load. Check your internet connection and reload.";
      return;
    }
    if (state.engine === "3d" && (!window.THREE || !window.THREE.OrbitControls)) {
      status.textContent = "Three.js could not load. Check your internet connection and reload.";
      return;
    }
    const layout = getLayout();
    const options = {
      aspect: state.aspect,
      projection: state.projection,
      topology: state.topology,
      elevation: state.elevation,
      origin: state.origin
    };
    canvas2d.hidden = state.engine !== "2d";
    canvas3d.hidden = state.engine !== "3d";
    document.getElementById("elevation-control").hidden = state.engine !== "3d";
    if (state.engine === "2d") {
      state.frame = window.FlareRenderer2D.draw(canvas2d, layout, options).frame;
    } else {
      window.FlareRenderer3D.draw(canvas3d, layout, options);
    }
    document.getElementById("mode-label").textContent =
      `${state.engine.toUpperCase()} / ${state.projection.toUpperCase()}`;
    status.textContent = state.engine === "2d"
      ? "Ready · Drag the core to reposition"
      : "Ready · Drag to orbit, scroll to zoom";
  }

  function setEngine(engine) {
    if (engine === "3d" && (!window.THREE || !window.THREE.OrbitControls)) {
      status.textContent = "Three.js could not load. Check your internet connection and reload.";
      return;
    }
    state.engine = engine;
    document.querySelectorAll("[data-engine]").forEach((button) => {
      const selected = button.dataset.engine === engine;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    render();
  }

  document.querySelectorAll("[data-engine]").forEach((button) => {
    button.addEventListener("click", () => setEngine(button.dataset.engine));
  });
  document.getElementById("projection").addEventListener("change", (event) => {
    state.projection = event.target.value;
    render();
  });
  document.getElementById("topology").addEventListener("change", (event) => {
    state.topology = event.target.value;
    render();
  });
  document.getElementById("aspect").addEventListener("change", (event) => {
    state.aspect = Number(event.target.value);
    render();
  });
  document.getElementById("clusters").addEventListener("input", (event) => {
    state.clusters = Number(event.target.value);
    document.getElementById("clusters-value").value = state.clusters;
    render();
  });
  document.getElementById("depth").addEventListener("input", (event) => {
    state.depth = Number(event.target.value);
    document.getElementById("depth-value").value = state.depth;
    render();
  });
  document.getElementById("elevation").addEventListener("change", (event) => {
    state.elevation = event.target.value;
    render();
  });

  canvas2d.addEventListener("pointerdown", (event) => {
    const bounds = canvas2d.getBoundingClientRect();
    if (!state.frame) return;
    const coreX = bounds.left + state.frame.x + state.frame.width * state.origin.x;
    const coreY = bounds.top + state.frame.y + state.frame.height * state.origin.y;
    if (Math.hypot(event.clientX - coreX, event.clientY - coreY) > 24) return;
    state.dragging = true;
    canvas2d.setPointerCapture(event.pointerId);
    status.textContent = "Drag the core to reposition";
  });
  canvas2d.addEventListener("pointermove", (event) => {
    if (!state.dragging) return;
    const bounds = canvas2d.getBoundingClientRect();
    if (!state.frame) return;
    state.origin = {
      x: Math.max(0.12, Math.min(0.88, (event.clientX - bounds.left - state.frame.x) / state.frame.width)),
      y: Math.max(0.12, Math.min(0.88, (event.clientY - bounds.top - state.frame.y) / state.frame.height))
    };
    render();
  });
  canvas2d.addEventListener("pointerup", () => { state.dragging = false; });
  canvas2d.addEventListener("pointercancel", () => { state.dragging = false; });

  document.getElementById("export").addEventListener("click", () => {
    try {
      const dataUrl = state.engine === "2d"
        ? canvas2d.toDataURL("image/png")
        : window.FlareRenderer3D.exportImage();
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `rectangular-flare-${state.engine}.png`;
      link.click();
      status.textContent = "PNG exported successfully";
    } catch (error) {
      console.error("Could not export the visualization.", error);
      status.textContent = "Export failed. Check the browser console for details.";
    }
  });

  window.addEventListener("resize", render);
  render();
})();
