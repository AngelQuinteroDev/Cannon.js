import * as THREE from "three";
import * as CANNON from "cannon-es";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// 🚀 Escena y cámara
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
camera.position.set(0, 5, 10);
controls.update();

// 🚀 Luz
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(10, 10, 5);
scene.add(light);

// 🚀 Mundo Cannon
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });

// Materiales
const defaultMaterial = new CANNON.Material("default");
world.defaultContactMaterial = new CANNON.ContactMaterial(defaultMaterial, defaultMaterial, {
  friction: 0.4,
  restitution: 0.3
});

// 🚀 Suelo
const groundShape = new CANNON.Plane();
const groundBody = new CANNON.Body({ mass: 0, material: defaultMaterial });
groundBody.addShape(groundShape);
groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
world.addBody(groundBody);

const groundMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x808080 })
);
groundMesh.rotation.x = -Math.PI / 2;
scene.add(groundMesh);

// 🚀 Caja con físicas
const boxShape = new CANNON.Box(new CANNON.Vec3(1, 1, 1));
const boxBody = new CANNON.Body({ mass: 1, material: defaultMaterial });
boxBody.addShape(boxShape);
boxBody.position.set(0, 5, 0);
world.addBody(boxBody);

const boxMesh = new THREE.Mesh(
  new THREE.BoxGeometry(2, 2, 2),
  new THREE.MeshStandardMaterial({ color: 0xff0000 })
);
scene.add(boxMesh);

// Lista de objetos clickeables
const objects = [{ body: boxBody, mesh: boxMesh }];

// 🚀 Raycaster para interacción
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener("click", (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(objects.map(o => o.mesh));

  if (intersects.length > 0) {
    const obj = objects.find(o => o.mesh === intersects[0].object);

    // 💥 Impulso hacia arriba
    obj.body.applyImpulse(
      new CANNON.Vec3(0, 10, 0),  // vector de impulso
      obj.body.position           // punto de aplicación (centro de masa)
    );

    // Cambia color como feedback
    obj.mesh.material.color.set(0xffff00);
    setTimeout(() => obj.mesh.material.color.set(0xff0000), 300);
  }
});

// 🚀 Animación
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);

  const dt = clock.getDelta();
  world.step(1/60, dt);

  objects.forEach(o => {
    o.mesh.position.copy(o.body.position);
    o.mesh.quaternion.copy(o.body.quaternion);
  });

  renderer.render(scene, camera);
}
animate();
