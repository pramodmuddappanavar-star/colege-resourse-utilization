import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Cpu, ShieldCheck, Zap, Sparkles } from 'lucide-react';

export const Makerspace3DHero: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isLowPerformance, setIsLowPerformance] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsLowPerformance(true);
      return;
    }

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070b14, 0.045);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0, 11);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);
    } catch {
      setIsLowPerformance(true);
      return;
    }

    // 2. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0x0a192f, 2.5);
    scene.add(ambientLight);

    const cyanPoint = new THREE.PointLight(0x00f0ff, 4.0, 30);
    cyanPoint.position.set(-6, 4, 6);
    scene.add(cyanPoint);

    const violetPoint = new THREE.PointLight(0xa855f7, 4.0, 30);
    violetPoint.position.set(6, -3, 5);
    scene.add(violetPoint);

    const blueDir = new THREE.DirectionalLight(0x3b82f6, 1.8);
    blueDir.position.set(0, 8, 4);
    scene.add(blueDir);

    // 3. Materials
    const darkMetal = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.85,
      roughness: 0.25,
    });

    const cyanEmissive = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00f0ff,
      emissiveIntensity: 1.8,
      metalness: 0.1,
      roughness: 0.1,
    });

    const violetEmissive = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x8b5cf6,
      emissiveIntensity: 1.6,
      metalness: 0.2,
      roughness: 0.2,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.8,
      opacity: 0.85,
      transparent: true,
      roughness: 0.1,
      ior: 1.5,
    });

    // 4. Object 1: Floating 3D Printer Gantry & Print Core
    const printerGroup = new THREE.Group();

    // Frame vertical pillars
    const pillarGeo = new THREE.BoxGeometry(0.12, 2.4, 0.12);
    const p1 = new THREE.Mesh(pillarGeo, darkMetal);
    p1.position.set(-1.1, 0, -1.1);
    const p2 = new THREE.Mesh(pillarGeo, darkMetal);
    p2.position.set(1.1, 0, -1.1);
    const p3 = new THREE.Mesh(pillarGeo, darkMetal);
    p3.position.set(-1.1, 0, 1.1);
    const p4 = new THREE.Mesh(pillarGeo, darkMetal);
    p4.position.set(1.1, 0, 1.1);
    printerGroup.add(p1, p2, p3, p4);

    // Heated Bed
    const bedGeo = new THREE.BoxGeometry(2.0, 0.08, 2.0);
    const bedMesh = new THREE.Mesh(bedGeo, darkMetal);
    bedMesh.position.set(0, -0.7, 0);
    printerGroup.add(bedMesh);

    // Glowing build plate surface
    const plateGeo = new THREE.BoxGeometry(1.8, 0.02, 1.8);
    const plateMesh = new THREE.Mesh(plateGeo, cyanEmissive);
    plateMesh.position.set(0, -0.65, 0);
    printerGroup.add(plateMesh);

    // X-Gantry Beam
    const gantryGeo = new THREE.BoxGeometry(2.3, 0.1, 0.1);
    const gantryMesh = new THREE.Mesh(gantryGeo, darkMetal);
    gantryMesh.position.set(0, 0.3, 0);
    printerGroup.add(gantryMesh);

    // Extruder Carriage with Glowing Nozzle
    const extruderGeo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
    const extruderMesh = new THREE.Mesh(extruderGeo, darkMetal);
    extruderMesh.position.set(0.1, 0.3, 0);
    const nozzleGeo = new THREE.ConeGeometry(0.08, 0.18, 16);
    const nozzleMesh = new THREE.Mesh(nozzleGeo, cyanEmissive);
    nozzleMesh.rotation.x = Math.PI;
    nozzleMesh.position.set(0.1, 0.15, 0);
    printerGroup.add(extruderMesh, nozzleMesh);

    // Printed Object (glowing crystal artifact)
    const artifactGeo = new THREE.OctahedronGeometry(0.32, 0);
    const artifactMesh = new THREE.Mesh(artifactGeo, violetEmissive);
    artifactMesh.position.set(0, -0.4, 0);
    printerGroup.add(artifactMesh);

    printerGroup.position.set(-3.2, 0.4, 0);
    printerGroup.scale.set(0.9, 0.9, 0.9);
    scene.add(printerGroup);

    // 5. Object 2: High-End Cinema / DSLR Camera
    const cameraGroup = new THREE.Group();
    // Body
    const bodyGeo = new THREE.BoxGeometry(1.4, 0.95, 0.7);
    const bodyMesh = new THREE.Mesh(bodyGeo, darkMetal);
    cameraGroup.add(bodyMesh);

    // Lens Barrel (Cylinder)
    const barrelGeo = new THREE.CylinderGeometry(0.48, 0.48, 1.0, 32);
    barrelGeo.rotateX(Math.PI / 2);
    const barrelMesh = new THREE.Mesh(barrelGeo, darkMetal);
    barrelMesh.position.set(0, 0, 0.7);
    cameraGroup.add(barrelMesh);

    // Front Glass Element
    const lensGlassGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.05, 32);
    lensGlassGeo.rotateX(Math.PI / 2);
    const lensGlassMesh = new THREE.Mesh(lensGlassGeo, cyanEmissive);
    lensGlassMesh.position.set(0, 0, 1.2);
    cameraGroup.add(lensGlassMesh);

    // Viewfinder
    const finderGeo = new THREE.BoxGeometry(0.5, 0.3, 0.4);
    const finderMesh = new THREE.Mesh(finderGeo, darkMetal);
    finderMesh.position.set(0, 0.55, 0);
    cameraGroup.add(finderMesh);

    cameraGroup.position.set(3.4, 1.2, -0.5);
    cameraGroup.rotation.y = -Math.PI / 5;
    cameraGroup.scale.set(0.95, 0.95, 0.95);
    scene.add(cameraGroup);

    // 6. Object 3: Collaborative Robotic Joint / Arm
    const robotGroup = new THREE.Group();
    const baseGeo = new THREE.CylinderGeometry(0.6, 0.7, 0.3, 32);
    const baseMesh = new THREE.Mesh(baseGeo, darkMetal);
    robotGroup.add(baseMesh);

    const jointGeo = new THREE.SphereGeometry(0.38, 24, 24);
    const jointMesh = new THREE.Mesh(jointGeo, violetEmissive);
    jointMesh.position.set(0, 0.35, 0);
    robotGroup.add(jointMesh);

    const armGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.4, 24);
    const armMesh = new THREE.Mesh(armGeo, darkMetal);
    armMesh.position.set(0.35, 1.0, 0);
    armMesh.rotation.z = -0.4;
    robotGroup.add(armMesh);

    // Gripper prongs
    const prongGeo = new THREE.BoxGeometry(0.08, 0.4, 0.12);
    const prong1 = new THREE.Mesh(prongGeo, cyanEmissive);
    prong1.position.set(0.65, 1.7, 0.15);
    const prong2 = new THREE.Mesh(prongGeo, cyanEmissive);
    prong2.position.set(0.65, 1.7, -0.15);
    robotGroup.add(prong1, prong2);

    robotGroup.position.set(2.8, -1.8, 0.5);
    robotGroup.scale.set(0.85, 0.85, 0.85);
    scene.add(robotGroup);

    // 7. Object 4: Central AI Compute Core (Hexagonal layered node)
    const coreGroup = new THREE.Group();
    const coreGeo = new THREE.IcosahedronGeometry(0.8, 1);
    const coreMesh = new THREE.Mesh(coreGeo, glassMat);
    coreGroup.add(coreMesh);

    const innerCoreGeo = new THREE.DodecahedronGeometry(0.48, 0);
    const innerCoreMesh = new THREE.Mesh(innerCoreGeo, cyanEmissive);
    coreGroup.add(innerCoreMesh);

    // Orbital rings
    const ringGeo = new THREE.TorusGeometry(1.3, 0.02, 16, 64);
    const ring1 = new THREE.Mesh(ringGeo, violetEmissive);
    ring1.rotation.x = Math.PI / 3;
    const ring2 = new THREE.Mesh(ringGeo, cyanEmissive);
    ring2.rotation.y = Math.PI / 4;
    coreGroup.add(ring1, ring2);

    coreGroup.position.set(-0.8, -1.2, 1.5);
    coreGroup.scale.set(0.7, 0.7, 0.7);
    scene.add(coreGroup);

    // 8. Particle Nebula / Interconnected Resource Dust
    const particleCount = 450;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const colorCyan = new THREE.Color(0x00f0ff);
    const colorViolet = new THREE.Color(0xa855f7);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 22;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 12;

      const mixed = colorCyan.clone().lerp(colorViolet, Math.random());
      particleColors[i * 3] = mixed.r;
      particleColors[i * 3 + 1] = mixed.g;
      particleColors[i * 3 + 2] = mixed.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.07,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 9. Mouse interaction with smooth damping
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetX = x * 1.5;
      targetY = y * 1.0;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    // 10. Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth pointer damping
      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;

      camera.position.x = mouseX * 0.8;
      camera.position.y = mouseY * 0.6;
      camera.lookAt(0, 0, 0);

      // Floating animations
      printerGroup.position.y = 0.4 + Math.sin(elapsed * 1.2) * 0.15;
      printerGroup.rotation.y = Math.sin(elapsed * 0.4) * 0.2 - 0.2;
      artifactMesh.rotation.y += 0.02;
      artifactMesh.rotation.x += 0.01;

      cameraGroup.position.y = 1.2 + Math.cos(elapsed * 1.1) * 0.12;
      cameraGroup.rotation.y = -Math.PI / 5 + Math.sin(elapsed * 0.5) * 0.15;
      cameraGroup.rotation.z = Math.cos(elapsed * 0.6) * 0.05;

      robotGroup.position.y = -1.8 + Math.sin(elapsed * 1.4 + 1) * 0.12;
      robotGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.3;

      coreGroup.rotation.x = elapsed * 0.3;
      coreGroup.rotation.y = elapsed * 0.4;
      ring1.rotation.z += 0.015;
      ring2.rotation.x += 0.012;

      // Particle gentle sway
      particles.rotation.y = elapsed * 0.02;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[580px] lg:h-[680px] overflow-hidden rounded-3xl border border-cyan-500/20 bg-gradient-to-b from-[#0a1226]/80 via-[#070b14] to-[#070b14] shadow-2xl">
      {/* 3D Canvas Mount Point */}
      <div ref={mountRef} className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing" />

      {/* Futuristic Grid & Glow Background Elements */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(0, 240, 255, 0.15) 0%, transparent 60%), linear-gradient(rgba(56, 189, 248, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.07) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 48px 48px, 48px 48px',
        }}
      />

      {/* Holographic Floating HUD Cards */}
      <div className="absolute top-6 left-6 z-10 pointer-events-none hidden sm:block">
        <div className="glass-panel px-4 py-2.5 rounded-2xl flex items-center space-x-3 border-cyan-500/30 shadow-glow-cyan/20">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
          <div>
            <div className="text-[11px] font-mono text-cyan-300 font-semibold tracking-wider uppercase flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              NIT Campus Makerspace Grid
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              Live Asset Telemetry: 10 Nodes Connected • 98.4% Uptime
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 z-10 pointer-events-none hidden md:block">
        <div className="glass-panel px-4 py-3 rounded-2xl border-purple-500/30 max-w-xs shadow-lg">
          <div className="flex items-center space-x-2 text-purple-300 text-xs font-mono font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Smart Allocation Active</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            FairShare algorithm dynamically guards against reservation hoarding while preserving safety protocol integrity.
          </p>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 z-10 pointer-events-none hidden sm:block">
        <div className="glass-panel px-4 py-2.5 rounded-2xl flex items-center space-x-3 border-emerald-500/30">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <div>
            <div className="text-xs font-semibold text-slate-200">Digital Equipment Passport</div>
            <div className="text-[10px] font-mono text-emerald-400">Cryptographically Signed Audit Trail</div>
          </div>
        </div>
      </div>

      {/* Mobile / Fallback Indicator */}
      {isLowPerformance && (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-[#070b14]/90 z-20 text-center">
          <div className="max-w-md glass-panel p-6 rounded-2xl border-cyan-500/30">
            <Zap className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-2">High-Fidelity 3D Simulation Mode</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Rendering optimized for your device to ensure maximum responsive performance across all platforms.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

