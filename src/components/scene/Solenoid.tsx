import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Solenoid({ intensity }: { intensity: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const fieldRefs = useRef<THREE.InstancedMesh>(null);
  const count = 600;
  const dummy = new THREE.Object3D();

  // Create solenoid coil geometry
  const coilGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      new Array(200).fill(0).map((_, i) => {
        const t = i / 200;
        const radius = 2;
        const height = 8;
        const turns = 10;
        const angle = turns * Math.PI * 2 * t;
        return new THREE.Vector3(
          Math.cos(angle) * radius,
          (t - 0.5) * height,
          Math.sin(angle) * radius
        );
      })
    );
    return new THREE.TubeGeometry(curve, 300, 0.15, 8, false);
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.2;
    }

    if (fieldRefs.current && intensity > 0) {
      const time = state.clock.elapsedTime * intensity * 0.8;
      
      for (let i = 0; i < count; i++) {
        // Solenoid magnetic field approximation
        // Inside: Straight lines. Outside: loops back.
        const isInside = i % 2 === 0;
        const offset = (i / count);
        
        let x, y, z;
        
        if (isInside) {
            // Straight lines through the center
            const phase = (time + offset * 10) % 1;
            const yPos = (phase - 0.5) * 12;
            const r = (i % 5) * 0.3; // Spread inside
            const angle = i * 0.1;
            x = Math.cos(angle) * r;
            z = Math.sin(angle) * r;
            y = yPos;
        } else {
            // Looping back outside
            const phase = (time + offset * 10) % 1;
            // Draw an ellipse returning back
            const angle = (i % 20) * Math.PI * 2 / 20;
            const loopR = 2.5 + (i % 3);
            const pathAngle = phase * Math.PI - Math.PI/2; // -PI/2 to PI/2
            
            x = Math.cos(angle) * (loopR + Math.cos(pathAngle) * 3);
            z = Math.sin(angle) * (loopR + Math.cos(pathAngle) * 3);
            y = Math.sin(pathAngle) * -8; // Reverse direction outside
        }

        dummy.position.set(x, y, z);
        const scale = Math.min(1, intensity * 0.15);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        fieldRefs.current.setMatrixAt(i, dummy.matrix);
      }
      fieldRefs.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} rotation={[Math.PI / 4, 0, 0]}>
      {/* Solenoid Coil */}
      <mesh geometry={coilGeometry}>
        <meshPhysicalMaterial color="#e59866" metalness={1} roughness={0.2} clearcoat={1.0} clearcoatRoughness={0.1} />
      </mesh>
      
      {/* Energy core / uniform field glow inside */}
      <mesh>
        <cylinderGeometry args={[1.8, 1.8, 8.2, 32]} />
        <meshBasicMaterial 
          color={[0, 4, 2]} 
          toneMapped={false}
          transparent 
          opacity={intensity > 0 ? 0.1 + (intensity * 0.02) : 0} 
          blending={THREE.AdditiveBlending} 
          depthWrite={false}
        />
      </mesh>

      {/* Field Lines (Particles) */}
      <instancedMesh ref={fieldRefs} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color={[0, 4, 2]} toneMapped={false} transparent opacity={0.9} />
      </instancedMesh>
    </group>
  );
}
