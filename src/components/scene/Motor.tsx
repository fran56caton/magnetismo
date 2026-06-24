import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Motor({ intensity }: { intensity: number }) {
  const rotorRef = useRef<THREE.Group>(null);
  const wheelsRef = useRef<THREE.Group>(null);
  const fieldRefs = useRef<THREE.InstancedMesh>(null);
  const roadLinesRef = useRef<THREE.InstancedMesh>(null);
  const count = 400;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const speed = intensity * 2;
    
    if (rotorRef.current) {
        rotorRef.current.rotation.z -= state.clock.getDelta() * speed * 5;
    }

    if (wheelsRef.current) {
        // Spin wheels on X axis
        const wheelRot = state.clock.getDelta() * speed * 2;
        wheelsRef.current.children.forEach(wheel => {
            wheel.rotation.y += wheelRot; // since they are cylinder rotated to lay flat
        });
    }

    if (roadLinesRef.current && speed > 0) {
        const time = state.clock.elapsedTime * speed;
        for (let i = 0; i < 20; i++) {
           const z = ((i * 4 + time*10) % 80) - 40;
           dummy.position.set((i%2===0 ? -5 : 5), -2.4, z);
           const scale = Math.min(1, speed * 0.2);
           dummy.scale.set(0.1, 0.05, 2 * scale);
           dummy.updateMatrix();
           roadLinesRef.current.setMatrixAt(i, dummy.matrix);
        }
        roadLinesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (fieldRefs.current && intensity > 0) {
        const time = state.clock.elapsedTime * speed;
        
        for (let i = 0; i < count; i++) {
            const phase = (time + i*0.1) % (Math.PI * 2);
            const poleAngle = Math.floor(i / (count / 4)) * (Math.PI / 2);
            const spread = (i % 20) * 0.05 - 0.5;
            
            const startRadius = 3.2;
            const endRadius = 1.6;
            
            const t = ((time * 0.5) + (i % 5)*0.2) % 1;
            const currentRadius = startRadius - (startRadius - endRadius) * t;
            const currentAngle = poleAngle + spread + (time * 0.1);
            
            const x = Math.cos(currentAngle) * currentRadius;
            const y = Math.sin(currentAngle) * currentRadius;
            const z = ((i % 10) / 10 - 0.5) * 6;

            dummy.position.set(x, y, z);
            const scale = Math.min(1.5, intensity * 0.3) * Math.sin(t * Math.PI); 
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();
            fieldRefs.current.setMatrixAt(i, dummy.matrix);
        }
        fieldRefs.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group rotation={[0, -Math.PI / 4, 0]}>
      {/* EV Car Chassis Outline (Context) */}
      <group position={[0, -1, 0]}>
         <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[10, 1.5, 22]} />
            <meshPhysicalMaterial color="#34495e" transmission={0.9} roughness={0.1} thickness={2} transparent opacity={0.3} clearcoat={1} />
         </mesh>
         
         <mesh position={[0, 3.5, -2]}>
            <boxGeometry args={[8, 2.5, 10]} />
            <meshPhysicalMaterial color="#95a5a6" transmission={0.9} roughness={0.1} thickness={1} transparent opacity={0.2} />
         </mesh>

         <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[8, 0.5, 14]} />
            <meshPhysicalMaterial color="#1a1a1a" roughness={0.8} metalness={0.5} />
         </mesh>
         
         <group position={[0, 0.5, 0]}>
             <gridHelper args={[8, 10, '#3498db', '#2980b9']} position={[0, 0.26, 0]} />
         </group>

         <group ref={wheelsRef}>
             {[ {x: 4, z: 8}, {x: -4, z: 8}, {x: 4, z: -8}, {x: -4, z: -8} ].map((pos, idx) => (
                 <group key={idx} position={[pos.x, 0.5, pos.z]} rotation={[0, 0, Math.PI/2]}>
                     <mesh>
                         <cylinderGeometry args={[1.5, 1.5, 1, 32]} />
                         <meshPhysicalMaterial color="#111" roughness={0.9} />
                     </mesh>
                     {/* Rims/Spokes to show rotation */}
                     <mesh rotation={[Math.PI/2, 0, 0]}>
                         <cylinderGeometry args={[1, 1, 1.1, 5]} />
                         <meshPhysicalMaterial color="#bdc3c7" metalness={0.8} roughness={0.2} />
                     </mesh>
                 </group>
             ))}
         </group>
      </group>

      {/* Speed lines passing by underneath simulating movement */}
      <instancedMesh ref={roadLinesRef} args={[undefined, undefined, 20]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#34495e" transparent opacity={0.5} />
      </instancedMesh>

      {/* The Electric Motor (Rear Axle placement) */}
      <group position={[0, 0, -8]} scale={0.4} rotation={[0, Math.PI/2, 0]}>
         
        <mesh>
          <cylinderGeometry args={[4, 4, 8, 32, 1, true]} />
          <meshPhysicalMaterial color="#333" metalness={0.9} roughness={0.4} clearcoat={0.2} transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
        
        {[0, 1, 2, 3].map((pole) => (
           <group key={pole} rotation={[0, 0, pole * Math.PI / 2]}>
              <mesh position={[0, 3.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <boxGeometry args={[1.5, 6, 1]} />
                  <meshPhysicalMaterial color="#e67e22" metalness={1} roughness={0.3} clearcoat={1} clearcoatRoughness={0.2} wireframe={intensity > 8} />
              </mesh>
           </group>
        ))}

        <group ref={rotorRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1.5, 1.5, 8.2, 16]} />
              <meshPhysicalMaterial color="#aab7b8" metalness={1} roughness={0.3} clearcoat={0.5} />
          </mesh>
          
          <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 24, 16]} />
              <meshPhysicalMaterial color="#d0d3d4" metalness={1.0} roughness={0.1} clearcoat={1.0} />
          </mesh>

          {Array.from({length: 12}).map((_, i) => (
               <mesh key={i} rotation={[0, 0, i * Math.PI / 6]} position={[0, 0, 0]}>
                  <boxGeometry args={[3.1, 0.2, 8.3]} />
                  <meshPhysicalMaterial color="#bdc3c7" metalness={0.9} roughness={0.2} />
              </mesh>
          ))}
        </group>

        <instancedMesh ref={fieldRefs} args={[undefined, undefined, count]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshBasicMaterial color={[0, 4, 2]} toneMapped={false} transparent opacity={0.9} blending={THREE.AdditiveBlending} />
        </instancedMesh>

      </group>
    </group>
  );
}
