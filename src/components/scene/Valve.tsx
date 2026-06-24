import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Valve({ intensity }: { intensity: number }) {
  const plungerRef = useRef<THREE.Group>(null);
  const coilRef = useRef<THREE.Group>(null);
  const waterRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const waterCount = 300;

  // The plunger is pulled upward when intensity > 0
  const isOpen = intensity > 2;

  useFrame((state) => {
    // Lerp plunger position with a springy snap
    const targetY = isOpen ? 1.5 : 0;
    if (plungerRef.current) {
      const snapSpd = isOpen ? 0.3 : 0.4;
      plungerRef.current.position.y += (targetY - plungerRef.current.position.y) * snapSpd;
    }

    if (coilRef.current) {
        coilRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }

    if (waterRef.current) {
      const time = state.clock.elapsedTime * 12; // fast flow
      for (let i = 0; i < waterCount; i++) {
        const offset = i / waterCount;
        // If valve is closed, water stops before X=0
        const isFlowing = plungerRef.current ? plungerRef.current.position.y > 1 : false;
        
        let pathX = ((offset * 30 + time) % 30) - 15;
        let pY = 0;
        let pZ = 0;

        const radius = (i % 5) * 0.15;
        const angle = i * 2.5;

        if (!isFlowing && pathX > -0.5) {
            // Water pushes up against the closed valve, creating localized chaos
            pathX = -0.5 - (Math.random() * 0.4);
            pY = Math.sin(angle + time) * radius;
            pZ = Math.cos(angle + time) * radius;
        } else if (isFlowing) {
            // Chaotic flow / turbulence after passing valve
            const turbulence = pathX > 0 ? (pathX * 0.05 * Math.random()) : 0;
            pY = Math.sin(angle) * (radius + turbulence);
            pZ = Math.cos(angle) * (radius + turbulence);
        } else {
            // smooth flow before valve
            pY = Math.sin(angle) * radius;
            pZ = Math.cos(angle) * radius;
        }

        dummy.position.set(pathX, pY, pZ);
        
        const scale = isFlowing ? 1.5 : (pathX < 0 ? 1 : 0);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        waterRef.current.setMatrixAt(i, dummy.matrix);
      }
      waterRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group rotation={[Math.PI/8, -Math.PI/4, 0]}>
      {/* Pipe structure */}
      <mesh position={[-5, 0, 0]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[1, 1, 10, 32]} />
        <meshPhysicalMaterial color="#95a5a6" metalness={0.9} roughness={0.2} transparent opacity={0.6} clearcoat={1.0}/>
      </mesh>
      <mesh position={[5, 0, 0]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[1, 1, 10, 32]} />
        <meshPhysicalMaterial color="#95a5a6" metalness={0.9} roughness={0.2} transparent opacity={0.6} clearcoat={1.0}/>
      </mesh>

      {/* Valve Body */}
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[3.2, 3, 3.2]} />
        <meshPhysicalMaterial color="#34495e" metalness={0.8} roughness={0.3} />
      </mesh>
      
      {/* Flanges */}
      <mesh position={[-1.6, 0, 0]} rotation={[0,0,Math.PI/2]}>
        <cylinderGeometry args={[1.4, 1.4, 0.4, 32]} />
        <meshPhysicalMaterial color="#2c3e50" metalness={0.9} roughness={0.5} />
      </mesh>
      <mesh position={[1.6, 0, 0]} rotation={[0,0,Math.PI/2]}>
        <cylinderGeometry args={[1.4, 1.4, 0.4, 32]} />
        <meshPhysicalMaterial color="#2c3e50" metalness={0.9} roughness={0.5} />
      </mesh>

      {/* Solenoid Assembly on Top */}
      <group position={[0, 2.5, 0]}>
        {/* Coil housing */}
        <mesh ref={coilRef}>
            <cylinderGeometry args={[1.2, 1.2, 3, 32]} />
            <meshPhysicalMaterial color="#c0392b" metalness={0.5} roughness={0.4} clearcoat={0.5} />
        </mesh>
        
        {/* Glow when active */}
        <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[1.3, 1.3, 2.8, 32]} />
            <meshBasicMaterial color={[4, 0, 0]} toneMapped={false} transparent opacity={intensity > 0 ? 0.4 : 0} blending={THREE.AdditiveBlending} />
        </mesh>

        {/* Moving Plunger (Émbolo) */}
        <group ref={plungerRef} position={[0, 0, 0]}>
            <mesh position={[0, -1, 0]}>
                <cylinderGeometry args={[0.4, 0.4, 4, 16]} />
                <meshPhysicalMaterial color="#d35400" metalness={1} roughness={0.2} clearcoat={1.0} />
            </mesh>
            {/* Gate / Seal */}
            <mesh position={[0, -2.5, 0]}>
                <cylinderGeometry args={[0.95, 0.95, 0.4, 32]} />
                <meshPhysicalMaterial color="#111" metalness={0.8} roughness={0.5} />
            </mesh>
        </group>
      </group>

      {/* Water particles */}
      <instancedMesh ref={waterRef} args={[undefined, undefined, waterCount]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshPhysicalMaterial color="#3498db" metalness={0.1} roughness={0.1} transmission={0.9} thickness={1.5} />
      </instancedMesh>
    </group>
  );
}
