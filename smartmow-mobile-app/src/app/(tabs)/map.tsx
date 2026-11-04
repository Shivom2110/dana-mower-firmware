
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

const terrainHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
  />

  <style>
    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #b9dbe9;
      font-family: -apple-system, Arial, sans-serif;
    }

    #scene {
      position: absolute;
      inset: 0;
      touch-action: none;
    }

    #scene canvas {
      display: block;
      touch-action: none;
    }

    #loading {
      position: absolute;
      top: 45%;
      width: 100%;
      text-align: center;
      color: #17342b;
      font-size: 14px;
      pointer-events: none;
    }

    .topControls {
      position: absolute;
      top: 10px;
      left: 10px;
      right: 10px;
      display: flex;
      gap: 7px;
      z-index: 10;
    }

    button {
      border: 0;
      border-radius: 9px;
      padding: 10px 9px;
      font-size: 12px;
      font-weight: 700;
      color: #153529;
      background: rgba(255,255,255,0.94);
    }

    button.active {
      color: white;
      background: #168451;
    }

    .panel {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 10px;
      padding: 12px;
      border-radius: 13px;
      background: rgba(255,255,255,0.95);
      z-index: 10;
      color: #18362e;
    }

    .panelTitle {
      font-size: 13px;
      font-weight: 800;
      margin-bottom: 8px;
    }

    .sliderRow {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 12px;
    }

    input[type=range] {
      flex: 1;
      accent-color: #168451;
    }

    .checks {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 9px;
      font-size: 12px;
    }

    .checks label {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .hint {
      font-size: 10px;
      color: #64746d;
      margin-top: 8px;
    }

    .badge {
      position: absolute;
      top: 60px;
      left: 10px;
      z-index: 10;
      background: rgba(255,255,255,0.90);
      padding: 7px 10px;
      border-radius: 8px;
      color: #245d40;
      font-size: 11px;
      font-weight: bold;
    }

.mowerPanel {
  position: absolute;
  top: 105px;
  left: 10px;
  right: 10px;
  padding: 12px;
  border-radius: 12px;
  background: rgba(255,255,255,0.94);
  color: #18362e;
  z-index: 10;
}

.mowerTitle {
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 5px;
}

.mowerStatus {
  font-size: 12px;
  margin-bottom: 9px;
}

.mowerButtons {
  display: flex;
  gap: 8px;
}

.mowerButtons button {
  flex: 1;
  background: #e2e8f0;
}

.mowerButtons .startButton {
  background: #16a34a;
  color: white;
}

.coverageLabel {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  margin-bottom: 7px;
  font-size: 12px;
}

.coverageTrack {
  height: 9px;
  background: #d1d5db;
  border-radius: 10px;
  overflow: hidden;
}

#coverageFill {
  width: 0%;
  height: 100%;
  background: #22c55e;
  transition: width 0.2s;
}

  </style>
</head>

<body>
  <div id="scene"></div>
  <div id="loading">Loading 3D lawn...</div>

  <div class="topControls">
    <button id="perspective" class="active">
      3D View
    </button>

    <button id="overhead">
      Overhead
    </button>

    <button id="reset">
      Reset Camera
    </button>
  </div>

  <div class="badge">SmartMow · Demo Terrain</div>

<div class="mowerPanel">
  <div class="mowerTitle">Mower Simulation</div>

  <div class="mowerStatus">
    Status: <strong id="mowerStatus">Docked</strong>
  </div>

  <div class="mowerButtons">
    <button id="startMowing" class="startButton">
      Start
    </button>

    <button id="pauseMowing">
      Pause
    </button>

    <button id="returnDock">
      Dock
    </button>
  </div>

  <div class="coverageLabel">
    Lawn Coverage:
    <strong id="coverageValue">0%</strong>
  </div>

  <div class="coverageTrack">
    <div id="coverageFill"></div>
  </div>
</div>

  <div class="panel">
    <div class="panelTitle">Terrain Controls</div>

    <div class="sliderRow">
      <span>Hill Height</span>
      <input
        id="heightSlider"
        type="range"
        min="0"
        max="200"
        value="100"
      />
      <span id="heightValue">100%</span>
    </div>

    <div class="checks">
      <label>
        <input id="treesToggle" type="checkbox" checked />
        Trees
      </label>

      <label>
        <input id="rocksToggle" type="checkbox" checked />
        Obstacles
      </label>

      <label>
        <input id="boundaryToggle" type="checkbox" checked />
        Boundary
      </label>
    </div>

    <div class="hint">
      Drag to rotate · Pinch to zoom · Two-finger drag to pan
    </div>
  </div>

  <script type="module">
    import * as THREE from
      'https://esm.sh/three@0.160.1';

    const container = document.getElementById('scene');
    const loading = document.getElementById('loading');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#b9dbe9');

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(
      0xffffff,
      0x68866c,
      2.1
    ));

    const sunlight = new THREE.DirectionalLight(
      0xffffff,
      2.2
    );

    sunlight.position.set(12, 24, 14);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1024, 1024);
    sunlight.shadow.camera.left = -20;
    sunlight.shadow.camera.right = 20;
    sunlight.shadow.camera.top = 20;
    sunlight.shadow.camera.bottom = -20;

    scene.add(sunlight);

    let heightScale = 1;

    function terrainHeight(x, z) {
      const hill1 =
        2.0 * Math.exp(
          -((x + 5) ** 2 + (z + 3) ** 2) / 30
        );

      const hill2 =
        1.5 * Math.exp(
          -((x - 4) ** 2 + (z - 4) ** 2) / 22
        );

      const waves =
        0.35 * Math.sin(x * 0.65) *
        Math.cos(z * 0.55);

      return (hill1 + hill2 + waves) * heightScale;
    }

    const groundGeometry = new THREE.PlaneGeometry(
      24, 24, 70, 70
    );

    groundGeometry.rotateX(-Math.PI / 2);

    const originalPositions =
      groundGeometry.attributes.position.array.slice();

    const colors = [];
    const green = new THREE.Color();

    for (
      let i = 0;
      i < groundGeometry.attributes.position.count;
      i++
    ) {
      const x = originalPositions[i * 3];
      const z = originalPositions[i * 3 + 2];

      const shade =
        0.46 +
        0.07 * Math.sin(x * 1.3) *
        Math.cos(z * 1.1);

      green.setHSL(0.32, 0.52, shade);

      colors.push(green.r, green.g, green.b);
    }

    groundGeometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(colors, 3)
    );

    const grassMaterial = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.95,
      side: THREE.DoubleSide
    });

    const ground = new THREE.Mesh(
      groundGeometry,
      grassMaterial
    );

    ground.receiveShadow = true;
    scene.add(ground);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.6, 24),
      new THREE.MeshStandardMaterial({
        color: '#654b35'
      })
    );

    base.position.y = -0.45;
    base.receiveShadow = true;
    scene.add(base);

    function createTree(x, z, size) {
      const group = new THREE.Group();

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
          0.16 * size,
          0.23 * size,
          1.3 * size,
          8
        ),
        new THREE.MeshStandardMaterial({
          color: '#765039'
        })
      );

      trunk.position.y = 0.65 * size;
      group.add(trunk);

      const foliageMaterial =
        new THREE.MeshStandardMaterial({
          color: '#176d38',
          roughness: 0.9
        });

      for (let level = 0; level < 3; level++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(
            (1.1 - level * 0.18) * size,
            1.6 * size,
            8
          ),
          foliageMaterial
        );

        cone.position.y =
          (1.45 + level * 0.65) * size;

        cone.castShadow = true;
        group.add(cone);
      }

      group.position.set(
        x,
        terrainHeight(x, z),
        z
      );

      group.userData = { x, z };
      scene.add(group);

      return group;
    }

    const trees = [
      createTree(-9, -8, 1.0),
      createTree(-6, -9, 0.8),
      createTree(8, -8, 1.1),
      createTree(9, 6, 0.9),
      createTree(-9, 7, 1.0),
      createTree(-5, 9, 0.8),
      createTree(6, 9, 1.0),
      createTree(10, -2, 0.8)
    ];

    function createRock(x, z, size) {
      const mesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(size, 0),
        new THREE.MeshStandardMaterial({
          color: '#818b87',
          roughness: 1
        })
      );

      mesh.scale.set(1.3, 0.65, 0.9);
      mesh.position.set(
        x,
        terrainHeight(x, z) + size * 0.4,
        z
      );

      mesh.rotation.y = x * 0.4;
      mesh.castShadow = true;

      mesh.userData = { x, z, size };

      scene.add(mesh);
      return mesh;
    }

    const rocks = [
      createRock(-3, 5, 0.7),
      createRock(4, -6, 0.6),
      createRock(7, 3, 0.8),
      createRock(-7, -2, 0.5)
    ];

    const mower = new THREE.Group();

    const yellowMaterial =
      new THREE.MeshStandardMaterial({
        color: '#f7c41e',
        metalness: 0.12,
        roughness: 0.45
      });

    const darkMaterial =
      new THREE.MeshStandardMaterial({
        color: '#26332e',
        roughness: 0.85
      });

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.55, 2.0),
      yellowMaterial
    );

    body.position.y = 0.52;
    body.castShadow = true;
    mower.add(body);

    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.3, 1.1),
      yellowMaterial
    );

    hood.position.set(0, 0.93, -0.25);
    hood.castShadow = true;
    mower.add(hood);

    for (const x of [-0.83, 0.83]) {
      for (const z of [-0.66, 0.66]) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(
            0.35, 0.35, 0.2, 16
          ),
          darkMaterial
        );

        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.34, z);
        wheel.castShadow = true;
        mower.add(wheel);
      }
    }

    const mowerX = 0;
    const mowerZ = 0;

    mower.position.set(
      mowerX,
      terrainHeight(mowerX, mowerZ),
      mowerZ
    );

    mower.rotation.y = -0.4;
    scene.add(mower);

let mowingState = 'Docked';
let mowingProgress = 0;
let lastFrameTime = 0;

const mowingPath = [];

const PATH_ROWS = 10;
const PATH_COLS = 10;

for (let row = 0; row < PATH_ROWS; row++) {
  const columns = Array.from(
    { length: PATH_COLS },
    (_, index) => index
  );

  if (row % 2 === 1) {
    columns.reverse();
  }

  for (const col of columns) {
    mowingPath.push({
      x: -9 + col * 2,
      z: -9 + row * 2
    });
  }
}

const trailPositions = [];

const trailGeometry = new THREE.BufferGeometry();

const trailLine = new THREE.Line(
  trailGeometry,
  new THREE.LineBasicMaterial({
    color: '#facc15',
    linewidth: 2
  })
);

scene.add(trailLine);

function updateMowerStatus() {
  document.getElementById(
    'mowerStatus'
  ).textContent = mowingState;

  const coverage = Math.min(
    100,
    Math.round(
      (mowingProgress / mowingPath.length) * 100
    )
  );

  document.getElementById(
    'coverageValue'
  ).textContent = coverage + '%';

  document.getElementById(
    'coverageFill'
  ).style.width = coverage + '%';
}

function updateTrail() {
  trailGeometry.setFromPoints(
    trailPositions.map(
      (point) => new THREE.Vector3(
        point.x,
        terrainHeight(point.x, point.z) + 0.15,
        point.z
      )
    )
  );
}

document.getElementById(
  'startMowing'
).onclick = () => {
  if (mowingProgress >= mowingPath.length) {
    mowingProgress = 0;
    trailPositions.length = 0;
    updateTrail();
  }

  mowingState = 'Mowing';
  updateMowerStatus();
};

document.getElementById(
  'pauseMowing'
).onclick = () => {
  if (mowingState === 'Mowing') {
    mowingState = 'Paused';
  } else if (mowingState === 'Paused') {
    mowingState = 'Mowing';
  }

  updateMowerStatus();
};

document.getElementById(
  'returnDock'
).onclick = () => {
  mowingState = 'Returning';
  updateMowerStatus();
};

function updateMower(deltaTime) {
  if (mowingState === 'Mowing') {
    const index = Math.floor(mowingProgress);

    if (index >= mowingPath.length) {
      mowingState = 'Completed';
      updateMowerStatus();
      return;
    }

    const targetPoint = mowingPath[index];

    const destination = new THREE.Vector3(
      targetPoint.x,
      terrainHeight(targetPoint.x, targetPoint.z),
      targetPoint.z
    );

    const direction = destination.clone()
      .sub(mower.position);

    const distance = direction.length();

    const movementSpeed = 4;

    if (distance < 0.2) {
      mowingProgress = index + 1;

      trailPositions.push({
        x: targetPoint.x,
        z: targetPoint.z
      });

      updateTrail();
      updateMowerStatus();
    } else {
      direction.normalize();

      const step = Math.min(
        distance,
        movementSpeed * deltaTime
      );

      mower.position.addScaledVector(
        direction,
        step
      );

      mower.rotation.y = Math.atan2(
        direction.x,
        direction.z
      );
    }
  }

  if (mowingState === 'Returning') {
    const destination = new THREE.Vector3(
      0,
      terrainHeight(0, 0),
      0
    );

    const direction = destination.clone()
      .sub(mower.position);

    const distance = direction.length();

    if (distance < 0.2) {
      mower.position.copy(destination);
      mowingState = 'Docked';
      updateMowerStatus();
    } else {
      direction.normalize();

      mower.position.addScaledVector(
        direction,
        Math.min(distance, 5 * deltaTime)
      );

      mower.rotation.y = Math.atan2(
        direction.x,
        direction.z
      );
    }
  }
}

updateMowerStatus();


    const boundaryGroup = new THREE.Group();

    const boundaryPoints = [
      [-11.6, -11.6],
      [11.6, -11.6],
      [11.6, 11.6],
      [-11.6, 11.6],
      [-11.6, -11.6]
    ];

    const boundaryVertices = boundaryPoints.map(
      ([x, z]) => new THREE.Vector3(
        x,
        terrainHeight(x, z) + 0.25,
        z
      )
    );

    const boundaryGeometry =
      new THREE.BufferGeometry().setFromPoints(
        boundaryVertices
      );

    const boundaryLine = new THREE.Line(
      boundaryGeometry,
      new THREE.LineBasicMaterial({
        color: '#f8e15a'
      })
    );

    boundaryGroup.add(boundaryLine);
    scene.add(boundaryGroup);

    function updateTerrain() {
      const positions =
        groundGeometry.attributes.position;

      for (let i = 0; i < positions.count; i++) {
        const x = originalPositions[i * 3];
        const z = originalPositions[i * 3 + 2];

        positions.setY(i, terrainHeight(x, z));
      }

      positions.needsUpdate = true;
      groundGeometry.computeVertexNormals();

      trees.forEach((tree) => {
        const { x, z } = tree.userData;
        tree.position.y = terrainHeight(x, z);
      });

      rocks.forEach((rock) => {
        const { x, z, size } = rock.userData;
        rock.position.y =
          terrainHeight(x, z) + size * 0.4;
      });

      mower.position.y =
        terrainHeight(mowerX, mowerZ);

      boundaryPoints.forEach(([x, z], index) => {
        boundaryGeometry.attributes.position.setXYZ(
          index,
          x,
          terrainHeight(x, z) + 0.25,
          z
        );
      });

      boundaryGeometry.attributes.position.needsUpdate =
        true;
    }

    updateTerrain();

    // Camera orbit controls
    let radius = 36;
    let theta = 0.65;
    let phi = 0.95;

    const target = new THREE.Vector3(0, 0, 0);

    function updateCamera() {
      camera.position.set(
        target.x +
          radius * Math.sin(phi) * Math.sin(theta),
        target.y +
          radius * Math.cos(phi),
        target.z +
          radius * Math.sin(phi) * Math.cos(theta)
      );

      camera.lookAt(target);
    }

    function perspectiveView() {
      radius = 36;
      theta = 0.65;
      phi = 0.95;
      target.set(0, 0, 0);
      updateCamera();
    }

    function overheadView() {
      radius = 35;
      theta = 0;
      phi = 0.015;
      target.set(0, 0, 0);
      updateCamera();
    }

    updateCamera();

    const perspectiveButton =
      document.getElementById('perspective');

    const overheadButton =
      document.getElementById('overhead');

    function selectView(which) {
      perspectiveButton.classList.toggle(
        'active',
        which === 'perspective'
      );

      overheadButton.classList.toggle(
        'active',
        which === 'overhead'
      );
    }

    perspectiveButton.onclick = () => {
      perspectiveView();
      selectView('perspective');
    };

    overheadButton.onclick = () => {
      overheadView();
      selectView('overhead');
    };

    document.getElementById('reset').onclick = () => {
      perspectiveView();
      selectView('perspective');
    };

    document.getElementById('heightSlider')
      .addEventListener('input', (event) => {
        heightScale =
          Number(event.target.value) / 100;

        document.getElementById(
          'heightValue'
        ).textContent = event.target.value + '%';

        updateTerrain();
      });

    document.getElementById('treesToggle')
      .addEventListener('change', (event) => {
        trees.forEach((tree) => {
          tree.visible = event.target.checked;
        });
      });

    document.getElementById('rocksToggle')
      .addEventListener('change', (event) => {
        rocks.forEach((rock) => {
          rock.visible = event.target.checked;
        });
      });

    document.getElementById('boundaryToggle')
      .addEventListener('change', (event) => {
        boundaryGroup.visible = event.target.checked;
      });

    const canvas = renderer.domElement;

    const pointers = new Map();
    let previousSingle = null;
    let previousMulti = null;

    function multiState() {
      const values = [...pointers.values()];
      if (values.length < 2) return null;

      const a = values[0];
      const b = values[1];

      return {
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
        distance: Math.hypot(
          a.x - b.x,
          a.y - b.y
        )
      };
    }

    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);

      pointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY
      });

      if (pointers.size === 1) {
        previousSingle = {
          x: event.clientX,
          y: event.clientY
        };
        previousMulti = null;
      } else {
        previousMulti = multiState();
        previousSingle = null;
      }
    });

    canvas.addEventListener('pointermove', (event) => {
      if (!pointers.has(event.pointerId)) return;

      pointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY
      });

      if (pointers.size === 1 && previousSingle) {
        const dx = event.clientX - previousSingle.x;
        const dy = event.clientY - previousSingle.y;

        theta -= dx * 0.009;
        phi = Math.max(
          0.015,
          Math.min(Math.PI / 2.05, phi - dy * 0.009)
        );

        previousSingle = {
          x: event.clientX,
          y: event.clientY
        };

        updateCamera();
      }

      if (pointers.size >= 2) {
        const current = multiState();

        if (current && previousMulti) {
          const ratio =
            previousMulti.distance /
            Math.max(current.distance, 1);

          radius = Math.max(
            13,
            Math.min(75, radius * ratio)
          );

          const dx = current.x - previousMulti.x;
          const dy = current.y - previousMulti.y;

          const right = new THREE.Vector3()
            .setFromMatrixColumn(camera.matrix, 0);

          const forward = new THREE.Vector3(
            -right.z,
            0,
            right.x
          );

          target.addScaledVector(
            right,
            -dx * radius * 0.0012
          );

          target.addScaledVector(
            forward,
            dy * radius * 0.0012
          );

          target.x = THREE.MathUtils.clamp(
            target.x, -10, 10
          );

          target.z = THREE.MathUtils.clamp(
            target.z, -10, 10
          );

          updateCamera();
        }

        previousMulti = current;
      }
    });

    function endPointer(event) {
      pointers.delete(event.pointerId);
      previousMulti = multiState();

      if (pointers.size === 1) {
        previousSingle = [...pointers.values()][0];
      } else {
        previousSingle = null;
      }
    }

    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);

    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();

      radius = Math.max(
        13,
        Math.min(75, radius + event.deltaY * 0.03)
      );

      updateCamera();
    }, { passive: false });

    window.addEventListener('resize', () => {
      camera.aspect =
        window.innerWidth / window.innerHeight;

      camera.updateProjectionMatrix();

      renderer.setSize(
        window.innerWidth,
        window.innerHeight
      );
    });

    loading.style.display = 'none';


const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const deltaTime = Math.min(
    clock.getDelta(),
    0.05
  );

  updateMower(deltaTime);

  renderer.render(scene, camera);
}

animate();

  </script>
</body>
</html>
`;

export default function MapScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        nestedScrollEnabled
      >
        <Text style={styles.title}>3D Lawn Map</Text>

        <Text style={styles.subtitle}>
          Interactive terrain and property visualization
        </Text>

        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            SIMULATION MODE — NO LIVE GPS DATA
          </Text>
        </View>

        <View style={styles.mapCard}>
          <Text style={styles.sectionTitle}>
            Property Terrain
          </Text>

          <View style={styles.viewer}>
            <WebView
              source={{ html: terrainHTML }}
              originWhitelist={['*']}
              javaScriptEnabled
              domStorageEnabled
              scrollEnabled={false}
              bounces={false}
              style={styles.webview}
              onError={(event) => {
                console.warn(
                  '3D WebView error:',
                  event.nativeEvent.description
                );
              }}
            />
          </View>

          <Text style={styles.description}>
            Drag the terrain to rotate. Pinch to zoom.
            Use two fingers to move the camera.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Map Information
          </Text>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Terrain</Text>
            <Text style={styles.value}>
              Uneven / Hilly
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Property boundary</Text>
            <Text style={styles.value}>
              Demo boundary
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Mower</Text>
            <Text style={styles.value}>
              Yellow 3D model
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>GPS</Text>
            <Text style={styles.warning}>
              Not Connected
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>LiDAR</Text>
            <Text style={styles.warning}>
              Not Connected
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Mower Mapping Status
          </Text>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Mapping mode</Text>
            <Text style={styles.value}>
              Demonstration
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Mower position</Text>
            <Text style={styles.value}>
              Simulated
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Coverage tracking</Text>
            <Text style={styles.warning}>
              Not Connected
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          3D terrain is generated locally in the viewer.
          It is not a measured map of your property.
          No physical mower commands are sent.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1420',
  },
  content: {
    padding: 20,
    paddingTop: 20,
    paddingBottom: 50,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 18,
  },
  banner: {
    backgroundColor: '#423315',
    padding: 14,
    borderRadius: 12,
    marginBottom: 18,
  },
  bannerText: {
    color: '#FBBF24',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: 'bold',
  },
  mapCard: {
    backgroundColor: '#182537',
    borderRadius: 16,
    padding: 12,
    marginBottom: 18,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  viewer: {
    height: 490,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#b9dbe9',
  },
  webview: {
    flex: 1,
    backgroundColor: '#b9dbe9',
  },
  description: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
  },
  card: {
    backgroundColor: '#182537',
    padding: 18,
    borderRadius: 16,
    marginBottom: 18,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    gap: 12,
  },
  label: {
    color: '#94A3B8',
    fontSize: 14,
    flex: 1,
  },
  value: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    flexShrink: 1,
  },
  warning: {
    color: '#FBBF24',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
