import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { DecorationStyle, RoomId } from '../types';

interface HouseSceneProps {
  style: DecorationStyle;
  room: RoomId;
}

const cameraViews: Record<RoomId, { position: [number, number, number]; target: [number, number, number] }> = {
  living: { position: [4.8, 3.8, 5.8], target: [0.2, 1.1, 0.2] },
  master: { position: [-4.8, 3.2, -3.8], target: [-2.5, 1.1, -1.6] },
  kitchen: { position: [5.4, 3.1, -3.8], target: [2.5, 1.0, -2.2] },
  bath: { position: [-3.9, 2.7, 3.9], target: [-2.7, 1.0, 2.1] },
};

function addBox(
  scene: THREE.Scene,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
  name?: string,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (name) {
    mesh.name = name;
  }
  scene.add(mesh);
  return mesh;
}

function addWall(scene: THREE.Scene, size: [number, number, number], position: [number, number, number], material: THREE.Material) {
  addBox(scene, size, position, material);
}

export function HouseScene({ style, room }: HouseSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eef3f0');

    const camera = new THREE.PerspectiveCamera(50, host.clientWidth / host.clientHeight, 0.1, 100);
    const view = cameraViews[room];
    camera.position.set(...view.position);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.minDistance = 3.2;
    controls.maxDistance = 12;
    controls.target.set(...view.target);
    controls.update();

    const wallMaterial = new THREE.MeshStandardMaterial({ color: style.palette.wall, roughness: 0.7 });
    const floorMaterial = new THREE.MeshStandardMaterial({ color: style.palette.floor, roughness: 0.55 });
    const trimMaterial = new THREE.MeshStandardMaterial({ color: style.palette.trim, roughness: 0.45 });
    const sofaMaterial = new THREE.MeshStandardMaterial({ color: style.palette.sofa, roughness: 0.62 });
    const furnitureMaterial = new THREE.MeshStandardMaterial({ color: style.palette.furniture, roughness: 0.5 });
    const accentMaterial = new THREE.MeshStandardMaterial({ color: style.palette.accent, roughness: 0.42 });
    const metalMaterial = new THREE.MeshStandardMaterial({ color: style.palette.metal, metalness: 0.45, roughness: 0.26 });
    const sanitaryMaterial = new THREE.MeshStandardMaterial({ color: '#fdfdf9', roughness: 0.3 });
    const glassMaterial = new THREE.MeshStandardMaterial({
      color: '#cce8ef',
      transparent: true,
      opacity: 0.45,
      roughness: 0.15,
    });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    addWall(scene, [10, 2.8, 0.16], [0, 1.4, -4], wallMaterial);
    addWall(scene, [10, 2.8, 0.16], [0, 1.4, 4], wallMaterial);
    addWall(scene, [0.16, 2.8, 8], [-5, 1.4, 0], wallMaterial);
    addWall(scene, [0.16, 2.8, 8], [5, 1.4, 0], wallMaterial);
    addWall(scene, [0.14, 2.65, 4.6], [-1.2, 1.35, -1.7], wallMaterial);
    addWall(scene, [4.2, 2.65, 0.14], [2.9, 1.35, 0.8], wallMaterial);
    addWall(scene, [3.4, 2.65, 0.14], [-3.3, 1.35, 1.3], wallMaterial);

    addBox(scene, [2.5, 0.42, 0.8], [0.6, 0.45, 1.8], sofaMaterial, 'living-sofa');
    addBox(scene, [0.9, 0.32, 0.76], [-1.1, 0.4, 1.6], sofaMaterial);
    addBox(scene, [1.2, 0.24, 0.7], [0.1, 0.34, 0.55], furnitureMaterial);
    addBox(scene, [0.12, 1.2, 2.2], [4.88, 1.2, 1.8], glassMaterial);
    addBox(scene, [2.0, 0.18, 0.45], [3.5, 0.8, 2.8], trimMaterial);
    addBox(scene, [0.4, 0.78, 0.4], [3.0, 0.48, 2.25], accentMaterial);
    addBox(scene, [0.4, 0.78, 0.4], [4.0, 0.48, 2.25], accentMaterial);

    addBox(scene, [2.0, 0.42, 1.45], [-3.0, 0.45, -2.5], furnitureMaterial, 'master-bed');
    addBox(scene, [2.15, 0.26, 0.2], [-3.0, 0.82, -3.28], accentMaterial);
    addBox(scene, [0.55, 0.7, 0.45], [-4.25, 0.5, -2.2], trimMaterial);
    addBox(scene, [0.55, 0.7, 0.45], [-1.75, 0.5, -2.2], trimMaterial);
    addBox(scene, [1.2, 2.0, 0.36], [-4.25, 1.05, -0.85], sofaMaterial);

    addBox(scene, [2.7, 0.82, 0.55], [3.3, 0.5, -3.1], furnitureMaterial, 'kitchen-counter');
    addBox(scene, [0.55, 0.82, 2.05], [4.45, 0.5, -2.0], furnitureMaterial);
    addBox(scene, [0.65, 0.12, 0.48], [2.45, 1.0, -3.1], metalMaterial);
    addBox(scene, [0.6, 0.7, 0.56], [3.3, 0.48, -1.1], accentMaterial);

    addBox(scene, [1.25, 0.52, 0.7], [-3.65, 0.38, 2.62], furnitureMaterial, 'bath-tub');
    addBox(scene, [0.5, 0.42, 0.5], [-2.2, 0.42, 2.74], sanitaryMaterial);
    addBox(scene, [0.65, 0.16, 0.5], [-2.15, 1.05, 3.35], metalMaterial);
    addBox(scene, [0.08, 1.2, 1.4], [-1.45, 1.15, 2.65], glassMaterial);

    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(2.0, 1.25),
      new THREE.MeshStandardMaterial({ color: style.palette.accent, roughness: 0.8 }),
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.1, 0.012, 0.66);
    rug.receiveShadow = true;
    scene.add(rug);

    const ceilingLight = new THREE.PointLight('#fff7df', 32, 12);
    ceilingLight.position.set(0, 3.0, 0);
    scene.add(ceilingLight);

    const ambient = new THREE.AmbientLight('#ffffff', 1.4);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight('#ffffff', 2.4);
    sun.position.set(5, 8, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    scene.add(sun);

    const grid = new THREE.GridHelper(10, 10, '#d4ddd8', '#d4ddd8');
    grid.position.y = 0.02;
    scene.add(grid);

    let frameId = 0;
    const animate = () => {
      controls.update();
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    };
    animate();

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      host.removeChild(renderer.domElement);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) {
            material.forEach((item) => item.dispose());
          } else {
            material.dispose();
          }
        }
      });
    };
  }, [room, style]);

  return <div className="scene-host" ref={hostRef} aria-label="3D 房屋空间" />;
}
