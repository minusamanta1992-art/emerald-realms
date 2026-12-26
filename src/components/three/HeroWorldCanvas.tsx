'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import Image from 'next/image';
import { useSite } from '@/components/providers/SiteProvider';

function VoxelCastleIsland() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.12;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.35}>
      <group ref={groupRef} position={[1.8, -0.3, -1.5]}>
        {/* Main Floating Island Base (Voxel Stone Tiers) */}
        <mesh position={[0, -0.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.7, 3.4]} />
          <meshStandardMaterial color="#1f2924" roughness={0.85} />
        </mesh>
        <mesh position={[0, -1.35, 0]}>
          <boxGeometry args={[2.2, 0.6, 2.2]} />
          <meshStandardMaterial color="#141c18" roughness={0.9} />
        </mesh>
        <mesh position={[0, -1.85, 0]}>
          <boxGeometry args={[1.1, 0.5, 1.1]} />
          <meshStandardMaterial color="#0b110e" roughness={0.95} />
        </mesh>

        {/* Emerald Grass Top */}
        <mesh position={[0, -0.3, 0]} receiveShadow>
          <boxGeometry args={[3.6, 0.25, 3.6]} />
          <meshStandardMaterial color="#0f5e3e" roughness={0.75} />
        </mesh>

        {/* Medieval Castle Keep */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[1.6, 1.3, 1.6]} />
          <meshStandardMaterial color="#161b18" metalness={0.2} roughness={0.7} />
        </mesh>

        {/* Castle Gold Trim */}
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[1.7, 0.12, 1.7]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.25} />
        </mesh>

        {/* Four Corner Towers */}
        {[
          [-0.95, 0.7, -0.95],
          [0.95, 0.7, -0.95],
          [-0.95, 0.7, 0.95],
          [0.95, 0.7, 0.95],
        ].map(([x, y, z], idx) => (
          <group key={idx} position={[x, y, z]}>
            <mesh castShadow>
              <boxGeometry args={[0.45, 1.8, 0.45]} />
              <meshStandardMaterial color="#1c2420" roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.0, 0]}>
              <coneGeometry args={[0.38, 0.6, 4]} />
              <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Torch / Beacon Light */}
            <mesh position={[0, 0.55, 0.26]}>
              <boxGeometry args={[0.1, 0.15, 0.08]} />
              <meshStandardMaterial
                color="#34d399"
                emissive="#10b981"
                emissiveIntensity={2.5}
              />
            </mesh>
          </group>
        ))}

        {/* Central Emerald Spire Crystal */}
        <mesh position={[0, 1.85, 0]}>
          <octahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={2.2}
            metalness={0.3}
            roughness={0.15}
          />
        </mesh>
        <pointLight position={[0, 2.0, 0]} color="#10b981" intensity={4} distance={9} />
      </group>
    </Float>
  );
}

function FloatingCrystalsAndBlocks({ isMobile }: { isMobile: boolean }) {
  const blocks = useMemo(
    () => [
      { pos: [-3.4, 1.4, -2.5] as [number, number, number], size: 0.42, color: '#10b981', isCrystal: true },
      { pos: [-2.2, -1.2, -1.2] as [number, number, number], size: 0.32, color: '#1f2d26', isCrystal: false },
      { pos: [4.2, 1.9, -3.2] as [number, number, number], size: 0.48, color: '#d4af37', isCrystal: true },
      { pos: [-4.1, -0.4, -4.0] as [number, number, number], size: 0.55, color: '#0f5e3e', isCrystal: false },
      { pos: [0.2, 2.4, -3.8] as [number, number, number], size: 0.36, color: '#34d399', isCrystal: true },
      ...(!isMobile
        ? [
            { pos: [3.6, -1.6, -2.2] as [number, number, number], size: 0.34, color: '#1c2420', isCrystal: false },
            { pos: [-1.4, 2.1, -4.5] as [number, number, number], size: 0.38, color: '#d4af37', isCrystal: false },
          ]
        : []),
    ],
    [isMobile]
  );

  return (
    <>
      {blocks.map((item, i) => (
        <Float
          key={i}
          speed={1 + (i % 3) * 0.4}
          rotationIntensity={item.isCrystal ? 1.2 : 0.4}
          floatIntensity={0.6}
        >
          <mesh position={item.pos}>
            {item.isCrystal ? (
              <octahedronGeometry args={[item.size, 0]} />
            ) : (
              <boxGeometry args={[item.size, item.size, item.size]} />
            )}
            <meshStandardMaterial
              color={item.color}
              emissive={item.isCrystal ? item.color : '#000000'}
              emissiveIntensity={item.isCrystal ? 1.6 : 0}
              metalness={item.isCrystal ? 0.5 : 0.15}
              roughness={item.isCrystal ? 0.2 : 0.8}
            />
          </mesh>
        </Float>
      ))}
    </>
  );
}

function CameraRig({ mouseParallaxEnabled }: { mouseParallaxEnabled: boolean }) {
  useFrame((state) => {
    const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const scrollFactor = Math.min(scrollY / 900, 1);

    const targetX = mouseParallaxEnabled ? state.pointer.x * 0.65 : 0;
    const targetY =
      (mouseParallaxEnabled ? state.pointer.y * 0.35 : 0) - scrollFactor * 1.4;
    const targetZ = 6.2 + scrollFactor * 1.8;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.05);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.05);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.05);
    state.camera.lookAt(0.4, -0.1, -1.5);
  });
  return null;
}

export function HeroWorldCanvas() {
  const { siteConfig, reducedMotion, isMobile, webglSupported } = useSite();

  const shouldRender3D =
    siteConfig.effects.threeDEnabled && webglSupported && !reducedMotion;

  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      {/* Base Atmospheric Castle Artwork */}
      <Image
        src={siteConfig.backgroundImageUrl || '/images/hero-castle.jpg'}
        alt={`${siteConfig.serverName} Floating Citadel`}
        fill
        priority
        className="object-cover object-center opacity-45 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#040a07]/70 via-[#040a07]/45 to-[#040a07]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#040a07]/90 via-[#040a07]/45 to-transparent" />

      {shouldRender3D && (
        <div className="absolute inset-0">
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.75]}
            camera={{ position: [0, 0.2, 6.2], fov: 48 }}
            gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
          >
            <fogExp2 attach="fog" args={['#040a07', 0.065]} />
            <ambientLight intensity={0.55} color="#a7f3d0" />
            <directionalLight position={[6, 8, 5]} intensity={1.4} color="#fde68a" />
            <directionalLight position={[-6, -2, -4]} intensity={0.6} color="#10b981" />

            <VoxelCastleIsland />
            <FloatingCrystalsAndBlocks isMobile={isMobile} />

            {siteConfig.effects.particlesEnabled && (
              <>
                <Sparkles
                  count={isMobile ? 35 : 90}
                  scale={[12, 7, 8]}
                  size={isMobile ? 2.5 : 3.2}
                  speed={0.35}
                  color="#34d399"
                />
                <Sparkles
                  count={isMobile ? 15 : 40}
                  scale={[10, 6, 6]}
                  size={2.4}
                  speed={0.25}
                  color="#f5d061"
                />
              </>
            )}

            <CameraRig mouseParallaxEnabled={siteConfig.effects.mouseParallaxEnabled} />
          </Canvas>
        </div>
      )}
    </div>
  );
}
