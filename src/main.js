import * as THREE from 'three';
import './style.css';

const root = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x88c8ec);
scene.fog = new THREE.Fog(0x88c8ec, 24, 58);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe5f5ff, 0x657249, 2.2));
const sun = new THREE.DirectionalLight(0xfff0cf, 2.3);
sun.position.set(-12, 24, 10);
scene.add(sun);

const BLOCKS = [
  { id: 'grass', name: 'Çimen', emoji: '🌿', color: 0x6bbd50 },
  { id: 'dirt', name: 'Toprak', emoji: '🟫', color: 0x95623b },
  { id: 'stone', name: 'Taş', emoji: '🪨', color: 0x858d91 },
  { id: 'wood', name: 'Odun', emoji: '🪵', color: 0x9b683c },
  { id: 'sand', name: 'Kum', emoji: '🟨', color: 0xd8c17b },
  { id: 'leaves', name: 'Yaprak', emoji: '🍃', color: 0x438e43 },
];
const materials = new Map(BLOCKS.map(block => [
  block.id,
  new THREE.MeshLambertMaterial({ color: block.color }),
]));
const cube = new THREE.BoxGeometry(1, 1, 1);
const blocks = new Map();
const raycaster = new THREE.Raycaster();
const movement = { forward: false, back: false, left: false, right: false };
const player = { x: 0, y: 3, z: 0, verticalSpeed: 0, yaw: Math.PI * 0.25, pitch: -0.18, grounded: false };
const worldSize = 20;
const storageKey = 'kiraf-world-v1';
let selectedBlock = 'grass';
let gameStarted = false;
let lastFrame = 0;
let toastTimer;

const keyAt = (x, y, z) => `${x},${y},${z}`;
const heightAt = (x, z) => Math.max(1, Math.min(4, Math.floor(
  2.2 + Math.sin(x * 0.45) * 0.75 + Math.cos(z * 0.38) * 0.6 + Math.sin((x + z) * 0.25) * 0.7,
)));

function addBlock(x, y, z, type) {
  const key = keyAt(x, y, z);
  if (blocks.has(key)) return false;
  const block = BLOCKS.find(item => item.id === type) || BLOCKS[0];
  const mesh = new THREE.Mesh(cube, materials.get(block.id));
  mesh.position.set(x, y, z);
  mesh.userData = { x, y, z, type: block.id };
  scene.add(mesh);
  blocks.set(key, mesh);
  return true;
}

function saveWorld(showMessage = false) {
  const save = {
    blocks: [...blocks.values()].map(({ userData }) => userData),
    player: { x: player.x, y: player.y, z: player.z, yaw: player.yaw, pitch: player.pitch },
  };
  try {
    localStorage.setItem(storageKey, JSON.stringify(save));
    if (showMessage) toast('Dünyan bu cihaza kaydedildi');
  } catch (error) {
    console.error('Dünya kaydedilemedi:', error);
    toast('Kayıt yapılamadı; cihazda yer açıp tekrar dene');
  }
}

function readSave() {
  try {
    const save = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (!save || !Array.isArray(save.blocks)) return null;
    return save;
  } catch (error) {
    console.warn('Kayıt okunamadı:', error);
    return null;
  }
}

function makeTrees() {
  const trees = [[-5, -4], [-7, 5], [6, 6], [7, -5], [3, -7]];
  for (const [x, z] of trees) {
    const top = heightAt(x, z);
    for (let y = top + 1; y <= top + 3; y++) addBlock(x, y, z, 'wood');
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = 2; dy <= 4; dy++) {
          if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy - 3) < 4) {
            addBlock(x + dx, top + dy, z + dz, 'leaves');
          }
        }
      }
    }
  }
}

function generateWorld() {
  const save = readSave();
  if (save) {
    for (const block of save.blocks) addBlock(block.x, block.y, block.z, block.type);
    if (save.player) Object.assign(player, save.player);
  } else {
    for (let x = -worldSize / 2; x < worldSize / 2; x++) {
      for (let z = -worldSize / 2; z < worldSize / 2; z++) {
        const top = heightAt(x, z);
        for (let y = 0; y <= top; y++) {
          addBlock(x, y, z, y === top ? (top === 1 ? 'sand' : 'grass') : y === top - 1 ? 'dirt' : 'stone');
        }
      }
    }
    makeTrees();
    player.y = heightAt(0, 0) + 1.7;
  }
  updateCamera();
}

function updateCamera() {
  camera.position.set(player.x, player.y, player.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;
}

function showToast() {
  const el = document.querySelector('#toast');
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1500);
}

function toast(message) {
  document.querySelector('#toast').textContent = message;
  showToast();
}

function selectBlock(id) {
  selectedBlock = id;
  document.querySelectorAll('.slot').forEach((slot, index) => {
    slot.classList.toggle('selected', BLOCKS[index].id === id);
  });
  const block = BLOCKS.find(item => item.id === id);
  toast(`${block.emoji} ${block.name} seçildi`);
}

function makeHotbar() {
  const bar = document.querySelector('#hotbar');
  BLOCKS.forEach((block, index) => {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = `slot${block.id === selectedBlock ? ' selected' : ''}`;
    slot.setAttribute('aria-label', `${index + 1}: ${block.name}`);
    slot.innerHTML = `<span>${block.emoji}</span><small>${index + 1}</small>`;
    slot.addEventListener('click', () => selectBlock(block.id));
    bar.append(slot);
  });
}

function aimedBlock() {
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hit = raycaster.intersectObjects([...blocks.values()], false)[0];
  return hit && hit.distance <= 5 ? hit : null;
}

function mineBlock() {
  const hit = aimedBlock();
  if (!hit) return toast('Bir bloğa biraz daha yaklaş');
  const { x, y, z } = hit.object.userData;
  if (y === 0) return toast('En alt taş kırılamaz');
  if (Math.abs(player.x - x) < 0.8 && Math.abs(player.z - z) < 0.8 &&
      Math.abs(player.y - y) < 1.7) return toast('Kendi bulunduğun bloğu kıramazsın');
  scene.remove(hit.object);
  blocks.delete(keyAt(x, y, z));
  saveWorld();
  toast('Blok kırıldı');
}

function placeBlock() {
  const hit = aimedBlock();
  if (!hit || !hit.face) return toast('Önce bir bloğu hedefle');
  const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
  const { x, y, z } = hit.object.userData;
  const target = { x: x + Math.round(normal.x), y: y + Math.round(normal.y), z: z + Math.round(normal.z) };
  if (Math.abs(target.x - player.x) < 0.8 && Math.abs(target.z - player.z) < 0.8 &&
      Math.abs(target.y - player.y) < 1.7) return toast('Bloğu kendi içine koyamazsın');
  if (addBlock(target.x, target.y, target.z, selectedBlock)) {
    saveWorld();
    toast('Blok yerleştirildi');
  }
}

function floorHeight(x, z) {
  const column = Math.floor(x + 0.5);
  const row = Math.floor(z + 0.5);
  let highest = -1;
  for (let y = 0; y <= 8; y++) {
    if (blocks.has(keyAt(column, y, row))) highest = y;
  }
  return highest + 1.65;
}

function jump() {
  if (!gameStarted || !player.grounded) return;
  player.verticalSpeed = 7.4;
  player.grounded = false;
}

function setKey(code, down) {
  if (code === 'KeyW' || code === 'ArrowUp') movement.forward = down;
  if (code === 'KeyS' || code === 'ArrowDown') movement.back = down;
  if (code === 'KeyA' || code === 'ArrowLeft') movement.left = down;
  if (code === 'KeyD' || code === 'ArrowRight') movement.right = down;
}

function updatePlayer(delta) {
  if (!gameStarted) return;
  const speed = 5 * delta;
  const forward = Number(movement.forward) - Number(movement.back);
  const side = Number(movement.right) - Number(movement.left);
  const length = Math.hypot(forward, side) || 1;
  const dx = (Math.sin(player.yaw) * forward + Math.cos(player.yaw) * side) / length * speed;
  const dz = (Math.cos(player.yaw) * forward - Math.sin(player.yaw) * side) / length * speed;
  const nextX = THREE.MathUtils.clamp(player.x + dx, -worldSize / 2 + 0.4, worldSize / 2 - 0.4);
  const nextZ = THREE.MathUtils.clamp(player.z + dz, -worldSize / 2 + 0.4, worldSize / 2 - 0.4);
  const feet = player.y - 1.55;
  const blocked = (x, z) => {
    const bx = Math.floor(x + 0.5);
    const bz = Math.floor(z + 0.5);
    const by = Math.floor(feet + 0.1);
    return blocks.has(keyAt(bx, by, bz)) || blocks.has(keyAt(bx, by + 1, bz));
  };
  if (!blocked(nextX, player.z)) player.x = nextX;
  if (!blocked(player.x, nextZ)) player.z = nextZ;
  player.verticalSpeed -= 17 * delta;
  player.y += player.verticalSpeed * delta;
  const floor = floorHeight(player.x, player.z);
  if (player.y < floor) {
    player.y = floor;
    player.verticalSpeed = 0;
    player.grounded = true;
  } else {
    player.grounded = false;
  }
  updateCamera();
  document.querySelector('#coords').textContent =
    `X: ${Math.floor(player.x)} · Y: ${Math.floor(player.y)} · Z: ${Math.floor(player.z)}`;
}

function startGame() {
  gameStarted = true;
  document.querySelector('#menu').classList.add('hidden');
  document.querySelector('#pause-menu').classList.add('hidden');
  if (matchMedia('(pointer: fine)').matches) renderer.domElement.requestPointerLock?.();
}

function pauseGame() {
  gameStarted = false;
  movement.forward = movement.back = movement.left = movement.right = false;
  document.exitPointerLock?.();
  document.querySelector('#pause-menu').classList.remove('hidden');
}

function resetWorld() {
  if (!confirm('Bu dünyayı silip yenisini oluşturmak istiyor musun?')) return;
  localStorage.removeItem(storageKey);
  for (const mesh of blocks.values()) scene.remove(mesh);
  blocks.clear();
  player.x = 0;
  player.z = 0;
  player.yaw = Math.PI * 0.25;
  player.pitch = -0.18;
  generateWorld();
  toast('Yeni dünya hazır');
}

document.addEventListener('keydown', event => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  setKey(event.code, true);
  if (event.code === 'Space') jump();
  if (/^Digit[1-6]$/.test(event.code)) selectBlock(BLOCKS[Number(event.code.at(-1)) - 1].id);
  if (event.code === 'Escape' && gameStarted) pauseGame();
});
document.addEventListener('keyup', event => setKey(event.code, false));

document.querySelectorAll('.dpad button').forEach(button => {
  const code = button.dataset.key;
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setKey(code, true);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, () => setKey(code, false));
  }
});

let touchLook = null;
renderer.domElement.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse') {
    if (!document.pointerLockElement) renderer.domElement.requestPointerLock?.();
    else if (event.button === 0) mineBlock();
    else if (event.button === 2) placeBlock();
    return;
  }
  touchLook = { x: event.clientX, y: event.clientY, id: event.pointerId };
  renderer.domElement.setPointerCapture(event.pointerId);
});
renderer.domElement.addEventListener('pointermove', event => {
  if (!gameStarted) return;
  if (document.pointerLockElement === renderer.domElement) {
    player.yaw -= event.movementX * 0.0025;
    player.pitch = THREE.MathUtils.clamp(player.pitch - event.movementY * 0.0025, -1.35, 1.35);
  } else if (touchLook?.id === event.pointerId) {
    player.yaw -= (event.clientX - touchLook.x) * 0.006;
    player.pitch = THREE.MathUtils.clamp(player.pitch - (event.clientY - touchLook.y) * 0.006, -1.35, 1.35);
    touchLook.x = event.clientX;
    touchLook.y = event.clientY;
  }
  updateCamera();
});
renderer.domElement.addEventListener('pointerup', event => {
  if (event.pointerType !== 'mouse' && touchLook?.id === event.pointerId) touchLook = null;
});
renderer.domElement.addEventListener('contextmenu', event => event.preventDefault());
renderer.domElement.addEventListener('wheel', event => {
  const current = BLOCKS.findIndex(block => block.id === selectedBlock);
  const next = (current + (event.deltaY > 0 ? 1 : BLOCKS.length - 1)) % BLOCKS.length;
  selectBlock(BLOCKS[next].id);
}, { passive: true });
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement !== renderer.domElement && gameStarted &&
      matchMedia('(pointer: fine)').matches) pauseGame();
});

document.querySelector('#mine-button').addEventListener('pointerdown', event => { event.preventDefault(); mineBlock(); });
document.querySelector('#place-button').addEventListener('pointerdown', event => { event.preventDefault(); placeBlock(); });
document.querySelector('#jump-button').addEventListener('pointerdown', event => { event.preventDefault(); jump(); });
document.querySelector('#play-button').addEventListener('click', startGame);
document.querySelector('#resume-button').addEventListener('click', startGame);
document.querySelector('#pause-button').addEventListener('click', () => gameStarted ? pauseGame() : startGame());
document.querySelector('#save-button').addEventListener('click', () => saveWorld(true));
document.querySelector('#save-menu-button').addEventListener('click', () => saveWorld(true));
document.querySelector('#home-button').addEventListener('click', () => {
  gameStarted = false;
  document.querySelector('#pause-menu').classList.add('hidden');
  document.querySelector('#menu').classList.remove('hidden');
});
document.querySelector('#new-world-button').addEventListener('click', resetWorld);
window.addEventListener('beforeunload', () => saveWorld());
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
});

function animate(now) {
  requestAnimationFrame(animate);
  const delta = Math.min((now - lastFrame) / 1000 || 0, 0.05);
  lastFrame = now;
  updatePlayer(delta);
  renderer.render(scene, camera);
}

makeHotbar();
generateWorld();
requestAnimationFrame(animate);
