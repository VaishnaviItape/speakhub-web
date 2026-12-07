import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface StudentJourney3DProps {
  /** Active step 0..3 */
  activeStep: number;
  gender: 'boy' | 'girl';
}

const createAcademySignTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 512, 140);

    ctx.strokeStyle = '#f5b82e';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 124);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPEAK HUB ACADEMY', 256, 54);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
    ctx.fillText('SPOKEN ENGLISH • PHONICS • ABACUS', 256, 98);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export const StudentJourney3D: React.FC<StudentJourney3DProps> = ({ activeStep, gender }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(activeStep);
  const genderRef = useRef(gender);

  useEffect(() => {
    stepRef.current = activeStep;
  }, [activeStep]);

  useEffect(() => {
    genderRef.current = gender;
  }, [gender]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;

    try {
      const width = container.clientWidth || 780;
      const height = container.clientHeight || 390;

      const scene = new THREE.Scene();

      // Closer camera so the girl/boy character is BIG and clear
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 2.05, 7.1);
      camera.lookAt(0, 1.35, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Clean bright daylight lighting
      const ambient = new THREE.AmbientLight(0xffffff, 1.15);
      scene.add(ambient);

      const sunLight = new THREE.DirectionalLight(0xffffff, 1.35);
      sunLight.position.set(4, 8, 6);
      scene.add(sunLight);

      const warmLight = new THREE.PointLight(0xfef3c7, 1.1, 18);
      warmLight.position.set(3, 3.5, 3);
      scene.add(warmLight);

      // Ground & Warm Pathway
      const ground = new THREE.Mesh(
        new THREE.BoxGeometry(15, 0.35, 4.5),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 })
      );
      ground.position.set(0, -0.18, 0);
      scene.add(ground);

      const pathStrip = new THREE.Mesh(
        new THREE.BoxGeometry(13.5, 0.06, 1.7),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 })
      );
      pathStrip.position.set(0, 0.02, 0.3);
      scene.add(pathStrip);

      // 4 Step Markers along path
      const markerColors = [0x2e86de, 0x57b847, 0xf5b82e, 0xe11d48];
      const markerX = [-3.3, -1.1, 1.1, 2.9];
      markerX.forEach((mx, idx) => {
        const pad = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.5, 0.08, 24),
          new THREE.MeshStandardMaterial({ color: markerColors[idx], roughness: 0.4 })
        );
        pad.position.set(mx, 0.05, 0.35);
        scene.add(pad);
      });

      // Speak Hub Academy Building on the right
      const buildingGroup = new THREE.Group();
      buildingGroup.position.set(4.15, 0, -0.7);

      const walls = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 2.75, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
      );
      walls.position.y = 1.38;
      buildingGroup.add(walls);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(3.75, 0.32, 2.5),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 })
      );
      roof.position.y = 2.86;
      buildingGroup.add(roof);

      const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.6, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.4 })
      );
      door.position.set(0, 0.8, 1.11);
      buildingGroup.add(door);

      const winMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.2,
        roughness: 0.25,
      });
      const leftWin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 0.08), winMat);
      leftWin.position.set(-1.05, 1.65, 1.11);
      const rightWin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 0.08), winMat);
      rightWin.position.set(1.05, 1.65, 1.11);
      buildingGroup.add(leftWin, rightWin);

      const signTex = createAcademySignTexture();
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(3.35, 0.84, 0.16),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
      );
      signBoard.position.set(0, 3.45, 0.92);
      buildingGroup.add(signBoard);

      scene.add(buildingGroup);

      // BIG Student Character Group (scaled 1.48x so girl/boy is prominent and easy to see!)
      const characterGroup = new THREE.Group();
      characterGroup.position.set(-3.3, 0.06, 0.45);
      characterGroup.scale.setScalar(1.48);

      const skinMat = new THREE.MeshStandardMaterial({ color: 0xebb38b, roughness: 0.55 });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.7 });
      const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

      const torsoMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 });
      const lowerMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
      const bagMat = new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.4 });

      // Torso
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.78, 20), torsoMat);
      torso.position.y = 1.02;
      characterGroup.add(torso);

      // Girl skirt flare
      const skirt = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 0.54, 22),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 })
      );
      skirt.position.y = 0.72;
      characterGroup.add(skirt);

      // Backpack
      const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.24), bagMat);
      backpack.position.set(-0.25, 1.05, 0);
      characterGroup.add(backpack);

      // Head
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 26, 26), skinMat);
      head.position.y = 1.68;
      characterGroup.add(head);

      // Eyes & Smile
      const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), eyeMat);
      eyeL.position.set(0.24, 1.71, 0.1);
      const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), eyeMat);
      eyeR.position.set(0.24, 1.71, -0.1);
      characterGroup.add(eyeL, eyeR);

      // Hair Cap
      const hairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.305, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.58),
        hairMat
      );
      hairCap.position.y = 1.71;
      hairCap.rotation.z = 0.14;
      characterGroup.add(hairCap);

      // Girl ponytails / braids
      const ponyL = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), hairMat);
      ponyL.position.set(-0.19, 1.66, 0.28);
      const ponyR = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), hairMat);
      ponyR.position.set(-0.19, 1.66, -0.28);
      characterGroup.add(ponyL, ponyR);

      // Arms
      const armLGroup = new THREE.Group();
      armLGroup.position.set(0, 1.32, 0.34);
      const armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.52, 14), skinMat);
      armLMesh.position.y = -0.24;
      armLGroup.add(armLMesh);
      characterGroup.add(armLGroup);

      const armRGroup = new THREE.Group();
      armRGroup.position.set(0, 1.32, -0.34);
      const armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.52, 14), skinMat);
      armRMesh.position.y = -0.24;
      armRGroup.add(armRMesh);
      characterGroup.add(armRGroup);

      // Legs
      const legLGroup = new THREE.Group();
      legLGroup.position.set(0, 0.62, 0.13);
      const legLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.075, 0.54, 14), lowerMat);
      legLMesh.position.y = -0.26;
      const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), shoeMat);
      shoeL.position.set(0.05, -0.54, 0);
      legLGroup.add(legLMesh, shoeL);
      characterGroup.add(legLGroup);

      const legRGroup = new THREE.Group();
      legRGroup.position.set(0, 0.62, -0.13);
      const legRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.075, 0.54, 14), lowerMat);
      legRMesh.position.y = -0.26;
      const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), shoeMat);
      shoeR.position.set(0.05, -0.54, 0);
      legRGroup.add(legRMesh, shoeR);
      characterGroup.add(legRGroup);

      // Graduation Cap (Mortarboard + Gold Tassel) on head at Step 4
      const gradCapGroup = new THREE.Group();
      gradCapGroup.position.set(0, 2.02, 0);
      const capBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.26, 0.18, 22),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
      );
      const capBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.05, 0.76),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
      );
      capBoard.position.y = 0.1;
      capBoard.rotation.y = Math.PI / 4;

      const capButton = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xf5b82e, metalness: 0.4, roughness: 0.25 })
      );
      capButton.position.y = 0.14;

      const tassel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.04, 0.34, 12),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
      );
      tassel.position.set(0.32, -0.04, 0.2);
      tassel.rotation.z = -0.22;

      gradCapGroup.add(capBase, capBoard, capButton, tassel);
      gradCapGroup.scale.setScalar(0.001);
      characterGroup.add(gradCapGroup);

      scene.add(characterGroup);

      // Gentle celebration stars on Step 4
      const stars: { mesh: THREE.Mesh; offset: number; angle: number }[] = [];
      for (let i = 0; i < 18; i++) {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.09, 0),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0xfacc15 : 0xe11d48,
            roughness: 0.25,
          })
        );
        star.visible = false;
        scene.add(star);
        stars.push({ mesh: star, offset: i * 0.45, angle: (i / 18) * Math.PI * 2 });
      }

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 780;
        const h = container.clientHeight || 390;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      let smoothX = markerX[0];
      let prevX = markerX[0];
      const clock = new THREE.Clock();

      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const sIdx = Math.max(0, Math.min(3, Math.round(stepRef.current)));

        // Update Boy / Girl look
        const isGirl = genderRef.current === 'girl';
        skirt.visible = isGirl;
        ponyL.visible = isGirl;
        ponyR.visible = isGirl;
        torsoMat.color.setHex(isGirl ? 0xe11d48 : 0x2e86de);
        bagMat.color.setHex(isGirl ? 0xf5b82e : 0xe11d48);

        // Smooth walk to current step marker
        const targetX = markerX[sIdx];
        smoothX += (targetX - smoothX) * 0.075;
        const velocity = Math.abs(smoothX - prevX);
        prevX = smoothX;

        characterGroup.position.x = smoothX;

        // Smooth camera follow so the big student & Speak Hub Academy stay well framed
        const desiredCamX = smoothX * 0.35 + 0.4;
        camera.position.x += (desiredCamX - camera.position.x) * 0.06;
        camera.lookAt(desiredCamX, 1.45, 0);

        const isMoving = velocity > 0.004;
        const walkPhase = t * 9;
        const swing = isMoving ? Math.sin(walkPhase) * 0.65 : Math.sin(t * 2.2) * 0.05;

        legLGroup.rotation.z = swing;
        legRGroup.rotation.z = -swing;
        armLGroup.rotation.z = -swing * 0.85;
        armRGroup.rotation.z = swing * 0.85;

        // Turn slightly toward viewer when graduated at Step 4
        const isGraduated = sIdx === 3;
        const targetFaceY = isGraduated ? -Math.PI / 2.3 : 0;
        characterGroup.rotation.y += (targetFaceY - characterGroup.rotation.y) * 0.08;

        characterGroup.position.y =
          0.06 + (isMoving ? Math.abs(Math.sin(walkPhase)) * 0.08 : isGraduated ? Math.abs(Math.sin(t * 3.2)) * 0.07 : 0);

        if (isGraduated && !isMoving) {
          armLGroup.rotation.z = 2.35 + Math.sin(t * 3.8) * 0.14;
          armRGroup.rotation.z = -2.35 - Math.sin(t * 3.8) * 0.14;
        }

        const targetCapScale = isGraduated ? 1.12 : 0.001;
        const nextCap = gradCapGroup.scale.x + (targetCapScale - gradCapGroup.scale.x) * 0.12;
        gradCapGroup.scale.setScalar(nextCap);
        gradCapGroup.visible = nextCap > 0.05;

        stars.forEach((s, idx) => {
          s.mesh.visible = isGraduated;
          if (isGraduated) {
            const radius = 1.25 + (idx % 2) * 0.35;
            s.mesh.position.set(
              smoothX + Math.cos(t * 1.7 + s.angle) * radius,
              2.2 + Math.sin(t * 2.2 + s.offset) * 0.9,
              0.45 + Math.sin(t * 1.7 + s.angle) * radius
            );
            s.mesh.rotation.x = t * 2;
            s.mesh.rotation.y = t * 2.4;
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
      // Graceful fallback
    }
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '380px',
      }}
    />
  );
};
