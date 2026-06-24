import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function DoorLock({ intensity }: { intensity: number }) {
  const latchRef = useRef<THREE.Group>(null);
  const coilGroupRef = useRef<THREE.Group>(null);
  const doorRef = useRef<THREE.Group>(null);
  const fieldRefs = useRef<THREE.InstancedMesh>(null);
  const count = 200;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // When active, the lock retracts
  const isUnlocked = intensity > 2;

  useFrame((state) => {
    const targetZ = isUnlocked ? 0 : 2; // Retract back
    
    if (latchRef.current) {
        // fast snap retraction, slower spring back
        const speed = isUnlocked ? 0.4 : 0.2;
        latchRef.current.position.x += (targetZ - latchRef.current.position.x) * speed;
    }

    if (doorRef.current) {
        // Door opens inward when latch is retracted
        const doorTargetAngle = isUnlocked ? -Math.PI / 3 : 0;
        doorRef.current.rotation.y += (doorTargetAngle - doorRef.current.rotation.y) * 0.05;
    }

    if (coilGroupRef.current) {
        // Very slow orbiting to see it 3d
        coilGroupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.2;
        coilGroupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.1;
    }

    if (fieldRefs.current && intensity > 0) {
        const time = state.clock.elapsedTime * 10;
        for (let i = 0; i < count; i++) {
            const spread = (i % 20) * 0.1;
            const r = 0.5 + (i % 5) * 0.2;
            const angle = i * 0.5;
            
            const isInside = i % 2 === 0;
            let x, y, z;
            
            if (isInside) {
                // Pulling lines drawing into the coil directly pulling latch
                const phase = (time + i*0.01) % 1;
                x = 2 - (phase * 4); // pull inward
                y = Math.cos(angle) * r;
                z = Math.sin(angle) * r;
            } else {
                x = (i%10) * 0.2 - 1;
                y = Math.cos(angle) * (r + 1);
                z = Math.sin(angle) * (r + 1);
            }

            dummy.position.set(x, y, z);
            const scale = Math.min(1, intensity * 0.1);
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();
            fieldRefs.current.setMatrixAt(i, dummy.matrix);
        }
        fieldRefs.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={coilGroupRef}>
      
      {/* Wall Frame (Static) */}
      <mesh position={[4.5, 0, -0.5]}>
          <boxGeometry args={[1.5, 10, 4]} />
          <meshPhysicalMaterial color="#34495e" />
      </mesh>
      
      {/* Strike Plate on Frame */}
      <mesh position={[3.6, 0, 0]}>
          <boxGeometry args={[0.3, 3, 2]} />
          <meshPhysicalMaterial color="#7f8c8d" metalness={0.8} roughness={0.4} />
      </mesh>

      {/* The Moving Door */}
      <group position={[3.5, 0, -2]}> {/* Hinge point */}
          <group ref={doorRef}>
              <mesh position={[-4.5, 0, 2]}> {/* Door shape shifted left relative to hinge */}
                  <boxGeometry args={[9, 9.8, 0.5]} />
                  <meshPhysicalMaterial color="#8e44ad" roughness={0.4} clearcoat={0.5} />
              </mesh>
              
              {/* Device Main Body mounted on Door */}
              <group position={[-1.5, 0, 0]}>
                  {/* Metal Box Cover */}
                  <mesh position={[0, 0, 1]}>
                    <boxGeometry args={[4.5, 2.5, 2]} />
                    <meshPhysicalMaterial color="#2c3e50" metalness={0.6} roughness={0.5} clearcoat={0.5} transparent opacity={0.6}/>
                  </mesh>

                  {/* The Electric Solenoid Coil inside */}
                  <mesh position={[0.5, 0, 1.2]} rotation={[0, 0, Math.PI/2]}>
                    <cylinderGeometry args={[0.6, 0.6, 3, 32]} />
                    <meshPhysicalMaterial color="#e67e22" metalness={0.9} roughness={0.3} wireframe={intensity > 5} />
                  </mesh>
                  
                  {/* Glowing Field visual container */}
                  {intensity > 0 && (
                     <mesh position={[0.5, 0, 1.2]} rotation={[0, 0, Math.PI/2]}>
                        <cylinderGeometry args={[0.7, 0.7, 3.1, 32]} />
                        <meshBasicMaterial color={[0, 4, 1]} toneMapped={false} transparent opacity={intensity * 0.05} blending={THREE.AdditiveBlending} />
                     </mesh>
                  )}
                  
                  {/* The metallic Latch (Pestillo) */}
                  <group ref={latchRef} position={[2, 0, 1.2]}>
                      <mesh rotation={[0, 0, Math.PI/2]}>
                          <cylinderGeometry args={[0.3, 0.3, 4, 16]} />
                          <meshPhysicalMaterial color="#ecf0f1" metalness={1.0} roughness={0.2} clearcoat={1.0} />
                      </mesh>
                      {/* Angled mechanical tip */}
                      <mesh position={[1.8, 0, 0.2]} rotation={[0, 0, -Math.PI/6]}>
                          <boxGeometry args={[0.6, 0.6, 0.6]} />
                          <meshPhysicalMaterial color="#ecf0f1" metalness={1.0} roughness={0.2} clearcoat={1.0} />
                      </mesh>
                  </group>
                  
                  <instancedMesh ref={fieldRefs} args={[undefined, undefined, count]} position={[0.5, 0, 1.2]}>
                    <sphereGeometry args={[0.05, 8, 8]} />
                    <meshBasicMaterial color={[0, 4, 1]} toneMapped={false} transparent opacity={1.0} blending={THREE.AdditiveBlending} />
                  </instancedMesh>
              </group>
          </group>
      </group>
    </group>
  );
}
