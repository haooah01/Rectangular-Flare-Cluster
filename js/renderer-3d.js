(function () {
  "use strict";

  let renderer;
  let scene;
  let camera;
  let controls;
  let network;
  let host;

  function ensureRenderer(element) {
    if (renderer) return;
    host = element;
    scene = new THREE.Scene();
    scene.background = new THREE.Color("#090e19");
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 2.8, 5.2);
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    host.appendChild(renderer.domElement);
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    scene.add(new THREE.AmbientLight(0x9cb8d8, 1.1));
    const light = new THREE.PointLight(0x5de9cc, 1.8, 12);
    light.position.set(0, 3, 2);
    scene.add(light);
  }

  function resize() {
    if (!renderer || !host) return;
    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function draw(element, layout, options) {
    ensureRenderer(element);
    if (network) {
      scene.remove(network);
      network.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) object.material.dispose();
      });
    }
    network = new THREE.Group();
    const positions = new Map();
    const rounding = options.projection === "squircle" ? 0.55 : 0;
    const pointVertices = [];
    const pointColors = [];
    for (const node of layout.nodes) {
      const projected = window.FlareMath.project(
        node.x, node.y, 3.2, 2.4, { x: 0, y: 0 }, rounding
      );
      const radius = Math.max(0, node.y);
      const z = window.FlareMath.elevation(radius, options.elevation) * 1.35;
      const position = new THREE.Vector3(projected.x, z, projected.y);
      positions.set(node, position);
      pointVertices.push(position.x, position.y, position.z);
      const color = new THREE.Color(node.depth === 0 ? 0xd9fff6 : 0x60e7d0);
      pointColors.push(color.r, color.g, color.b);
    }

    const vertices = [];
    for (const link of layout.links) {
      const source = positions.get(link.source);
      const target = positions.get(link.target);
      vertices.push(source.x, source.y, source.z, target.x, target.y, target.z);
    }
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    const lines = new THREE.LineSegments(lineGeometry, new THREE.LineBasicMaterial({
      color: 0x55dcbf,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending
    }));
    network.add(lines);

    const pointGeometry = new THREE.BufferGeometry();
    pointGeometry.setAttribute("position", new THREE.Float32BufferAttribute(pointVertices, 3));
    pointGeometry.setAttribute("color", new THREE.Float32BufferAttribute(pointColors, 3));
    network.add(new THREE.Points(pointGeometry, new THREE.PointsMaterial({
      size: 0.055,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending
    })));
    scene.add(network);

    const boundaryPoints = [];
    for (let index = 0; index <= 128; index += 1) {
      const angle = index / 128 * Math.PI * 2;
      const point = window.FlareMath.project(angle, 1, 3.2, 2.4, { x: 0, y: 0 }, rounding);
      boundaryPoints.push(new THREE.Vector3(point.x, 0, point.y));
    }
    const boundaryGeometry = new THREE.BufferGeometry().setFromPoints(boundaryPoints);
    network.add(new THREE.LineLoop(boundaryGeometry, new THREE.LineBasicMaterial({
      color: 0x35485e,
      transparent: true,
      opacity: 0.8
    })));
    resize();
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!renderer) return;
    controls.update();
    renderer.render(scene, camera);
  }

  window.addEventListener("resize", resize);
  animate();
  window.FlareRenderer3D = {
    draw,
    exportImage() {
      if (!renderer) throw new Error("The 3D renderer is not ready yet.");
      return renderer.domElement.toDataURL("image/png");
    }
  };
})();
