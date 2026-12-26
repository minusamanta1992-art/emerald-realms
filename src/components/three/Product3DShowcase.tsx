'use client';

import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import Image from 'next/image';
import type { CategoryStyleVariant } from '@/types';
import { useSite } from '@/components/providers/SiteProvider';

function RankEmblemMesh({ hovered }: { hovered: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * (hovered ? 1.5 : 0.55);
  });
  return (
    <Float speed={2} floatIntensity={0.3}>
      <group ref={ref}>
        <mesh>
          <octahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#059669"
            emissiveIntensity={1.2}
            metalness={0.4}
            roughness={0.15}
          />
        </mesh>
        <mesh rotation={[Math.PI / 4, 0, Math.PI / 4]}>
          <torusGeometry args={[1.15, 0.07, 12, 32]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
    </Float>
  );
}

function CoinStackMesh({ hovered }: { hovered: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * (hovered ? 1.8 : 0.65);
  });
  return (
    <Float speed={2.2} floatIntensity={0.35}>
      <group ref={ref}>
        {[-0.45, -0.15, 0.15, 0.45].map((y, idx) => (
          <mesh key={idx} position={[idx % 2 === 0 ? -0.12 : 0.12, y, 0]} rotation={[0.15, 0, 0]}>
            <cylinderGeometry args={[0.68, 0.68, 0.16, 24]} />
            <meshStandardMaterial
              color={idx === 2 ? '#10b981' : '#d4af37'}
              emissive={idx === 2 ? '#059669' : '#926c15'}
              emissiveIntensity={0.4}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function CrateChestMesh({ hovered }: { hovered: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * (hovered ? 1.4 : 0.5);
  });
  return (
    <Float speed={1.8} floatIntensity={0.3}>
      <group ref={ref}>
        {/* Chest Body */}
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[1.3, 0.85, 0.95]} />
          <meshStandardMaterial color="#1a221d" metalness={0.4} roughness={0.6} />
        </mesh>
        {/* Gold Trim Band */}
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[1.36, 0.12, 1.01]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Glowing Emerald Core */}
        <mesh position={[0, 0.35, 0]}>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={2}
          />
        </mesh>
      </group>
    </Float>
  );
}

export function Product3DShowcase({
  variant,
  imageUrl,
  alt,
}: {
  variant: CategoryStyleVariant;
  imageUrl: string;
  alt: string;
}) {
  const { siteConfig, reducedMotion, webglSupported } = useSite();
  const [hovered, setHovered] = useState(false);

  const use3D = siteConfig.effects.threeDEnabled && webglSupported && !reducedMotion;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative h-48 w-full overflow-hidden rounded-xl border border-emerald-500/20 bg-[#050e0a]"
    >
      <Image
        src={imageUrl}
        alt={alt}
        fill
        className="object-cover opacity-35 transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050e0a] via-transparent to-transparent" />
      {use3D && (
        <div className="absolute inset-0">
          <Canvas camera={{ position: [0, 0.3, 3.3], fov: 42 }} dpr={[1, 1.5]}>
            <ambientLight intensity={0.8} />
            <directionalLight position={[3, 5, 4]} intensity={1.5} color="#fde68a" />
            <pointLight position={[-3, -2, 3]} intensity={1.5} color="#10b981" />
            {variant === 'ranks' && <RankEmblemMesh hovered={hovered} />}
            {variant === 'coins' && <CoinStackMesh hovered={hovered} />}
            {variant === 'crates' && <CrateChestMesh hovered={hovered} />}
          </Canvas>
        </div>
      )}
    </div>
  );
}
