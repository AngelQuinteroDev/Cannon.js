import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import GUI from 'lil-gui';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';


      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
      const renderer = new THREE.WebGLRenderer();
      renderer.setSize(window.innerWidth, window.innerHeight);
      document.body.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);

      // Luz
      const light = new THREE.DirectionalLight(0xffffff, 1);
      light.position.set(5, 10, 5);
      scene.add(light);

      // 🚀 Mundo de físicas
      const world = new CANNON.World({
        gravity: new CANNON.Vec3(0, -9.82, 0)
      });

      const defaultMaterial = new CANNON.Material("default");
      const contact = new CANNON.ContactMaterial(defaultMaterial, defaultMaterial, {
        friction: 0.3,
        restitution: 0.6
      });
      world.addContactMaterial(contact);

      // 🚀 Suelo
      const groundShape = new CANNON.Plane();
      const groundBody = new CANNON.Body({ mass: 0, material: defaultMaterial });
      groundBody.addShape(groundShape);
      groundBody.quaternion.setFromEuler(-Math.PI/2, 0, 0);
      world.addBody(groundBody);

      const groundMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 20),
        new THREE.MeshStandardMaterial({ color: 0x808080 })
      );
      groundMesh.rotation.x = -Math.PI/2;
      scene.add(groundMesh);

      // 🚀 Lista de objetos
      const objects = [];

      // ---- Objeto 1: Caja ----
      const boxShape = new CANNON.Box(new CANNON.Vec3(1,1,1));
      const boxBody = new CANNON.Body({ mass: 1, material: defaultMaterial });
      boxBody.addShape(boxShape);
      boxBody.position.set(-4, 5, 0);
      world.addBody(boxBody);

      const boxMesh = new THREE.Mesh(
        new THREE.BoxGeometry(2,2,2),
        new THREE.MeshStandardMaterial({ color: 0xff0000 })
      );
      scene.add(boxMesh);

      objects.push({ body: boxBody, mesh: boxMesh, shapeType: "box" });

      // ---- Objeto 2: Esfera ----
      const sphereShape = new CANNON.Sphere(1);
      const sphereBody = new CANNON.Body({ mass: 1, material: defaultMaterial });
      sphereBody.addShape(sphereShape);
      sphereBody.position.set(0, 5, 0);
      world.addBody(sphereBody);

      const sphereMesh = new THREE.Mesh(
        new THREE.SphereGeometry(1,32,32),
        new THREE.MeshStandardMaterial({ color: 0x00ff00 })
      );
      scene.add(sphereMesh);

      objects.push({ body: sphereBody, mesh: sphereMesh, shapeType: "sphere" });

      // ---- Objeto 3: Cilindro ----
      const cylinderShape = new CANNON.Cylinder(1,1,2,16);
      const cylinderBody = new CANNON.Body({ mass: 1, material: defaultMaterial });
      cylinderBody.addShape(cylinderShape);
      cylinderBody.position.set(4, 5, 0);
      world.addBody(cylinderBody);

      const cylinderMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1,1,2,16),
        new THREE.MeshStandardMaterial({ color: 0x0000ff })
      );
      scene.add(cylinderMesh);

      objects.push({ body: cylinderBody, mesh: cylinderMesh, shapeType: "cylinder" });


      // 🚀 GUI para gravedad
      const gui = new GUI();
      const gravity = { x:0, y:-9.82, z:0 };
      gui.add(gravity, "x", -20, 20, 0.1).onChange(() => world.gravity.set(gravity.x, gravity.y, gravity.z));
      gui.add(gravity, "y", -20, 20, 0.1).onChange(() => world.gravity.set(gravity.x, gravity.y, gravity.z));
      gui.add(gravity, "z", -20, 20, 0.1).onChange(() => world.gravity.set(gravity.x, gravity.y, gravity.z));

      // 🚀 Cámara
      camera.position.set(0, 5, 15);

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





      /*

    applyForce(force, worldPoint)

    applyImpulse(impulse, worldPoint)

    applyLocalForce(force, localPoint)
    
    applyLocalImpulse(impulse, localPoint)
    
    applyTorque(torque)
    
    velocity.set(...)
    
    angularVelocity.set(...)
    
    force.set(...)
    
    torque.set(...)

      */