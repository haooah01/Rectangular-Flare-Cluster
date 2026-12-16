(function () {
  "use strict";

  function makeTree(branches, depth) {
    let seed = 93741;
    function random() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    function children(level, parentIndex) {
      if (level >= depth) return [];
      const count = level === 0 ? branches : 2 + Math.floor(random() * 3);
      return Array.from({ length: count }, (_, index) => ({
        name: `Node ${level + 1}.${parentIndex + 1}.${index + 1}`,
        value: 1 + Math.round(random() * 8),
        children: children(level + 1, index)
      }));
    }

    return { name: "Core", children: children(0, 0) };
  }

  window.FlareData = { makeTree };
})();
