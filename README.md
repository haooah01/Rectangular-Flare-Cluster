# Rectangular-Flare-Cluster

An interactive visualization experiment that projects hierarchical flare clusters into rectangular and rounded-rectangle viewports using D3.js, Canvas 2D, and Three.js.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![D3.js](https://img.shields.io/badge/D3.js-v7-orange.svg)](https://d3js.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r128-black.svg)](https://threejs.org/)

## Preview

![Rectangular Flare Cluster preview](https://github.com/user-attachments/assets/0868638d-bbd7-4414-baf3-0d4110d0ed0c)

![Rectangular Flare Cluster preview](https://github.com/user-attachments/assets/a0106d85-a463-45a2-bd97-f3d379bac9e6)

![Rectangular Flare Cluster 3D preview](https://github.com/user-attachments/assets/768bc77b-40ea-4ad5-bac6-23c8c8407822)

## Features

- Switch between a lightweight Canvas 2D renderer and an interactive Three.js WebGL view.
- Project D3 cluster layouts into rectangular or rounded-rectangle boundaries.
- Adjust the aspect ratio, number of primary branches, and hierarchy depth.
- Choose curved or orthogonal links in the 2D view.
- Explore pyramid, vortex-well, and terrain elevation in 3D; orbit and zoom with the mouse.
- Drag the 2D core to change its focal position and export either view as a PNG.

The visualization uses deterministic generated sample data. It is a standalone demo rather than a data-importing chart library.

## Run locally

Clone the repository and serve its root directory with any static file server:

```sh
git clone https://github.com/haooah01/Rectangular-Flare-Cluster.git
cd Rectangular-Flare-Cluster
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). The page loads D3.js and Three.js from public CDNs, so an internet connection is required. No package installation or build step is needed.

You can also open `index.html` directly for the 2D renderer; a local server is recommended for consistent WebGL and browser behavior.

## Controls

| Control | Effect |
| --- | --- |
| Render engine | Switch between Canvas 2D and Three.js WebGL |
| Boundary / aspect ratio | Change the projected frame |
| Link routing | Choose curved or orthogonal 2D links |
| Primary branches / hierarchy depth | Change the generated tree |
| 3D elevation | Select pyramid, vortex-well, or terrain height |
| Drag in 2D | Reposition the flare core |
| Download PNG | Save the current visualization |

## Project structure

```text
.
├── css/style.css          # Responsive studio interface
├── data/sample-data.js    # Deterministic hierarchical sample generator
├── docs/README-drafts/    # Source documentation drafts
├── js/
│   ├── app.js             # Controls, state, and render coordination
│   ├── math-mapper.js     # Polar projection and elevation functions
│   ├── renderer-2d.js     # Canvas renderer
│   └── renderer-3d.js     # Three.js renderer
├── index.html
├── LICENSE
└── README.md
```

## License

This project is distributed under the [MIT License](LICENSE).
