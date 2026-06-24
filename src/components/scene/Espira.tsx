import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Trail } from '@react-three/drei';

export function Espira({ intensity }: { intensity: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = new THREE.Object3D();
  
  const numParticles = 400; // Field line particles

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
    
    if (particlesRef.current && intensity > 0) {
      const time = state.clock.elapsedTime * (intensity * 0.5);
      
      for (let i = 0; i < numParticles; i++) {
        // Distribute particles to form magnetic field lines
        // A simple approximation of dipole-like field around a loop
        const angle = (i / numParticles) * Math.PI * 2;
        const radius = 2 + Math.sin(time + i) * 1.5;
        
        // Toroidal mapping for field lines
        const u = angle;
        const v = (time * 2 + (i % 20) * 0.5) % (Math.PI * 2);
        
        const r = 1 + radius * Math.cos(v);
        const x = r * Math.cos(u);
        const y = radius * Math.sin(v) * 2;
        const z = r * Math.sin(u);

        dummy.position.set(x, y, z);
        const scale = Math.min(1, intensity * 0.2);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        particlesRef.current.setMatrixAt(i, dummy.matrix);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    } else if (particlesRef.current && intensity === 0) {
      for (let i = 0; i < numParticles; i++) {
        dummy.scale.set(0,0,0);
        dummy.updateMatrix();
        particlesRef.current.setMatrixAt(i, dummy.matrix);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* The Copper Wire (Espira) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3, 0.2, 16, 100]} />
        <meshPhysicalMaterial color="#e59866" metalness={1} roughness={0.2} clearcoat={1.0} clearcoatRoughness={0.1} />
      </mesh>

      {/* Glow effect on the wire based on intensity */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
         <torusGeometry args={[3, 0.25, 16, 100]} />
         <meshBasicMaterial color={[0, 2, 4]} toneMapped={false} transparent opacity={intensity > 0 ? 0.3 + (intensity*0.05) : 0} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Field Lines (Particles) */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, numParticles]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshBasicMaterial color={[0, 2, 4]} toneMapped={false} transparent opacity={0.8} />
      </instancedMesh>
    </group>
  );
}
