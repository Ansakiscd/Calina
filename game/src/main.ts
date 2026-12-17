import "./style.css";
import * as THREE from "three";
import { createRoom, ROOM } from "./room";
import { FirstPersonControls } from "./controls";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("#app not found");
}

app.innerHTML = `
  <div id="blocker">
    <div class="panel">
      <h1>Calina</h1>
      <p>Прямоугольное помещение с потолочными лампами</p>
      <p style="margin-top:12px">Нажмите, чтобы войти · WASD · мышь · Esc выход</p>
    </div>
  </div>
  <div id="crosshair"></div>
  <div id="hud">
    <strong>Комната</strong>
    ${ROOM.width} × ${ROOM.depth} × ${ROOM.height} м · 6 потолочных панелей
  </div>
`;

const blocker = document.querySelector<HTMLDivElement>("#blocker")!;

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101012);
scene.fog = new THREE.Fog(0x101012, 14, 28);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.05,
  100,
);

const room = createRoom();
scene.add(room.group);

const controls = new FirstPersonControls(camera, renderer.domElement);
scene.add(controls.object);

blocker.addEventListener("click", () => controls.requestLock());
document.addEventListener("pointerlockchange", () => {
  blocker.classList.toggle("hidden", controls.isLocked);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  controls.update(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

frame();
