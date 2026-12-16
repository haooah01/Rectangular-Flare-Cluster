(function () {
  "use strict";

  function draw(canvas, layout, options) {
    const context = canvas.getContext("2d");
    const bounds = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, bounds.width);
    const height = Math.max(1, bounds.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const pad = 46;
    const availableWidth = Math.max(1, width - pad * 2);
    const availableHeight = Math.max(1, height - pad * 2);
    const aspect = options.aspect;
    let frameWidth = Math.min(availableWidth, availableHeight * aspect);
    let frameHeight = frameWidth / aspect;
    if (frameHeight > availableHeight) {
      frameHeight = availableHeight;
      frameWidth = frameHeight * aspect;
    }
    const frame = {
      x: (width - frameWidth) / 2,
      y: (height - frameHeight) / 2,
      width: frameWidth,
      height: frameHeight
    };
    const origin = {
      x: frame.x + frame.width * options.origin.x,
      y: frame.y + frame.height * options.origin.y
    };
    const rounding = options.projection === "squircle" ? 0.55 : 0;
    const points = new Map();
    const scale = Math.min(frame.width, frame.height) * 0.49;

    for (const node of layout.nodes) {
      const point = window.FlareMath.project(
        node.x, node.y, frame.width * 0.96, frame.height * 0.96,
        { x: 0, y: 0 }, rounding
      );
      point.x = Math.max(frame.x + 2, Math.min(frame.x + frame.width - 2, origin.x + point.x));
      point.y = Math.max(frame.y + 2, Math.min(frame.y + frame.height - 2, origin.y + point.y));
      points.set(node, point);
    }

    context.save();
    context.globalCompositeOperation = "lighter";
    for (const link of layout.links) {
      const source = points.get(link.source);
      const target = points.get(link.target);
      const color = `hsla(${166 + target.y / Math.max(height, 1) * 34}, 95%, 65%, 0.34)`;
      context.strokeStyle = color;
      context.lineWidth = link.target.depth === 1 ? 1.4 : 0.8;
      context.beginPath();
      context.moveTo(source.x, source.y);
      if (options.topology === "orthogonal") {
        context.lineTo(target.x, source.y);
      } else {
        const bendX = source.x + (target.x - source.x) * 0.52;
        const bendY = source.y + (target.y - source.y) * 0.52;
        context.quadraticCurveTo(bendX, bendY, target.x, target.y);
      }
      context.stroke();
    }

    for (const node of layout.nodes) {
      const point = points.get(node);
      const core = node.depth === 0;
      const radius = core ? 5 : Math.max(1.3, 3.2 - node.depth * 0.36);
      context.fillStyle = core ? "#d9fff6" : `hsla(${165 + node.depth * 9}, 90%, 65%, ${0.72 - node.depth * 0.07})`;
      context.shadowColor = "#5ef0cf";
      context.shadowBlur = core ? 18 : (node.depth === 1 ? 8 : 3);
      context.beginPath();
      context.arc(point.x, point.y, radius, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();

    context.strokeStyle = options.projection === "squircle" ? "#37534f" : "#253448";
    context.lineWidth = 1;
    context.setLineDash([3, 7]);
    context.strokeRect(frame.x, frame.y, frame.width, frame.height);
    context.setLineDash([]);

    const glow = context.createRadialGradient(origin.x, origin.y, 0, origin.x, origin.y, scale * 0.34);
    glow.addColorStop(0, "rgba(90, 237, 204, 0.11)");
    glow.addColorStop(1, "rgba(90, 237, 204, 0)");
    context.fillStyle = glow;
    context.fillRect(frame.x, frame.y, frame.width, frame.height);
    return { frame, origin };
  }

  window.FlareRenderer2D = { draw };
})();
