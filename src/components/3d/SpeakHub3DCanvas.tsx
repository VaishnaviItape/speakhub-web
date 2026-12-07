import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface SpeakHub3DCanvasProps {
  activeCourseIndex?: number;
  className?: string;
}

const createLetterTexture = (letter: string, bgColor: string, textColor = '#FFFFFF') => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, bgColor);
    grad.addColorStop(1, '#0F172A');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle inner border
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 228, 228);

    // Letter
    ctx.fillStyle = textColor;
    ctx.font = 'bold 132px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 128, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const createBookPageTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#E11D48';
    ctx.font = 'bold 34px Inter, system-ui, sans-serif';
    ctx.fillText('SPEAK HUB ACADEMY', 48, 76);

    ctx.fillStyle = '#1E1B4B';
    ctx.font = 'bold 28px Inter, system-ui, sans-serif';
    ctx.fillText('Day 32 • I - मी', 48, 132);

    ctx.fillStyle = '#475569';
    ctx.font = '22px Inter, system-ui, sans-serif';
    ctx.fillText('1. I am a boy.  (मी मुलगा आहे)', 48, 198);
    ctx.fillText('2. I am a girl. (मी मुलगी आहे)', 48, 246);
    ctx.fillText('3. I am confident!', 48, 294);

    // Accent bar
    ctx.fillStyle = '#48A942';
    ctx.fillRect(48, 344, 180, 12);
    ctx.fillStyle = '#2E86DE';
    ctx.fillRect(244, 344, 140, 12);
    ctx.fillStyle = '#F5B82E';
    ctx.fillRect(48, 376, 260, 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export const SpeakHub3DCanvas: React.FC<SpeakHub3DCanvasProps> = ({
  activeCourseIndex = 0,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(activeCourseIndex);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    activeIndexRef.current = activeCourseIndex;
  }, [activeCourseIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationFrameId = 0;

    try {
      const width = container.clientWidth || 640;
      const height = container.clientHeight || 520;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
      camera.position.set(0, 0.6, 9.2);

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

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
      keyLight.position.set(6, 8, 7);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(0xe11d48, 2.2, 20);
      rimLight.position.set(-5, 3, 4);
      scene.add(rimLight);

      const fillLight = new THREE.PointLight(0x2e86de, 1.8, 20);
      fillLight.position.set(5, -2, 5);
      scene.add(fillLight);

      // Master interactive root group
      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // 1. Center 3D Open Knowledge Book + Core Sphere
      const bookGroup = new THREE.Group();
      const pageTexture = createBookPageTexture();

      const coverMat = new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        roughness: 0.28,
        metalness: 0.15,
      });
      const pageMat = new THREE.MeshStandardMaterial({
        map: pageTexture,
        roughness: 0.45,
        metalness: 0.05,
      });

      const leftCover = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.25, 0.12), coverMat);
      leftCover.position.set(-0.9, 0, 0.16);
      leftCover.rotation.y = 0.28;

      const rightCover = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.25, 0.12), coverMat);
      rightCover.position.set(0.9, 0, 0.16);
      rightCover.rotation.y = -0.28;

      const leftPage = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.08, 0.09), pageMat);
      leftPage.position.set(-0.86, 0, 0.24);
      leftPage.rotation.y = 0.28;

      const rightPage = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.08, 0.09), pageMat);
      rightPage.position.set(0.86, 0, 0.24);
      rightPage.rotation.y = -0.28;

      const spine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 2.26, 20),
        new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.2, metalness: 0.4 })
      );
      spine.position.set(0, 0, -0.02);

      bookGroup.add(leftCover, rightCover, leftPage, rightPage, spine);
      bookGroup.rotation.x = -0.18;
      rootGroup.add(bookGroup);

      // 2. Orbital Knowledge Rings
      const ringColors = [0x2e86de, 0x57b847, 0xf5b82e, 0xe11d48];
      const rings: THREE.Mesh[] = [];
      ringColors.forEach((col, i) => {
        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(2.55 + i * 0.35, 0.032, 16, 80),
          new THREE.MeshStandardMaterial({
            color: col,
            roughness: 0.25,
            metalness: 0.45,
            transparent: true,
            opacity: 0.72,
          })
        );
        torus.rotation.x = Math.PI / 2.4 + i * 0.32;
        torus.rotation.y = i * 0.55;
        rootGroup.add(torus);
        rings.push(torus);
      });

      // 3. Phonics Alphabet Cubes ('S', 'P', 'A', 'E')
      const cubeSpecs = [
        { letter: 'S', color: '#E11D48', pos: [-2.75, 1.45, 0.8] as [number, number, number] },
        { letter: 'A', color: '#2E86DE', pos: [2.85, 1.35, 0.5] as [number, number, number] },
        { letter: 'B', color: '#57B847', pos: [-2.6, -1.35, 0.7] as [number, number, number] },
        { letter: 'C', color: '#F5B82E', pos: [2.7, -1.25, 0.9] as [number, number, number] },
      ];

      const cubes: THREE.Mesh[] = [];
      cubeSpecs.forEach((spec) => {
        const tex = createLetterTexture(spec.letter, spec.color);
        const cubeMat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.25,
          metalness: 0.12,
        });
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.86, 0.86), cubeMat);
        cube.position.set(...spec.pos);
        rootGroup.add(cube);
        cubes.push(cube);
      });

      // 4. Mini 3D Abacus Frame floating top-right
      const abacusGroup = new THREE.Group();
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.35, metalness: 0.3 });
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.12), frameMat);
      topBar.position.y = 0.55;
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.12), frameMat);
      botBar.position.y = -0.55;
      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.18, 0.12), frameMat);
      leftBar.position.x = -0.72;
      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.18, 0.12), frameMat);
      rightBar.position.x = 0.72;
      abacusGroup.add(topBar, botBar, leftBar, rightBar);

      const beadColors = [0xe11d48, 0xf5b82e, 0x57b847, 0x2e86de];
      const beads: THREE.Mesh[] = [];
      for (let r = 0; r < 3; r++) {
        const y = -0.26 + r * 0.26;
        const rod = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 1.4, 12),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.2 })
        );
        rod.rotation.z = Math.PI / 2;
        rod.position.y = y;
        abacusGroup.add(rod);

        for (let b = 0; b < 4; b++) {
          const bead = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 18, 18),
            new THREE.MeshStandardMaterial({
              color: beadColors[(r + b) % beadColors.length],
              roughness: 0.2,
              metalness: 0.2,
            })
          );
          bead.position.set(-0.42 + b * 0.26, y, 0);
          abacusGroup.add(bead);
          beads.push(bead);
        }
      }
      abacusGroup.position.set(0, 2.25, -0.35);
      abacusGroup.scale.setScalar(0.88);
      rootGroup.add(abacusGroup);

      // 5. Floating Sparkle Particles
      const particleCount = 110;
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);
      const palette = [
        new THREE.Color(0xe11d48),
        new THREE.Color(0x2e86de),
        new THREE.Color(0x57b847),
        new THREE.Color(0xf5b82e),
      ];
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 12;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
        const c = palette[i % palette.length];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const particleMat = new THREE.PointsMaterial({
        size: 0.085,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // Pointer / Drag interaction
      let targetRotX = 0.08;
      let targetRotY = -0.15;
      let isDragging = false;
      let prevX = 0;
      let prevY = 0;
      let pulseBoost = 0;

      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

        if (isDragging) {
          targetRotY += (e.clientX - prevX) * 0.01;
          targetRotX += (e.clientY - prevY) * 0.01;
          prevX = e.clientX;
          prevY = e.clientY;
        } else {
          targetRotY = nx * 0.45;
          targetRotX = ny * 0.25;
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        isDragging = true;
        prevX = e.clientX;
        prevY = e.clientY;
        pulseBoost = 1;
      };

      const onPointerUp = () => {
        isDragging = false;
      };

      container.addEventListener('pointermove', onPointerMove);
      container.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointerup', onPointerUp);

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 520;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      const clock = new THREE.Clock();

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        pulseBoost = Math.max(0, pulseBoost - 0.03);

        // Smooth camera/root follow
        const courseOffset = (activeIndexRef.current % 5) * 0.22;
        rootGroup.rotation.y += (targetRotY + Math.sin(t * 0.35) * 0.16 + courseOffset - rootGroup.rotation.y) * 0.06;
        rootGroup.rotation.x += (targetRotX + Math.cos(t * 0.4) * 0.08 - rootGroup.rotation.x) * 0.06;

        // Float book
        bookGroup.position.y = Math.sin(t * 1.4) * 0.16;
        const bookScale = 1 + pulseBoost * 0.08;
        bookGroup.scale.setScalar(bookScale);

        // Orbit rings
        rings.forEach((ring, idx) => {
          ring.rotation.z = t * (0.18 + idx * 0.07) * (idx % 2 === 0 ? 1 : -1);
          ring.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.4 + idx) * 0.22;
        });

        // Float & spin cubes
        cubes.forEach((cube, idx) => {
          const base = cubeSpecs[idx].pos;
          cube.position.y = base[1] + Math.sin(t * 1.6 + idx * 1.4) * 0.22;
          cube.rotation.x = t * 0.55 + idx;
          cube.rotation.y = t * 0.72 + idx * 0.7;
        });

        // Animate abacus beads
        abacusGroup.position.y = 2.15 + Math.cos(t * 1.3) * 0.12;
        abacusGroup.rotation.y = Math.sin(t * 0.65) * 0.32;
        beads.forEach((bead, idx) => {
          const baseX = -0.42 + (idx % 4) * 0.26;
          bead.position.x = baseX + Math.sin(t * 2 + idx * 0.8) * 0.09;
        });

        particles.rotation.y = t * 0.05;
        particles.rotation.x = Math.sin(t * 0.2) * 0.05;

        renderer?.render(scene, camera);
      };

      animate();

      return () => {
        cancelAnimationFrame(animationFrameId);
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('resize', handleResize);
        renderer?.dispose();
      };
    } catch (err) {
      console.warn('WebGL 3D canvas fallback triggered:', err);
      setWebglFallback(true);
    }
  }, []);

  if (webglFallback) {
    return (
      <div className={`sh-3d-fallback ${className}`}>
        <div className="sh-3d-fallback-orb sh-orb-1">S</div>
        <div className="sh-3d-fallback-orb sh-orb-2">A+</div>
        <div className="sh-3d-fallback-orb sh-orb-3">Phonics</div>
        <div className="sh-3d-fallback-card">
          <span>SPEAK HUB ACADEMY</span>
          <strong>3D Interactive Learning</strong>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`sh-3d-canvas-mount ${className}`}
      title="Drag to rotate 3D Speak Hub Academy stage"
      style={{ width: '100%', height: '100%', cursor: 'grab', touchAction: 'pan-y' }}
    />
  );
};
