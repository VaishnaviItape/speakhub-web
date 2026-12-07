import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface StudentJourney3DProps {
  /** Progress from 0 (Step 1) to 3 (Step 4) */
  progress: number;
  gender: 'boy' | 'girl';
}

const createAcademySignTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = '#f5b82e';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPEAK HUB ACADEMY', 256, 52);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 20px Inter, system-ui, sans-serif';
    ctx.fillText('ENGLISH • PHONICS • ABACUS', 256, 92);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export const StudentJourney3D: React.FC<StudentJourney3DProps> = ({ progress, gender }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(progress);
  const genderRef = useRef(gender);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    genderRef.current = gender;
  }, [gender]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;

    try {
      const width = container.clientWidth || 720;
      const height = container.clientHeight || 340;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(0, 2.35, 10.6);
      camera.lookAt(0, 1.0, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Lights
      const ambient = new THREE.AmbientLight(0xffffff, 1.05);
      scene.add(ambient);

      const sunLight = new THREE.DirectionalLight(0xffffff, 1.45);
      sunLight.position.set(5, 8, 7);
      scene.add(sunLight);

      const accentLight = new THREE.PointLight(0xf5b82e, 1.4, 20);
      accentLight.position.set(3.5, 3.5, 3);
      scene.add(accentLight);

      // Ground Path
      const ground = new THREE.Mesh(
        new THREE.BoxGeometry(13.5, 0.35, 3.8),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 })
      );
      ground.position.set(0, -0.18, 0);
      scene.add(ground);

      const pathStrip = new THREE.Mesh(
        new THREE.BoxGeometry(12.6, 0.06, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
      );
      pathStrip.position.set(0, 0.02, 0.25);
      scene.add(pathStrip);

      // 4 Step Markers on the path
      const markerColors = [0x2e86de, 0x57b847, 0xf5b82e, 0xe11d48];
      const markerX = [-4.2, -1.5, 1.2, 3.7];
      markerX.forEach((mx, idx) => {
        const pad = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.48, 0.08, 24),
          new THREE.MeshStandardMaterial({ color: markerColors[idx], roughness: 0.35 })
        );
        pad.position.set(mx, 0.05, 0.25);
        scene.add(pad);
      });

      // Speak Hub Academy Classroom Building (Right side)
      const buildingGroup = new THREE.Group();
      buildingGroup.position.set(4.5, 0, -0.75);

      const walls = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 2.35, 2.1),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 })
      );
      walls.position.y = 1.18;
      buildingGroup.add(walls);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(3.55, 0.3, 2.4),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 })
      );
      roof.position.y = 2.45;
      buildingGroup.add(roof);

      const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 1.35, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.4 })
      );
      door.position.set(0, 0.68, 1.06);
      buildingGroup.add(door);

      const winMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.25,
        roughness: 0.2,
      });
      const leftWin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.08), winMat);
      leftWin.position.set(-0.98, 1.35, 1.06);
      const rightWin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.08), winMat);
      rightWin.position.set(0.98, 1.35, 1.06);
      buildingGroup.add(leftWin, rightWin);

      // Signboard "SPEAK HUB ACADEMY"
      const signTex = createAcademySignTexture();
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(2.9, 0.72, 0.14),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
      );
      signBoard.position.set(0, 2.95, 0.9);
      buildingGroup.add(signBoard);

      scene.add(buildingGroup);

      // Stylized Boy & Girl Character Group
      const characterGroup = new THREE.Group();
      characterGroup.position.set(-4.2, 0.06, 0.35);

      const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c29f, roughness: 0.55 });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.7 });
      const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

      // Boy shirt/pants vs Girl dress materials (swapped dynamically by genderRef)
      const torsoMat = new THREE.MeshStandardMaterial({ color: 0x2e86de, roughness: 0.45 });
      const lowerMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
      const bagMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 });

      // Torso
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.78, 18), torsoMat);
      torso.position.y = 1.02;
      characterGroup.add(torso);

      // Girl skirt flare (only visible when girl is selected)
      const skirt = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.52, 20),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 })
      );
      skirt.position.y = 0.72;
      characterGroup.add(skirt);

      // Backpack
      const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.22), bagMat);
      backpack.position.set(-0.24, 1.05, 0);
      characterGroup.add(backpack);

      // Head
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), skinMat);
      head.position.y = 1.66;
      characterGroup.add(head);

      // Eyes
      const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), eyeMat);
      eyeL.position.set(0.23, 1.69, 0.1);
      const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), eyeMat);
      eyeR.position.set(0.23, 1.69, -0.1);
      characterGroup.add(eyeL, eyeR);

      // Hair Cap
      const hairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.295, 22, 22, 0, Math.PI * 2, 0, Math.PI * 0.58),
        hairMat
      );
      hairCap.position.y = 1.69;
      hairCap.rotation.z = 0.12;
      characterGroup.add(hairCap);

      // Girl ponytails (toggled by genderRef)
      const ponyL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), hairMat);
      ponyL.position.set(-0.18, 1.65, 0.26);
      const ponyR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), hairMat);
      ponyR.position.set(-0.18, 1.65, -0.26);
      characterGroup.add(ponyL, ponyR);

      // Arms (pivoted at shoulder)
      const armLGroup = new THREE.Group();
      armLGroup.position.set(0, 1.32, 0.34);
      const armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.52, 12), skinMat);
      armLMesh.position.y = -0.24;
      armLGroup.add(armLMesh);
      characterGroup.add(armLGroup);

      const armRGroup = new THREE.Group();
      armRGroup.position.set(0, 1.32, -0.34);
      const armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.52, 12), skinMat);
      armRMesh.position.y = -0.24;
      armRGroup.add(armRMesh);
      characterGroup.add(armRGroup);

      // Legs (pivoted at hip)
      const legLGroup = new THREE.Group();
      legLGroup.position.set(0, 0.62, 0.13);
      const legLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.54, 12), lowerMat);
      legLMesh.position.y = -0.26;
      const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.14), shoeMat);
      shoeL.position.set(0.05, -0.54, 0);
      legLGroup.add(legLMesh, shoeL);
      characterGroup.add(legLGroup);

      const legRGroup = new THREE.Group();
      legRGroup.position.set(0, 0.62, -0.13);
      const legRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.54, 12), lowerMat);
      legRMesh.position.y = -0.26;
      const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.14), shoeMat);
      shoeR.position.set(0.05, -0.54, 0);
      legRGroup.add(legRMesh, shoeR);
      characterGroup.add(legRGroup);

      // Graduation Cap (Mortarboard + Gold Tassel) — scales in on Step 4!
      const gradCapGroup = new THREE.Group();
      gradCapGroup.position.set(0, 1.98, 0);
      const capBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.24, 0.16, 20),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
      );
      const capBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.045, 0.68),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
      );
      capBoard.position.y = 0.09;
      capBoard.rotation.y = Math.PI / 4;

      const capButton = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xf5b82e, metalness: 0.4, roughness: 0.25 })
      );
      capButton.position.y = 0.125;

      const tassel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.035, 0.3, 10),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
      );
      tassel.position.set(0.28, -0.04, 0.18);
      tassel.rotation.z = -0.22;

      gradCapGroup.add(capBase, capBoard, capButton, tassel);
      gradCapGroup.scale.setScalar(0.001);
      characterGroup.add(gradCapGroup);

      scene.add(characterGroup);

      // Celebration Gold Stars (visible when graduated at Step 4)
      const starCount = 26;
      const stars: { mesh: THREE.Mesh; offset: number; angle: number }[] = [];
      for (let i = 0; i < starCount; i++) {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.08, 0),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0xfacc15 : 0xe11d48,
            roughness: 0.2,
            metalness: 0.4,
          })
        );
        star.visible = false;
        scene.add(star);
        stars.push({ mesh: star, offset: i * 0.4, angle: (i / starCount) * Math.PI * 2 });
      }

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 340;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      let smoothX = -4.2;
      let prevX = -4.2;
      const clock = new THREE.Clock();

      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const p = Math.max(0, Math.min(3, progressRef.current));

        // Update Boy / Girl appearance
        const isGirl = genderRef.current === 'girl';
        skirt.visible = isGirl;
        ponyL.visible = isGirl;
        ponyR.visible = isGirl;
        torsoMat.color.setHex(isGirl ? 0xe11d48 : 0x2e86de);
        bagMat.color.setHex(isGirl ? 0xf5b82e : 0xe11d48);

        // Interpolate X position across the 4 pads (-4.2 -> -1.5 -> 1.2 -> 3.45)
        const targetX = -4.2 + (p / 3) * 7.65;
        smoothX += (targetX - smoothX) * 0.08;
        const velocity = Math.abs(smoothX - prevX);
        prevX = smoothX;

        characterGroup.position.x = smoothX;

        // Walking stride when moving between steps, or cheerful idle bounce
        const isMoving = velocity > 0.004;
        const walkPhase = t * 9;
        const swing = isMoving ? Math.sin(walkPhase) * 0.65 : Math.sin(t * 2.5) * 0.06;

        legLGroup.rotation.z = swing;
        legRGroup.rotation.z = -swing;
        armLGroup.rotation.z = -swing * 0.85;
        armRGroup.rotation.z = swing * 0.85;

        // Face forward toward the camera slightly at graduation (p >= 2.65), otherwise face right (+X) toward academy
        const targetFaceY = p >= 2.65 ? -Math.PI / 2.2 : 0;
        characterGroup.rotation.y += (targetFaceY - characterGroup.rotation.y) * 0.08;

        // Bounce on graduation
        const isGraduated = p >= 2.65;
        characterGroup.position.y =
          0.06 + (isMoving ? Math.abs(Math.sin(walkPhase)) * 0.08 : isGraduated ? Math.abs(Math.sin(t * 3.5)) * 0.08 : 0);

        // Raise both arms slightly in celebration when graduated!
        if (isGraduated && !isMoving) {
          armLGroup.rotation.z = 2.4 + Math.sin(t * 4) * 0.15;
          armRGroup.rotation.z = -2.4 - Math.sin(t * 4) * 0.15;
        }

        // Graduation cap pops onto head smoothly on Step 4
        const targetCapScale = isGraduated ? 1.05 : 0.001;
        const nextCap = gradCapGroup.scale.x + (targetCapScale - gradCapGroup.scale.x) * 0.12;
        gradCapGroup.scale.setScalar(nextCap);
        gradCapGroup.visible = nextCap > 0.05;
        gradCapGroup.rotation.y = Math.sin(t * 1.5) * 0.15;

        // Celebration stars around graduated student
        stars.forEach((s, idx) => {
          s.mesh.visible = isGraduated;
          if (isGraduated) {
            const radius = 0.85 + (idx % 3) * 0.28;
            s.mesh.position.set(
              smoothX + Math.cos(t * 1.8 + s.angle) * radius,
              1.6 + Math.sin(t * 2.4 + s.offset) * 0.75,
              0.35 + Math.sin(t * 1.8 + s.angle) * radius
            );
            s.mesh.rotation.x = t * 2;
            s.mesh.rotation.y = t * 2.5;
          }
        });

        renderer?.render(scene, camera);
      };

      animate();

      return () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', handleResize);
        renderer?.dispose();
      };
    } catch {
      // Graceful silent exit if WebGL unavailable
    }
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '300px',
      }}
    />
  );
};
