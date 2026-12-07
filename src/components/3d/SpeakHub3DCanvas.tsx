import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface SpeakHub3DCanvasProps {
  activeCourseIndex?: number;
  className?: string;
}

/**
 * Subtle ambient WebGL backdrop (floating knowledge rings & colorful particles)
 * that adds smooth depth and mouse-reactive motion behind the hero photography.
 */
export const SpeakHub3DCanvas: React.FC<SpeakHub3DCanvasProps> = ({
  activeCourseIndex = 0,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(activeCourseIndex);

  useEffect(() => {
    activeIndexRef.current = activeCourseIndex;
  }, [activeCourseIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationFrameId = 0;

    try {
      const width = container.clientWidth || 1200;
      const height = container.clientHeight || 620;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0, 10);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0xffffff, 1.1);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
      dirLight.position.set(5, 6, 8);
      scene.add(dirLight);

      const rootGroup = new THREE.Group();
      rootGroup.position.set(2.4, 0, -1.5);
      scene.add(rootGroup);

      // Soft orbital rings in brand colors
      const ringSpecs = [
        { radius: 3.1, color: 0xe11d48, opacity: 0.2 },
        { radius: 3.9, color: 0x2e86de, opacity: 0.18 },
        { radius: 4.7, color: 0x57b847, opacity: 0.18 },
        { radius: 5.4, color: 0xf5b82e, opacity: 0.22 },
      ];

      const rings: THREE.Mesh[] = [];
      ringSpecs.forEach((spec, idx) => {
        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(spec.radius, 0.03, 16, 90),
          new THREE.MeshStandardMaterial({
            color: spec.color,
            roughness: 0.35,
            metalness: 0.25,
            transparent: true,
            opacity: spec.opacity,
          })
        );
        torus.rotation.x = Math.PI / 2.6 + idx * 0.28;
        torus.rotation.y = idx * 0.45;
        rootGroup.add(torus);
        rings.push(torus);
      });

      // Gentle floating spheres
      const sphereColors = [0xe11d48, 0x2e86de, 0x57b847, 0xf5b82e, 0x4f46e5];
      const spheres: { mesh: THREE.Mesh; basePos: [number, number, number] }[] = [];
      const spherePositions: [number, number, number][] = [
        [-4.2, 2.2, -1],
        [2.6, 2.5, -0.8],
        [-3.4, -2.3, -1.2],
        [3.1, -2.0, -0.6],
        [0.4, 3.0, -1.5],
      ];

      spherePositions.forEach((pos, i) => {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.22 + (i % 2) * 0.08, 24, 24),
          new THREE.MeshStandardMaterial({
            color: sphereColors[i],
            roughness: 0.25,
            metalness: 0.15,
            transparent: true,
            opacity: 0.55,
          })
        );
        mesh.position.set(...pos);
        rootGroup.add(mesh);
        spheres.push({ mesh, basePos: pos });
      });

      // Ambient colorful sparkle particles
      const particleCount = 90;
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);
      const palette = [
        new THREE.Color(0xe11d48),
        new THREE.Color(0x2e86de),
        new THREE.Color(0x57b847),
        new THREE.Color(0xf5b82e),
      ];

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
        const c = palette[i % palette.length];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const particles = new THREE.Points(
        particleGeo,
        new THREE.PointsMaterial({
          size: 0.08,
          vertexColors: true,
          transparent: true,
          opacity: 0.65,
        })
      );
      scene.add(particles);

      let mouseX = 0;
      let mouseY = 0;
      const onMouseMove = (e: MouseEvent) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 0.45;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 0.3;
      };
      window.addEventListener('mousemove', onMouseMove);

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 1200;
        const h = container.clientHeight || 620;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      const clock = new THREE.Clock();
      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const courseShift = (activeIndexRef.current % 5) * 0.15;

        rootGroup.rotation.y += (mouseX + Math.sin(t * 0.25) * 0.15 + courseShift - rootGroup.rotation.y) * 0.04;
        rootGroup.rotation.x += (mouseY + Math.cos(t * 0.22) * 0.08 - rootGroup.rotation.x) * 0.04;

        rings.forEach((ring, idx) => {
          ring.rotation.z = t * (0.12 + idx * 0.04) * (idx % 2 === 0 ? 1 : -1);
        });

        spheres.forEach((s, idx) => {
          s.mesh.position.y = s.basePos[1] + Math.sin(t * 1.1 + idx * 1.2) * 0.25;
        });

        particles.rotation.y = t * 0.03;
        renderer?.render(scene, camera);
      };

      animate();

      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', handleResize);
        renderer?.dispose();
      };
    } catch {
      // Silently skip WebGL ambient background if unavailable
    }
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
    />
  );
};
