import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function WirelessCharger({ intensity }: { intensity: number }) {
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const ringRef = useRef<THREE.Group>(null);
  const count = 300;
  const dummy = new THREE.Object3D();

  useFrame((state) => {
     if (particlesRef.current && intensity > 0) {
        const time = state.clock.elapsedTime * intensity;
        for (let i = 0; i < count; i++) {
           const phase = (time * 0.5 + i/count) % 1; 
           const radius = (i%10)*0.2 + 0.3;
           const angle = i * 0.5;
           
           const x = Math.cos(angle + time) * radius;
           const z = Math.sin(angle + time) * radius;
           const y = phase * 2; 

           dummy.position.set(x, y - 1, z);
           const scale = intensity * 0.1 * Math.sin(phase * Math.PI); 
           dummy.scale.set(scale, scale, scale);
           dummy.updateMatrix();
           particlesRef.current.setMatrixAt(i, dummy.matrix);
        }
        particlesRef.current.instanceMatrix.needsUpdate = true;
     }

     if (ringRef.current && intensity > 2) {
         ringRef.current.rotation.y += state.clock.getDelta() * 2;
     }
  });

  return (
    <group rotation={[Math.PI/12, 0, 0]}>
       {/* Base / Desk surface */}
       <mesh position={[0,-1.3,0]}>
          <boxGeometry args={[12, 0.2, 12]} />
          <meshPhysicalMaterial color="#34495e" roughness={0.8} />
       </mesh>
       
       {/* Charger pad */}
       <mesh position={[0,-1,0]}>
          <cylinderGeometry args={[2, 2.2, 0.2, 32]} />
          <meshPhysicalMaterial color="#1a1a1a" roughness={0.2} metalness={0.8} clearcoat={1.0}/>
       </mesh>
       <mesh position={[0,-0.89,0]}>
          <cylinderGeometry args={[1.8, 1.8, 0.05, 32]} />
          <meshBasicMaterial color="#000" />
       </mesh>
       
       {/* Transmitter Coil (Inside Charger) */}
       <mesh position={[0,-0.85,0]} rotation={[Math.PI/2, 0, 0]}>
          <torusGeometry args={[1.2, 0.1, 16, 64]} />
          <meshPhysicalMaterial color="#e67e22" metalness={1} wireframe={intensity > 5} />
       </mesh>

       {/* Phone Hovering */}
       <group position={[0,0.5,0]}>
           {/* Translucent Phone Shell */}
           <mesh>
              <boxGeometry args={[3, 0.2, 6]} />
              <meshPhysicalMaterial color="#ecf0f1" transmission={0.9} roughness={0.1} thickness={1} transparent opacity={0.3} clearcoat={1.0} />
           </mesh>
           {/* Phone internal chassis Frame */}
           <mesh>
              <boxGeometry args={[2.9, 0.1, 5.9]} />
              <meshPhysicalMaterial color="#34495e" roughness={0.8} wireframe transparent opacity={0.2}/>
           </mesh>
           
           {/* Screen Glow (Charging Indicator) */}
           <group position={[0, 0.11, 0]}>
              <mesh>
                  <boxGeometry args={[2.8, 0.01, 5.8]} />
                  <meshBasicMaterial color="#000" transparent opacity={0.8} />
              </mesh>
              
              {/* Charging UI Ring */}
              {intensity > 2 && (
                 <group ref={ringRef} rotation={[Math.PI/2, 0, 0]}>
                    <mesh>
                       <torusGeometry args={[0.5, 0.05, 16, 32, Math.PI * 1.5]} />
                       <meshBasicMaterial color={[0, 2, 0]} toneMapped={false} />
                    </mesh>
                 </group>
              )}
           </group>

           {/* Receiver Coil (Visible inside translucent shell) */}
           <mesh position={[0,-0.05,0]} rotation={[Math.PI/2, 0, 0]}>
              <torusGeometry args={[1.2, 0.1, 16, 64]} />
              <meshPhysicalMaterial color="#f39c12" metalness={1} roughness={0.3}/>
           </mesh>
       </group>       

       <instancedMesh ref={particlesRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial color={[0, 4, 1]} toneMapped={false} transparent opacity={0.8} blending={THREE.AdditiveBlending} />
      </instancedMesh>
    </group>
  );
}
