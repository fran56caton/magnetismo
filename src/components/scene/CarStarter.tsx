import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function CarStarter({ intensity }: { intensity: number }) {
  const bendixRef = useRef<THREE.Group>(null);
  const motorRef = useRef<THREE.Group>(null);
  const flywheelRef = useRef<THREE.Group>(null);
  const carRef = useRef<THREE.Group>(null);
  const sparksRef = useRef<THREE.InstancedMesh>(null);
  
  const isStarting = intensity > 4;

  const sparkCount = 100;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const [sparkOpacities] = useState(() => new Float32Array(sparkCount));

  useFrame((state) => {
    const targetZ = isStarting ? 1.5 : 0;
    
    if (bendixRef.current) {
        // Solenoid physically pushes gear forward instantly
        bendixRef.current.position.z += (targetZ - bendixRef.current.position.z) * 0.4;
        
        if (bendixRef.current.position.z > 1.2) {
            // Spin rapidly
            bendixRef.current.rotation.z -= state.clock.getDelta() * 50;
            // Flywheel spins too
            if (flywheelRef.current) {
                flywheelRef.current.rotation.z -= state.clock.getDelta() * 10;
            }
        } else {
            if (flywheelRef.current) {
                flywheelRef.current.rotation.z -= state.clock.getDelta() * 0.5;
            }
        }
    }

    if (motorRef.current && isStarting) {
        // Vibrating violently when starting
        motorRef.current.position.x = (Math.random() - 0.5) * 0.05;
        motorRef.current.position.y = (Math.random() - 0.5) * 0.05;
    } else if (motorRef.current) {
        motorRef.current.position.set(0, 0, 0);
    }

    // Sparks simulation
    if (sparksRef.current) {
        for (let i = 0; i < sparkCount; i++) {
           if (isStarting && bendixRef.current && bendixRef.current.position.z > 1.2) {
              if (Math.random() > 0.8) {
                 dummy.position.set(
                    1 + (Math.random() - 0.5) * 2,
                    0 + (Math.random() - 0.5) * 2,
                    1 + (Math.random() - 0.5) * 2
                 );
                 sparkOpacities[i] = 1.0;
                 const scale = Math.random() * 0.3;
                 dummy.scale.set(scale, scale, scale);
              }
           }
           
           if (sparkOpacities[i] > 0) {
              dummy.position.y -= 0.1; // gravity
              sparkOpacities[i] -= 0.05; // fade out
              dummy.scale.multiplyScalar(0.9);
              dummy.updateMatrix();
              sparksRef.current.setMatrixAt(i, dummy.matrix);
           } else {
              dummy.scale.set(0,0,0);
              dummy.updateMatrix();
              sparksRef.current.setMatrixAt(i, dummy.matrix);
           }
        }
        sparksRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group rotation={[Math.PI/16, -Math.PI/4, 0]} scale={0.9}>
      <group ref={carRef} position={[-2, -3, 0]}>
         {/* Car body */}
         <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[14, 2, 6]} />
            <meshPhysicalMaterial color="#3498db" transmission={0.9} roughness={0.1} thickness={2} transparent opacity={0.6} clearcoat={1.0} />
         </mesh>
         <mesh position={[-1, 3, 0]}>
            <boxGeometry args={[6, 1.5, 5.5]} />
            <meshPhysicalMaterial color="#ecf0f1" transmission={0.9} roughness={0.1} thickness={1} transparent opacity={0.4} />
         </mesh>
         {/* Wheels */}
         <mesh position={[4, 0.5, 3]} rotation={[Math.PI/2, 0, 0]}>
             <cylinderGeometry args={[1, 1, 0.8, 32]} />
             <meshPhysicalMaterial color="#222" roughness={0.9} />
         </mesh>
         <mesh position={[4, 0.5, -3]} rotation={[Math.PI/2, 0, 0]}>
             <cylinderGeometry args={[1, 1, 0.8, 32]} />
             <meshPhysicalMaterial color="#222" roughness={0.9} />
         </mesh>
         <mesh position={[-4, 0.5, 3]} rotation={[Math.PI/2, 0, 0]}>
             <cylinderGeometry args={[1, 1, 0.8, 32]} />
             <meshPhysicalMaterial color="#222" roughness={0.9} />
         </mesh>
         <mesh position={[-4, 0.5, -3]} rotation={[Math.PI/2, 0, 0]}>
             <cylinderGeometry args={[1, 1, 0.8, 32]} />
             <meshPhysicalMaterial color="#222" roughness={0.9} />
         </mesh>
         
         <group position={[4, 1.5, 0]}>
             <mesh>
                 <boxGeometry args={[3, 3, 3]} />
                 <meshPhysicalMaterial color="#7f8c8d" roughness={0.6} metalness={0.8} transparent opacity={0.8} />
             </mesh>
             
             <group position={[0, -0.5, -2]} scale={0.4}>
                <group ref={motorRef}>
                  <mesh position={[0, -1, -2]}>
                    <cylinderGeometry args={[1.5, 1.5, 5, 32]} rotation={[Math.PI/2, 0, 0]} />
                    <meshPhysicalMaterial color="#2c3e50" metalness={0.9} roughness={0.5} />
                  </mesh>

                  <group position={[0, 1.2, -1.5]}>
                      <mesh rotation={[Math.PI/2, 0, 0]}>
                        <cylinderGeometry args={[0.8, 0.8, 3, 32]} />
                        <meshPhysicalMaterial color="#2c3e50" metalness={0.8} roughness={0.4} />
                      </mesh>
                      {/* Electromagnetic coil glowing inside */}
                      {intensity > 0 && (
                         <mesh rotation={[Math.PI/2, 0, 0]}>
                            <cylinderGeometry args={[0.85, 0.85, 3.1, 32]} />
                            <meshBasicMaterial color={[5, 1, 0]} toneMapped={false} transparent opacity={intensity * 0.08} blending={THREE.AdditiveBlending} />
                         </mesh>
                      )}
                  </group>

                  <group position={[0, -1, 0]}>
                     <mesh rotation={[Math.PI/2, 0, 0]}>
                         <cylinderGeometry args={[0.4, 0.4, 4, 16]} />
                         <meshPhysicalMaterial color="#bdc3c7" metalness={1.0} roughness={0.2} />
                     </mesh>
                     
                     <group ref={bendixRef} position={[0, 0, 0]}>
                         <mesh rotation={[Math.PI/2, 0, 0]}>
                             <cylinderGeometry args={[0.7, 0.7, 0.8, 12]} />
                             <meshPhysicalMaterial color="#ecf0f1" metalness={1.0} roughness={0.3} clearcoat={1.0} />
                         </mesh>
                         {Array.from({length: 12}).map((_, i) => (
                             <mesh key={i} rotation={[0, 0, i * Math.PI / 6]} position={[0, 0.7, 0]}>
                                <boxGeometry args={[0.2, 0.2, 0.8]} />
                                <meshPhysicalMaterial color="#ecf0f1" metalness={1.0} roughness={0.3} />
                             </mesh>
                         ))}
                     </group>
                  </group>

                  <group position={[2.5, -1, 1.5]}>
                     <group ref={flywheelRef}>
                         <mesh rotation={[Math.PI/2, 0, 0]}>
                            <cylinderGeometry args={[3, 3, 0.5, 64]} />
                            <meshPhysicalMaterial color="#34495e" metalness={0.8} roughness={0.6} />
                         </mesh>
                         {Array.from({length: 64}).map((_, i) => (
                             <mesh key={i} rotation={[0, 0, i * Math.PI / 32]} position={[0, 3, 0]}>
                                <boxGeometry args={[0.2, 0.2, 0.5]} />
                                <meshPhysicalMaterial color="#34495e" metalness={0.8} roughness={0.6} />
                             </mesh>
                         ))}
                     </group>
                     {/* Sparks when grinding */}
                     <instancedMesh ref={sparksRef} args={[undefined, undefined, sparkCount]}>
                        <sphereGeometry args={[0.1, 4, 4]} />
                        <meshBasicMaterial color={[5, 3, 0]} toneMapped={false} />
                     </instancedMesh>
                  </group>
                </group>
             </group>
         </group>
      </group>
    </group>
  );
}
