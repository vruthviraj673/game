
import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b8d4);
scene.fog = new THREE.Fog(0x91b8d4, 100, 480);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.getElementById("game").appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0xddeeff, 0x53604a, 2));

const sun = new THREE.DirectionalLight(0xffe0bd, 3);
sun.position.set(-70, 100, 50);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -100;
sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100;
sun.shadow.camera.bottom = -100;
scene.add(sun);

// MATERIALS
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x53634c,
  roughness: 1
});

const roadMat = new THREE.MeshStandardMaterial({
  color: 0x292d31,
  roughness: 0.9
});

const lineMat = new THREE.MeshStandardMaterial({
  color: 0xf4e8c2,
  roughness: 0.8
});

// GROUND
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(1000, 1000),
  groundMat
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);

// ROAD
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 1000),
  roadMat
);
road.rotation.x = -Math.PI / 2;
road.position.y = 0;
road.receiveShadow = true;
scene.add(road);

// ROAD EDGE LINES
for (const x of [-8.5, 8.5]) {
  const edge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 1000),
    lineMat
  );
  edge.rotation.x = -Math.PI / 2;
  edge.position.set(x, 0.025, 0);
  scene.add(edge);
}

// DASHED CENTER LINE
for (let z = -490; z < 500; z += 12) {
  const dash = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 5),
    lineMat
  );
  dash.rotation.x = -Math.PI / 2;
  dash.position.set(0, 0.03, z);
  scene.add(dash);
}

// SIDEWALKS
for (const x of [-11, 11]) {
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(4, 0.25, 1000),
    new THREE.MeshStandardMaterial({ color: 0x858585 })
  );
  sidewalk.position.set(x, 0.05, 0);
  sidewalk.receiveShadow = true;
  scene.add(sidewalk);
}

// BUILDINGS
const buildingMaterials = [
  0x9aabb7, 0xb9a995, 0x7c8995,
  0xc5c0b4, 0x6d7e88, 0xd0b6a0
].map(color => new THREE.MeshStandardMaterial({
  color,
  roughness: 0.82,
  metalness: 0.05
}));

function createBuilding(x, z, width, depth, height, material) {
  const building = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );

  building.position.set(x, height / 2, z);
  building.castShadow = true;
  building.receiveShadow = true;
  scene.add(building);

  // Front windows
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0x263f50,
    metalness: 0.35,
    roughness: 0.25
  });

  for (let y = 3; y < height - 2; y += 4) {
    for (let wx = -width / 2 + 2; wx < width / 2 - 1; wx += 3) {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.7, 0.08),
        windowMat
      );
      win.position.set(x + wx, y, z + depth / 2 + 0.05);
      scene.add(win);
    }
  }
}

// CITY BLOCKS
for (let z = -450; z <= 450; z += 45) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const width = 15 + Math.random() * 12;
      const depth = 18 + Math.random() * 15;
      const height = 18 + Math.random() * 65;
      const x = side * (23 + i * 25);

      createBuilding(
        x,
        z + i * 12,
        width,
        depth,
        height,
        buildingMaterials[
          Math.floor(Math.random() * buildingMaterials.length)
        ]
      );
    }
  }
}

// DISTANT MOUNTAINS
const mountainMat = new THREE.MeshStandardMaterial({
  color: 0x657d75,
  roughness: 1
});

for (let i = 0; i < 18; i++) {
  const mountain = new THREE.Mesh(
    new THREE.ConeGeometry(35 + Math.random() * 35, 60 + Math.random() * 70, 5),
    mountainMat
  );

  mountain.position.set(
    (Math.random() - 0.5) * 500,
    25,
    -350 - Math.random() * 250
  );
  scene.add(mountain);
}

// CAR GROUP
const car = new THREE.Group();
scene.add(car);

const paint = new THREE.MeshStandardMaterial({
  color: 0xb90d18,
  metalness: 0.8,
  roughness: 0.23
});

const dark = new THREE.MeshStandardMaterial({
  color: 0x10151b,
  metalness: 0.45,
  roughness: 0.35
});

const glass = new THREE.MeshStandardMaterial({
  color: 0x142d3b,
  metalness: 0.65,
  roughness: 0.12
});

const body = new THREE.Mesh(
  new THREE.BoxGeometry(2.2, 0.65, 4.5),
  paint
);
body.position.y = 0.85;
body.castShadow = true;
car.add(body);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.65, 0.8, 2.2),
  glass
);
cabin.position.set(0, 1.52, -0.25);
cabin.castShadow = true;
car.add(cabin);

const roof = new THREE.Mesh(
  new THREE.BoxGeometry(1.55, 0.12, 1.8),
  paint
);
roof.position.set(0, 1.95, -0.3);
car.add(roof);

// FRONT AND REAR BUMPERS
for (const z of [-2.28, 2.28]) {
  const bumper = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.22, 0.18),
    dark
  );
  bumper.position.set(0, 0.55, z);
  car.add(bumper);
}

// HEADLIGHTS
const headlightMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  emissive: 0xcdeaff,
  emissiveIntensity: 2
});

for (const x of [-0.72, 0.72]) {
  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.16, 0.08),
    headlightMat
  );
  light.position.set(x, 0.9, -2.28);
  car.add(light);
}

// WHEELS
const wheels = [];

for (const x of [-1.12, 1.12]) {
  for (const z of [-1.45, 1.45]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 0.28, 24),
      dark
    );

    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.48, z);
    wheel.castShadow = true;
    car.add(wheel);
    wheels.push(wheel);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.3, 16),
      new THREE.MeshStandardMaterial({
        color: 0x9fa7ad,
        metalness: 0.9,
        roughness: 0.25
      })
    );

    rim.rotation.z = Math.PI / 2;
    rim.position.copy(wheel.position);
    car.add(rim);
  }
}

car.position.set(0, 0, 0);

// CAMERA
camera.position.set(0, 5, 10);
const cameraTarget = new THREE.Vector3();

// INPUT
const keys = {};
let speed = 0;
let steering = 0;
const maxSpeed = 55;

window.addEventListener("keydown", event => {
  keys[event.key] = true;
});

window.addEventListener("keyup", event => {
  keys[event.key] = false;
});

document.querySelectorAll("#controls button").forEach(button => {
  const key = button.dataset.key;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys[key] = true;
    button.setPointerCapture(event.pointerId);
  });

  const release = () => keys[key] = false;
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});

// GAME LOOP
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  const accelerating =
    keys.ArrowUp || keys.w || keys.W;

  const braking =
    keys.ArrowDown || keys.s || keys.S;

  const left =
    keys.ArrowLeft || keys.a || keys.A;

  const right =
    keys.ArrowRight || keys.d || keys.D;

  if (accelerating) speed += 24 * dt;
  else if (braking) speed -= 40 * dt;
  else speed *= Math.pow(0.985, dt * 60);

  speed = THREE.MathUtils.clamp(speed, -12, maxSpeed);

  const targetSteering = (right ? 1 : 0) - (left ? 1 : 0);
  steering = THREE.MathUtils.lerp(steering, targetSteering, 5 * dt);

  const movement = speed * dt * 0.12;

  car.rotation.y -= steering * movement * 0.045;
  car.position.x -= Math.sin(car.rotation.y) * movement;
  car.position.z -= Math.cos(car.rotation.y) * movement;

  // Keep car within the road area
  car.position.x = THREE.MathUtils.clamp(car.position.x, -7, 7);

  // Wheel rotation
  wheels.forEach(wheel => {
    wheel.rotation.x += speed * dt * 0.08;
  });

  // Chase camera
  const behind = new THREE.Vector3(
    Math.sin(car.rotation.y) * 9,
    4.5,
    Math.cos(car.rotation.y) * 9
  );

  const desiredCamera = car.position.clone().add(behind);
  camera.position.lerp(desiredCamera, 1 - Math.pow(0.001, dt));

  cameraTarget.copy(car.position);
  cameraTarget.y += 1.1;
  camera.lookAt(cameraTarget);

  document.getElementById("speed").innerHTML =
    `${Math.round(Math.abs(speed) * 3.6)} <small>KM/H</small>`;

  renderer.render(scene, camera);
}

document.getElementById("loading").style.display = "none";
animate();
