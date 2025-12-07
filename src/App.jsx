import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function App() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / height;

    const frustumHeight = 20;
    const frustumWidth = frustumHeight * aspect;

    const camera = new THREE.OrthographicCamera(
      -frustumWidth / 2,
      frustumWidth / 2,
      frustumHeight / 2,
      -frustumHeight / 2,
      0.1,
      100
    );
    camera.position.set(0, 0, 20);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const dir = new THREE.DirectionalLight(0xffffff, 0.5);
    dir.position.set(10, 10, 15);
    scene.add(dir);

    const group = new THREE.Group();
    scene.add(group);

    const SEGMENTS = 800;
    const R = 7.0;
    const SIZE = 0.45;

    const cubeGeometry = new THREE.BoxGeometry(SIZE, SIZE, SIZE);
    const cubes = [];

    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;

      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(0.65 + t * 0.25, 0.85, 0.6),
        metalness: 0.85,
        roughness: 0.25,
      });

      const cube = new THREE.Mesh(cubeGeometry, material);
      cube.userData.t0 = t;
      group.add(cube);
      cubes.push(cube);
    }

    let time = 0;
    let frameId;

    const updatePositions = () => {
      const flowSpeed = 0.08;

      for (let i = 0; i < cubes.length; i++) {
        const cube = cubes[i];
        const t = (cube.userData.t0 + time * flowSpeed) % 1;
        const theta = t * Math.PI * 2;
        const x = R * Math.cos(theta);
        const y = R * Math.sin(theta);
        const z = 0;

        cube.position.set(x, y, z);

        const twistAngle = theta * 0.5 + time * 2.0;
        cube.rotation.set(
          Math.sin(twistAngle) * 0.8,
          Math.cos(twistAngle) * 0.8,
          theta + Math.PI / 2
        );

        const hue = (0.65 + t * 0.35 + time * 0.1) % 1;
        cube.material.color.setHSL(hue, 0.9, 0.6);
      }
    };

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      time += 0.02;
      updatePositions();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const a = w / h;

      const newFrustumHeight = 20;
      const newFrustumWidth = newFrustumHeight * a;

      camera.left = -newFrustumWidth / 2;
      camera.right = newFrustumWidth / 2;
      camera.top = newFrustumHeight / 2;
      camera.bottom = -newFrustumHeight / 2;
      camera.updateProjectionMatrix();

      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (frameId) cancelAnimationFrame(frameId);
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
      cubeGeometry.dispose();
      cubes.forEach((cube) => cube.material.dispose());
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{ width: "100vw", height: "100vh", overflow: "hidden" }}
    />
  );
}
