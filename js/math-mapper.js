(function () {
  "use strict";

  function boundaryRadius(angle, width, height, rounding) {
    const cosine = Math.abs(Math.cos(angle));
    const sine = Math.abs(Math.sin(angle));
    const rectangular = Math.min(
      cosine < 1e-8 ? Infinity : width / 2 / cosine,
      sine < 1e-8 ? Infinity : height / 2 / sine
    );
    if (rounding <= 0) return rectangular;

    const ellipse = 1 / Math.sqrt(
      (Math.cos(angle) / (width / 2)) ** 2 +
      (Math.sin(angle) / (height / 2)) ** 2
    );
    return rectangular * (1 - rounding) + ellipse * rounding;
  }

  function project(angle, radius, width, height, origin, rounding) {
    const maxRadius = boundaryRadius(angle, width, height, rounding);
    const adjustedRadius = Math.pow(Math.max(0, radius), 0.88) * maxRadius;
    return {
      x: origin.x + adjustedRadius * Math.cos(angle),
      y: origin.y + adjustedRadius * Math.sin(angle)
    };
  }

  function elevation(radius, mode) {
    if (mode === "vortex") return -Math.pow(1 - radius, 1.4);
    if (mode === "terrain") return Math.sin(radius * Math.PI * 5) * 0.16;
    return Math.pow(1 - radius, 0.9);
  }

  window.FlareMath = { project, elevation };
})();
