import * as THREE from 'three';
import './style.css';

const WIDTH = 25;
const DEPTH = 25;
const SAVE_KEY = 'kiraf-world-v1';
const BLOCKS = {
  grass: { name: 'Çimen', color: '#67b84e' },
  dirt: { name: 'Toprak', color: '#9a6842' },
  stone: { name: 'Taş', color: '#858b90' },
  wood: { name: 'Odun', color: '#b67b45' },
  leaves: { name: 'Yaprak', color: '#368d50' },
  sand: { name: 'Kum', color: '#e5cc7c' }
};
const HOTBAR = ['grass', 'dirt', 'stone', 'wood', 'leaves', 'sand'];
const FACE_DATA = [
  { normal: [1, 0, 0], points: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
  { normal: [-1, 0, 0], points: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
  { normal: [0, 1, 0], points: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { normal: [0, -1, 0], points: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { normal: [0, 0, 1], points: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] },
  { normal: [0, 0, -1], points: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] }
];
const keyOf = (x, y, z) => `${x},${y},${z}`;
const parseKey = (key) => key.split(',').map(Number);

const canvas = document.querySelector('#game-canvas');
const positionLabel = document.querySelector('#position');
const hotbar = document.querySelector('#hotbar');
const toast = document.querySelector('#toast');
const welcome = document.querySelector('#welcome');
const pauseOverlay = document.querySelector('#pause-overlay');
const moveState = { forward: false, back: false, left: false, right: false };
const world = new Map();
let selectedBlock = HOTBAR[0];
let player = { x: 12.5, y: 1, z: 12.5, vy: 0, yaw: 0, pitch: 0 };
let running = false;
let lastFrame = 0;
let toastTimer;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#8ed5ee');
scene.fog = new THREE.Fog('#8ed5ee', 22, 46);
const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 60);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

scene.add(new THREE.HemisphereLight('#e9f9ff', '#58644a', 2.1));
const sunlight = new THREE.DirectionalLight('#fff0cb', 2.3);
sunlight.position.set(-14, 24, 10);
scene.add(sunlight);

const voxelMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });
let terrainMesh;

function terrainHeight(x, z) {
  const wave = Math.sin(x * 0.43) + Math.cos(z * 0.37) + Math.sin((x + z) * 0.23);
  return Math.max(1, Math.min(4, Math.floor(2 + wave * 0.62)));
}

function generateWorld() {
  world.clear();
  for (let x = 0; x < WIDTH; x++) {
    for (let z = 0; z < DEPTH; z++) {
      const height = terrainHeight(x, z);
      for (let y = 0; y < height; y++) {
        const type = y === height - 1 ? 'grass' : y >= height - 3 ? 'dirt' : 'stone';
        world.set(keyOf(x, y, z), type);
      }
    }
  }
  for (let x = 3; x < WIDTH - 3; x += 6) {
    for (let z = 3; z < DEPTH - 3; z += 7) {
      if ((x * 7 + z * 11) % 4 === 0) addTree(x, z);
    }
  }
  player = { x: 12.5, y: terrainHeight(12, 12), z: 12.5, vy: 0, yaw: 0, pitch: 0 };
  rebuildTerrain();
}

function addTree(x, z) {
  const base = terrainHeight(x, z);
  for (let y = base; y < base + 3; y++) world.set(keyOf(x, y, z), 'wood');
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dy = 2; dy <= 4; dy++) {
        if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - 3) < 4) {
          const spot = keyOf(x + dx, base + dy, z + dz);
          if (!world.has(spot)) world.set(spot, 'leaves');
        }
      }
    }
  }
}

function rebuildTerrain() {
  if (terrainMesh) {
    scene.remove(terrainMesh);
    terrainMesh.geometry.dispose();
  }
  const positions = [];
  const colors = [];
  const baseColor = new THREE.Color();
  const faceVertices = [0, 1, 2, 0, 2, 3];
  for (const [key, type] of world) {
    const [x, y, z] = parseKey(key);
    baseColor.set(BLOCKS[type].color);
    for (const face of FACE_DATA) {
      const [nx, ny, nz] = face.normal;
      if (world.has(keyOf(x + nx, y + ny, z + nz))) continue;
      for (const index of faceVertices) {
        const [px, py, pz] = face.points[index];
        positions.push(x + px, y + py, z + pz);
        colors.push(baseColor.r, baseColor.g, baseColor.b);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  terrainMesh = new THREE.Mesh(geometry, voxelMaterial);
  scene.add(terrainMesh);
}

function loadWorld() {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (!saved) return false;
    const data = JSON.parse(saved);
    if (data.version !== 1 || !Array.isArray(data.blocks) || data.blocks.length > 20000) return false;
    const loaded = new Map();
    for (const item of data.blocks) {
      if (!Array.isArray(item) || item.length !== 2 || typeof item[0] !== 'string' || !(item[1] in BLOCKS)) continue;
      const coordinates = parseKey(item[0]);
      if (coordinates.length !== 3 || coordinates.some((n) => !Number.isInteger(n) || Math.abs(n) > 100)) continue;
      loaded.set(item[0], item[1]);
    }
    if (loaded.size === 0) return false;
    world.clear();
    for (const entry of loaded) world.set(...entry);
    const spawnX = 12;
    const spawnZ = 12;
    player = { x: spawnX + 0.5, y: groundHeight(spawnX, spawnZ), z: spawnZ + 0.5, vy: 0, yaw: 0, pitch: 0 };
    rebuildTerrain();
    return true;
  } catch (error) {
    console.warn('Kayıtlı dünya okunamadı:', error);
    return false;
  }
}

function saveWorld(showMessage = true) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, blocks: [...world] }));
    if (showMessage) showToast('Dünya bu cihaza kaydedildi');
  } catch (error) {
    console.error('Dünya kaydedilemedi:', error);
    showToast('Kayıt yapılamadı. Cihazda yer açıp tekrar dene.');
  }
}

function groundHeight(x, z) {
  const blockX = Math.floor(x);
  const blockZ = Math.floor(z);
  for (let y = 30; y >= -10; y--) {
    if (world.has(keyOf(blockX, y, blockZ))) return y + 1;
  }
  return 0;
}

function updateCamera() {
  camera.position.set(player.x, player.y + 1.55, player.z);
  const cosPitch = Math.cos(player.pitch);
  camera.lookAt(
    player.x - Math.sin(player.yaw) * cosPitch,
    player.y + 1.55 + Math.sin(player.pitch),
    player.z - Math.cos(player.yaw) * cosPitch
  );
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

function frame(time) {
  requestAnimationFrame(frame);
  const delta = Math.min((time - lastFrame) / 1000 || 0, 0.05);
  lastFrame = time;
  if (running) updatePlayer(delta);
  updateCamera();
  renderer.render(scene, camera);
}

function updatePlayer(delta) {
  const forward = Number(moveState.forward) - Number(moveState.back);
  const strafe = Number(moveState.right) - Number(moveState.left);
  const magnitude = Math.hypot(forward, strafe) || 1;
  const speed = 4.2 * delta;
  const dx = (Math.sin(player.yaw) * forward + Math.cos(player.yaw) * strafe) / magnitude * speed;
  const dz = (-Math.cos(player.yaw) * forward + Math.sin(player.yaw) * strafe) / magnitude * speed;
  player.x = THREE.MathUtils.clamp(player.x + dx, 1.2, WIDTH - 1.2);
  player.z = THREE.MathUtils.clamp(player.z + dz, 1.2, DEPTH - 1.2);
  const floor = groundHeight(player.x, player.z);
  player.vy -= 18 * delta;
  player.y += player.vy * delta;
  if (player.y <= floor) {
    player.y = floor;
    player.vy = 0;
  }
  positionLabel.textContent = `X ${Math.floor(player.x)} · Y ${Math.floor(player.y)} · Z ${Math.floor(player.z)}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1900);
}

function renderHotbar() {
  hotbar.replaceChildren();
  HOTBAR.forEach((type, index) => {
    const button = document.createElement('button');
    button.className = `hotbar-slot${selectedBlock === type ? ' selected' : ''}`;
    button.type = 'button';
    button.setAttribute('aria-label', `${index + 1}. ${BLOCKS[type].name} seç`);
    button.setAttribute('aria-pressed', String(selectedBlock === type));
    button.innerHTML = `<span class="block-swatch" style="background:${BLOCKS[type].color}"></span><span class="slot-name">${BLOCKS[type].name}</span>`;
    button.addEventListener('click', () => selectBlock(type));
    hotbar.append(button);
  });
}

function selectBlock(type) {
  selectedBlock = type;
  renderHotbar();
}

function traceBlock() {
  const origin = camera.position.clone();
  const direction = new THREE.Vector3();
  camera.getWorldDirection(direction);
  let previous = null;
  for (let distance = 0.12; distance <= 6; distance += 0.045) {
    const point = origin.clone().addScaledVector(direction, distance);
    const voxel = [Math.floor(point.x), Math.floor(point.y), Math.floor(point.z)];
    const key = keyOf(...voxel);
    if (world.has(key)) return { key, previous };
    previous = voxel;
  }
  return null;
}

function breakBlock() {
  const hit = traceBlock();
  if (!hit) {
    showToast('Yakında kırılacak blok yok');
    return;
  }
  world.delete(hit.key);
  rebuildTerrain();
}

function placeBlock() {
  const hit = traceBlock();
  if (!hit?.previous) {
    showToast('Önce bir bloğa yaklaş');
    return;
  }
  const [x, y, z] = hit.previous;
  if (x < 0 || x >= WIDTH || z < 0 || z >= DEPTH || y < 0 || y > 24) {
    showToast('Buraya blok koyamazsın');
    return;
  }
  if (Math.abs(x + 0.5 - player.x) < 0.8 && Math.abs(z + 0.5 - player.z) < 0.8 && y >= player.y && y < player.y + 2) {
    showToast('Blok oyuncunun içine gelemez');
    return;
  }
  const key = keyOf(x, y, z);
  if (world.has(key)) return;
  world.set(key, selectedBlock);
  rebuildTerrain();
}

function startGame() {
  running = true;
  welcome.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  saveWorld(false);
}

function pauseGame() {
  running = false;
  saveWorld(false);
  pauseOverlay.classList.remove('hidden');
}

function jump() {
  if (running && player.vy === 0) player.vy = 7;
}

function setMove(key, pressed) {
  if (key in moveState) moveState[key] = pressed;
}

document.querySelector('#start-button').addEventListener('click', startGame);
document.querySelector('#pause-button').addEventListener('click', pauseGame);
document.querySelector('#resume-button').addEventListener('click', startGame);
document.querySelector('#save-button').addEventListener('click', () => saveWorld(true));
document.querySelector('#break-button').addEventListener('click', breakBlock);
document.querySelector('#place-button').addEventListener('click', placeBlock);
document.querySelector('#jump-button').addEventListener('click', jump);
document.querySelector('#new-world-button').addEventListener('click', () => {
  if (!window.confirm('Mevcut dünyan silinip yeni bir dünya oluşturulsun mu?')) return;
  generateWorld();
  saveWorld(false);
  startGame();
  showToast('Yeni dünyan hazır');
});

document.querySelectorAll('[data-move]').forEach((button) => {
  const key = button.dataset.move;
  const stop = (event) => {
    event.preventDefault();
    setMove(key, false);
  };
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setMove(key, true);
  });
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointercancel', stop);
  button.addEventListener('lostpointercapture', stop);
});

const heldKeys = new Map([
  ['KeyW', 'forward'], ['ArrowUp', 'forward'],
  ['KeyS', 'back'], ['ArrowDown', 'back'],
  ['KeyA', 'left'], ['ArrowLeft', 'left'],
  ['KeyD', 'right'], ['ArrowRight', 'right']
]);

window.addEventListener('keydown', (event) => {
  if (heldKeys.has(event.code)) {
    event.preventDefault();
    setMove(heldKeys.get(event.code), true);
  } else if (event.code === 'Space') {
    event.preventDefault();
    jump();
  } else if (/^Digit[1-6]$/.test(event.code)) {
    selectBlock(HOTBAR[Number(event.code.at(-1)) - 1]);
  } else if (event.code === 'Escape' && running) {
    pauseGame();
  } else if (event.code === 'KeyE' && running) {
    saveWorld(true);
  }
});

window.addEventListener('keyup', (event) => {
  if (heldKeys.has(event.code)) setMove(heldKeys.get(event.code), false);
});
window.addEventListener('blur', () => Object.keys(moveState).forEach((key) => setMove(key, false)));

let pointer = null;
canvas.addEventListener('pointerdown', (event) => {
  if (!running) return;
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, type: event.pointerType };
  canvas.setPointerCapture(event.pointerId);
  if (event.pointerType === 'mouse') {
    if (event.button === 0) breakBlock();
    if (event.button === 2) placeBlock();
  }
});
canvas.addEventListener('pointermove', (event) => {
  if (!pointer || pointer.id !== event.pointerId || !running) return;
  const dx = event.clientX - pointer.x;
  const dy = event.clientY - pointer.y;
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  player.yaw -= dx * 0.006;
  player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.005, -1.15, 1.15);
});
const clearPointer = (event) => {
  if (pointer?.id === event.pointerId) pointer = null;
};
canvas.addEventListener('pointerup', clearPointer);
canvas.addEventListener('pointercancel', clearPointer);
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) pauseGame();
});
window.addEventListener('beforeunload', () => saveWorld(false));

renderHotbar();
if (!loadWorld()) generateWorld();
resize();
requestAnimationFrame(frame);
