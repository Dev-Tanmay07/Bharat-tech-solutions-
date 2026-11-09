'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function Hero3D() {
  const containerRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [activeFinish, setActiveFinish] = useState('slate');
  const [lidOpen, setLidOpen] = useState(true);

  const sceneActionsRef = useRef({
    setFinishColor: null,
    toggleLid: null,
    setViewAngle: null,
  });

  useEffect(() => {
    setMounted(true);

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setUseFallback(true);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseFallback(true);
      return;
    }

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    const domElement = renderer.domElement;
    domElement.style.touchAction = 'pan-y';
    domElement.style.width = '100%';
    domElement.style.height = '100%';
    domElement.style.display = 'block';
    domElement.style.cursor = 'grab';

    container.appendChild(domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 1.85, 4.4);
    camera.lookAt(0, 0, 0);

    // Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x0f4c5c, 1.5);
    fillLight.position.set(-4, 3, -1);
    scene.add(fillLight);

    const topRimLight = new THREE.DirectionalLight(0xffffff, 1.2);
    topRimLight.position.set(0, 5, -3);
    scene.add(topRimLight);

    // Dynamic Specular Reflection Point Light (moves smoothly with mouse/animation)
    const reflectionLight = new THREE.PointLight(0xffeedd, 2.0, 10);
    reflectionLight.position.set(1.5, 2.2, 2.5);
    scene.add(reflectionLight);

    // High-Resolution Procedural Desktop Screen Texture (1024x640)
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Natural deep gradient wallpaper
      const bgGrad = ctx.createLinearGradient(0, 0, 1024, 640);
      bgGrad.addColorStop(0, '#091c21');
      bgGrad.addColorStop(0.35, '#0d3842');
      bgGrad.addColorStop(0.75, '#1e293b');
      bgGrad.addColorStop(1, '#e36414');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1024, 640);

      // Tech contour rings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(512, 320, 90 + i * 45, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Glassmorphic App Window
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.roundRect(120, 70, 784, 460, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Window Header Bar
      ctx.fillStyle = 'rgba(11, 28, 33, 0.85)';
      ctx.roundRect(120, 70, 784, 44, [14, 14, 0, 0]);
      ctx.fill();

      // Window dots
      const dotColors = ['#ff5f56', '#ffbd2e', '#27c93f'];
      dotColors.forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(150 + i * 20, 92, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Browser URL bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.roundRect(240, 80, 520, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 12px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔒 bharattechsolutions.in  •  Certified System Diagnostics', 500, 96);

      // Main Window Content: Diagnostics Dashboard
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 32px -apple-system, sans-serif';
      ctx.fillText('BHARAT TECH SOLUTIONS', 512, 185);

      ctx.fillStyle = '#febd69';
      ctx.font = '700 18px -apple-system, sans-serif';
      ctx.fillText('30-POINT HARDWARE CERTIFICATION AUDIT', 512, 220);

      // 3 Diagnostic Spec Cards
      const metrics = [
        { label: 'Battery Health', val: '98% (Grade A+)', color: '#34d399' },
        { label: 'NVMe SSD Speed', val: '3,200 MB/s (100%)', color: '#60a5fa' },
        { label: 'Thermal Stress', val: '36°C (Cool & Quiet)', color: '#f59e0b' },
      ];

      metrics.forEach((m, idx) => {
        const x = 150 + idx * 250;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.roundRect(x, 260, 230, 90, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 13px -apple-system, sans-serif';
        ctx.fillText(m.label, x + 115, 290);

        ctx.fillStyle = m.color;
        ctx.font = '700 16px -apple-system, sans-serif';
        ctx.fillText(m.val, x + 115, 325);
      });

      // Bottom Status Banner
      ctx.fillStyle = 'rgba(5, 150, 105, 0.25)';
      ctx.roundRect(150, 380, 724, 44, 8);
      ctx.fill();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = '700 15px -apple-system, sans-serif';
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('✓ PASSED: Motherboard, Keyboard, FHD Display, Audio & Original Fast Charger', 512, 408);

      ctx.font = '13px -apple-system, sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('Written 6 Months Warranty Included  •  Ready for Work & Programming', 512, 470);

      // OS Bottom Taskbar
      ctx.fillStyle = 'rgba(8, 20, 24, 0.94)';
      ctx.fillRect(0, 584, 1024, 56);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('🪟', 28, 618);
      ctx.fillText('📁   🌐   💬   ⚙️', 72, 618);

      ctx.textAlign = 'right';
      ctx.font = '13px -apple-system, sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('📶 100% 🔋  10:00 AM', 995, 618);
    }

    const screenTexture = new THREE.CanvasTexture(canvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;

    // Materials
    const finishColors = {
      slate: 0x142830,
      spacegrey: 0x2b2e34,
      silver: 0xbac0c7,
    };

    const chassisMaterial = new THREE.MeshStandardMaterial({
      color: finishColors.slate,
      metalness: 0.92,
      roughness: 0.18,
    });

    const darkBezelMaterial = new THREE.MeshStandardMaterial({
      color: 0x090b0d,
      roughness: 0.5,
      metalness: 0.3,
    });

    const screenMaterial = new THREE.MeshBasicMaterial({
      map: screenTexture,
    });

    const keyboardBedMaterial = new THREE.MeshStandardMaterial({
      color: 0x0c0f13,
      roughness: 0.65,
      metalness: 0.25,
    });

    const keyCapMaterial = new THREE.MeshStandardMaterial({
      color: 0x181c22,
      roughness: 0.35,
      metalness: 0.35,
    });

    const trackpadMaterial = new THREE.MeshStandardMaterial({
      color: 0x222830,
      roughness: 0.28,
      metalness: 0.55,
    });

    const accentMaterial = new THREE.MeshStandardMaterial({
      color: 0xe36414,
      metalness: 0.7,
      roughness: 0.15,
    });

    const speakerMaterial = new THREE.MeshStandardMaterial({
      color: 0x080a0c,
      roughness: 0.9,
    });

    // =========================================================================
    // FLOATING TECH-RELATED GEOMETRIC SHAPES IN BACKGROUND
    // =========================================================================
    const floatingGroup = new THREE.Group();
    scene.add(floatingGroup);

    const floatingItems = [];

    // 1. Tech Microchip Wireframe Cubes
    const chipGeo = new THREE.BoxGeometry(0.38, 0.38, 0.38);
    const chipEdges = new THREE.EdgesGeometry(chipGeo);
    const chipLineMat1 = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 });
    const chipMesh1 = new THREE.LineSegments(chipEdges, chipLineMat1);
    chipMesh1.position.set(-2.1, 1.2, -1.2);
    floatingGroup.add(chipMesh1);
    floatingItems.push({ mesh: chipMesh1, rotSpeedX: 0.008, rotSpeedY: 0.012, floatSpeed: 0.002, baseY: 1.2, phase: 0 });

    const chipLineMat2 = new THREE.LineBasicMaterial({ color: 0xfebd69, transparent: true, opacity: 0.75 });
    const chipMesh2 = new THREE.LineSegments(chipEdges, chipLineMat2);
    chipMesh2.position.set(2.2, 0.9, -1.0);
    floatingGroup.add(chipMesh2);
    floatingItems.push({ mesh: chipMesh2, rotSpeedX: -0.01, rotSpeedY: 0.008, floatSpeed: 0.0025, baseY: 0.9, phase: 1.5 });

    // 2. Glowing Tech Torus Data Rings
    const torusGeo = new THREE.TorusGeometry(0.3, 0.04, 16, 40);
    const torusMat1 = new THREE.MeshStandardMaterial({
      color: 0x059669,
      emissive: 0x10b981,
      emissiveIntensity: 0.4,
      metalness: 0.8,
      roughness: 0.2,
      wireframe: true,
    });
    const torusMesh1 = new THREE.Mesh(torusGeo, torusMat1);
    torusMesh1.position.set(-1.8, -0.6, -0.8);
    floatingGroup.add(torusMesh1);
    floatingItems.push({ mesh: torusMesh1, rotSpeedX: 0.014, rotSpeedY: 0.006, floatSpeed: 0.0018, baseY: -0.6, phase: 3.14 });

    // 3. Floating Tech Octahedrons (Processor Crystals)
    const octaGeo = new THREE.OctahedronGeometry(0.32);
    const octaEdges = new THREE.EdgesGeometry(octaGeo);
    const octaLineMat = new THREE.LineBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.85 });
    const octaMesh = new THREE.LineSegments(octaEdges, octaLineMat);
    octaMesh.position.set(1.9, -0.5, -0.9);
    floatingGroup.add(octaMesh);
    floatingItems.push({ mesh: octaMesh, rotSpeedX: -0.009, rotSpeedY: -0.014, floatSpeed: 0.0022, baseY: -0.5, phase: 4.2 });

    // 4. Floating Micro Ring
    const ringGeo = new THREE.TorusGeometry(0.2, 0.02, 12, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffa000, wireframe: true });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.set(0.0, 1.8, -1.8);
    floatingGroup.add(ringMesh);
    floatingItems.push({ mesh: ringMesh, rotSpeedX: 0.005, rotSpeedY: 0.015, floatSpeed: 0.0015, baseY: 1.8, phase: 2.0 });

    // =========================================================================
    // LAPTOP 3D ASSEMBLY
    // =========================================================================
    const laptopGroup = new THREE.Group();
    scene.add(laptopGroup);

    // 1. Lower Unibody Chassis
    const baseGeo = new THREE.BoxGeometry(2.5, 0.08, 1.7);
    const baseMesh = new THREE.Mesh(baseGeo, chassisMaterial);
    baseMesh.position.set(0, -0.04, 0.3);
    laptopGroup.add(baseMesh);

    // Front ergonomic palm bevel
    const bevelGeo = new THREE.BoxGeometry(2.5, 0.03, 0.15);
    const bevelMesh = new THREE.Mesh(bevelGeo, chassisMaterial);
    bevelMesh.position.set(0, -0.06, 1.15);
    bevelMesh.rotation.x = 0.2;
    laptopGroup.add(bevelMesh);

    // Bottom Rubber Feet
    const footGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.02, 12);
    const footMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const foot1 = new THREE.Mesh(footGeo, footMat);
    foot1.position.set(-1.1, -0.09, -0.4);
    const foot2 = new THREE.Mesh(footGeo, footMat);
    foot2.position.set(1.1, -0.09, -0.4);
    const foot3 = new THREE.Mesh(footGeo, footMat);
    foot3.position.set(-1.1, -0.09, 1.0);
    const foot4 = new THREE.Mesh(footGeo, footMat);
    foot4.position.set(1.1, -0.09, 1.0);
    laptopGroup.add(foot1, foot2, foot3, foot4);

    // Dual Stereo Speaker Grills
    const speakerGeo = new THREE.BoxGeometry(0.12, 0.005, 0.85);
    const leftSpeaker = new THREE.Mesh(speakerGeo, speakerMaterial);
    leftSpeaker.position.set(-1.12, 0.005, 0.12);
    const rightSpeaker = new THREE.Mesh(speakerGeo, speakerMaterial);
    rightSpeaker.position.set(1.12, 0.005, 0.12);
    laptopGroup.add(leftSpeaker, rightSpeaker);

    // Keyboard Bed
    const kbWellGeo = new THREE.BoxGeometry(2.0, 0.015, 0.9);
    const kbWellMesh = new THREE.Mesh(kbWellGeo, keyboardBedMaterial);
    kbWellMesh.position.set(0, 0.005, 0.12);
    laptopGroup.add(kbWellMesh);

    // Key Cluster
    const keysGeo = new THREE.BoxGeometry(1.94, 0.025, 0.82);
    const keysMesh = new THREE.Mesh(keysGeo, keyCapMaterial);
    keysMesh.position.set(0, 0.015, 0.12);
    laptopGroup.add(keysMesh);

    // Dedicated Spacebar
    const spacebarGeo = new THREE.BoxGeometry(0.75, 0.032, 0.11);
    const spacebarMesh = new THREE.Mesh(spacebarGeo, keyCapMaterial);
    spacebarMesh.position.set(0, 0.018, 0.44);
    laptopGroup.add(spacebarMesh);

    // Precision Trackpad
    const trackpadGeo = new THREE.BoxGeometry(0.8, 0.005, 0.5);
    const trackpadMesh = new THREE.Mesh(trackpadGeo, trackpadMaterial);
    trackpadMesh.position.set(0, 0.005, 0.84);
    laptopGroup.add(trackpadMesh);

    // Trackpad accent border
    const trackAccentGeo = new THREE.BoxGeometry(0.82, 0.002, 0.015);
    const trackAccentMesh = new THREE.Mesh(trackAccentGeo, accentMaterial);
    trackAccentMesh.position.set(0, 0.007, 0.59);
    laptopGroup.add(trackAccentMesh);

    // Side Ports (Dual USB-C, USB-A, HDMI)
    const portGeo = new THREE.BoxGeometry(0.02, 0.02, 0.08);
    const portMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
    const port1 = new THREE.Mesh(portGeo, portMat);
    port1.position.set(1.25, -0.03, 0.0);
    const port2 = new THREE.Mesh(portGeo, portMat);
    port2.position.set(1.25, -0.03, 0.2);
    const port3 = new THREE.Mesh(portGeo, portMat);
    port3.position.set(-1.25, -0.03, 0.0);
    const port4 = new THREE.Mesh(portGeo, portMat);
    port4.position.set(-1.25, -0.03, 0.2);
    laptopGroup.add(port1, port2, port3, port4);

    // 2. Metallic Hinge
    const hingeGeo = new THREE.CylinderGeometry(0.045, 0.045, 2.1, 24);
    hingeGeo.rotateZ(Math.PI / 2);
    const hingeMesh = new THREE.Mesh(hingeGeo, chassisMaterial);
    hingeMesh.position.set(0, 0.02, -0.52);
    laptopGroup.add(hingeMesh);

    // 3. Screen Lid Assembly
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 0.02, -0.52);
    laptopGroup.add(lidGroup);

    // Lid Back Shell
    const lidBackGeo = new THREE.BoxGeometry(2.5, 1.62, 0.06);
    const lidBackMesh = new THREE.Mesh(lidBackGeo, chassisMaterial);
    lidBackMesh.position.set(0, 0.81, 0);
    lidGroup.add(lidBackMesh);

    // Display Bezel
    const bezelGeo = new THREE.BoxGeometry(2.44, 1.56, 0.01);
    const bezelMesh = new THREE.Mesh(bezelGeo, darkBezelMaterial);
    bezelMesh.position.set(0, 0.81, 0.035);
    lidGroup.add(bezelMesh);

    // High-Resolution IPS Screen
    const displayGeo = new THREE.PlaneGeometry(2.26, 1.38);
    const displayMesh = new THREE.Mesh(displayGeo, screenMaterial);
    displayMesh.position.set(0, 0.82, 0.045);
    lidGroup.add(displayMesh);

    // Webcam & Privacy LED
    const camGeo = new THREE.CircleGeometry(0.014, 16);
    const camMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const camMesh = new THREE.Mesh(camGeo, camMat);
    camMesh.position.set(0, 1.54, 0.045);
    lidGroup.add(camMesh);

    const ledGeo = new THREE.CircleGeometry(0.005, 12);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const ledMesh = new THREE.Mesh(ledGeo, ledMat);
    ledMesh.position.set(0.035, 1.54, 0.045);
    lidGroup.add(ledMesh);

    // Ground Contact Shadow
    const shadowGeo = new THREE.PlaneGeometry(3.6, 2.6);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const sGrad = sCtx.createRadialGradient(64, 64, 10, 64, 64, 60);
      sGrad.addColorStop(0, 'rgba(15, 35, 40, 0.42)');
      sGrad.addColorStop(0.5, 'rgba(15, 35, 40, 0.12)');
      sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = sGrad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0, -0.16, 0.25);
    scene.add(shadowMesh);

    // Initial Angles
    let targetLidAngle = 0.38;
    let currentLidAngle = 0.38;
    lidGroup.rotation.x = currentLidAngle;

    laptopGroup.rotation.x = 0.18;
    laptopGroup.position.y = -0.22;

    // Interaction State
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let targetRotY = -0.32;
    let currentRotY = -0.32;
    let targetRotX = 0.18;
    let currentRotX = 0.18;
    let autoRotate = true;
    let isVisible = true;
    let scrollParallaxY = 0;
    let animId = 0;

    // Connect Scene Actions
    sceneActionsRef.current.setFinishColor = (colorKey) => {
      if (finishColors[colorKey]) {
        chassisMaterial.color.setHex(finishColors[colorKey]);
        if (colorKey === 'silver') {
          chassisMaterial.metalness = 0.95;
          chassisMaterial.roughness = 0.16;
        } else {
          chassisMaterial.metalness = 0.92;
          chassisMaterial.roughness = 0.18;
        }
      }
    };

    sceneActionsRef.current.toggleLid = (isOpen) => {
      targetLidAngle = isOpen ? 0.38 : 1.57;
    };

    sceneActionsRef.current.setViewAngle = (view) => {
      autoRotate = false;
      if (view === 'front') {
        targetRotY = 0;
        targetRotX = 0.05;
      } else if (view === 'angle') {
        targetRotY = -0.55;
        targetRotX = 0.22;
      } else if (view === 'top') {
        targetRotY = 0;
        targetRotX = 0.85;
      } else if (view === 'ports') {
        targetRotY = 1.45;
        targetRotX = 0.15;
      }
      setTimeout(() => {
        if (!isDragging) autoRotate = true;
      }, 4000);
    };

    // Smooth Scroll Optimization & Parallax Transition
    // 1. IntersectionObserver completely stops loop when user scrolls down to products
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        isVisible = entry.isIntersecting;
        if (isVisible && !animId) {
          animate();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    // 2. Passive scroll listener for subtle smooth parallax transition
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      // Map scroll from 0 to 500px into subtle smooth angle & position shift
      if (scrollY <= 600) {
        scrollParallaxY = scrollY * 0.0006;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Touch & Pointer Gesture Handling
    // Allows vertical page scrolling on mobile without obstruction
    let touchStartX = 0;
    let touchStartY = 0;
    let isHorizontalDrag = false;

    const onPointerDown = (e) => {
      isDragging = true;
      autoRotate = false;
      const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0;
      const clientY = e.clientY || (e.touches && e.touches[0]?.clientY) || 0;
      prevMouseX = clientX;
      prevMouseY = clientY;
      touchStartX = clientX;
      touchStartY = clientY;
      isHorizontalDrag = false;
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0;
      const clientY = e.clientY || (e.touches && e.touches[0]?.clientY) || 0;

      const deltaX = clientX - prevMouseX;
      const deltaY = clientY - prevMouseY;

      // On touch devices, check if gesture is primarily vertical (page scrolling) or horizontal (laptop orbit)
      if (e.touches) {
        const diffX = Math.abs(clientX - touchStartX);
        const diffY = Math.abs(clientY - touchStartY);
        if (!isHorizontalDrag) {
          if (diffY > diffX && diffY > 8) {
            // User is scrolling the webpage vertically - release 3D drag!
            isDragging = false;
            return;
          }
          if (diffX > 8) {
            isHorizontalDrag = true;
          }
        }
      }

      prevMouseX = clientX;
      prevMouseY = clientY;

      targetRotY += deltaX * 0.009;
      targetRotX = Math.max(-0.2, Math.min(1.0, targetRotX + deltaY * 0.005));

      // Move specular reflection light dynamically with cursor/drag
      reflectionLight.position.x = 1.5 + (clientX / width - 0.5) * 2;
      reflectionLight.position.y = 2.2 - (clientY / height - 0.5) * 2;
    };

    const onPointerUp = () => {
      isDragging = false;
      isHorizontalDrag = false;
      setTimeout(() => {
        if (!isDragging) autoRotate = true;
      }, 3500);
    };

    domElement.addEventListener('mousedown', onPointerDown);
    domElement.addEventListener('touchstart', onPointerDown, { passive: true });

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('touchmove', onPointerMove, { passive: true });

    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchend', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);

    // Animation & Render Loop
    const animate = () => {
      if (!isVisible) {
        animId = 0;
        return;
      }
      animId = requestAnimationFrame(animate);

      if (autoRotate) {
        targetRotY += 0.0035;
      }

      // Smooth damping interpolation
      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentRotX += (targetRotX - currentRotX) * 0.08;
      currentLidAngle += (targetLidAngle - currentLidAngle) * 0.08;

      laptopGroup.rotation.y = currentRotY;
      laptopGroup.rotation.x = currentRotX + scrollParallaxY;
      lidGroup.rotation.x = currentLidAngle;

      const time = performance.now() * 0.0014;
      laptopGroup.position.y = -0.22 - scrollParallaxY * 0.5 + Math.sin(time) * 0.025;

      // Subtle reflection light orbit for authentic dynamic metallic sheen
      reflectionLight.position.x = 1.5 + Math.cos(time * 0.8) * 0.8;
      reflectionLight.position.z = 2.5 + Math.sin(time * 0.8) * 0.8;

      // Animate floating tech background shapes
      floatingItems.forEach((item) => {
        item.mesh.rotation.x += item.rotSpeedX;
        item.mesh.rotation.y += item.rotSpeedY;
        item.mesh.position.y = item.baseY + Math.sin(time * 2 + item.phase) * 0.12 - scrollParallaxY * 1.2;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);

      domElement.removeEventListener('mousedown', onPointerDown);
      domElement.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchend', onPointerUp);

      [
        baseGeo,
        bevelGeo,
        footGeo,
        speakerGeo,
        kbWellGeo,
        keysGeo,
        spacebarGeo,
        trackpadGeo,
        trackAccentGeo,
        portGeo,
        hingeGeo,
        lidBackGeo,
        bezelGeo,
        displayGeo,
        camGeo,
        ledGeo,
        shadowGeo,
        chipGeo,
        chipEdges,
        torusGeo,
        octaGeo,
        octaEdges,
        ringGeo,
      ].forEach((g) => g.dispose());

      [
        chassisMaterial,
        darkBezelMaterial,
        screenMaterial,
        keyboardBedMaterial,
        keyCapMaterial,
        trackpadMaterial,
        accentMaterial,
        speakerMaterial,
        footMat,
        portMat,
        camMat,
        ledMat,
        shadowMat,
        chipLineMat1,
        chipLineMat2,
        torusMat1,
        octaLineMat,
        ringMat,
      ].forEach((m) => m.dispose());

      screenTexture.dispose();
      shadowTex.dispose();

      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const handleFinishChange = (finish) => {
    setActiveFinish(finish);
    if (sceneActionsRef.current.setFinishColor) {
      sceneActionsRef.current.setFinishColor(finish);
    }
  };

  const handleLidToggle = () => {
    const nextState = !lidOpen;
    setLidOpen(nextState);
    if (sceneActionsRef.current.toggleLid) {
      sceneActionsRef.current.toggleLid(nextState);
    }
  };

  const handleViewChange = (view) => {
    if (sceneActionsRef.current.setViewAngle) {
      sceneActionsRef.current.setViewAngle(view);
    }
  };

  if (useFallback || !mounted) {
    return (
      <div className="hero-3d-fallback">
        <div style={{ fontSize: '4.5rem', marginBottom: '10px' }}>💻</div>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Certified Refurbished Laptops</h3>
        <p style={{ opacity: 0.85, fontSize: '0.85rem' }}>Lag-free 3D Studio Inspection</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        touchAction: 'pan-y',
        contain: 'paint layout',
      }}
      aria-label="Interactive 3D Refurbished Laptop Model"
    >
      {/* 3D Studio Floating Action Toolbar */}
      <div className="viewer-3d-toolbar">
        <div className="viewer-3d-btns">
          <button
            type="button"
            className="viewer-3d-btn"
            onClick={() => handleViewChange('angle')}
            title="Studio Perspective"
          >
            3D Angle
          </button>
          <button
            type="button"
            className="viewer-3d-btn"
            onClick={() => handleViewChange('front')}
            title="Front Screen View"
          >
            Front
          </button>
          <button
            type="button"
            className="viewer-3d-btn"
            onClick={() => handleViewChange('top')}
            title="Keyboard View"
          >
            Keyboard
          </button>
          <button
            type="button"
            className="viewer-3d-btn"
            onClick={() => handleViewChange('ports')}
            title="Side Ports View"
          >
            Ports
          </button>
          <button
            type="button"
            className="viewer-3d-btn"
            onClick={handleLidToggle}
            title="Open or Close Lid"
          >
            {lidOpen ? 'Close Lid' : 'Open Lid'}
          </button>
        </div>

        <div className="viewer-3d-btns">
          <button
            type="button"
            className={`viewer-3d-btn ${activeFinish === 'slate' ? 'active' : ''}`}
            onClick={() => handleFinishChange('slate')}
            title="Deep Slate Teal Finish"
          >
            Slate
          </button>
          <button
            type="button"
            className={`viewer-3d-btn ${activeFinish === 'spacegrey' ? 'active' : ''}`}
            onClick={() => handleFinishChange('spacegrey')}
            title="Space Grey Finish"
          >
            Grey
          </button>
          <button
            type="button"
            className={`viewer-3d-btn ${activeFinish === 'silver' ? 'active' : ''}`}
            onClick={() => handleFinishChange('silver')}
            title="Silver Alloy Finish"
          >
            Silver
          </button>
        </div>
      </div>
    </div>
  );
}
