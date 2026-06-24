import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Transformer({ intensity }: { intensity: number }) {
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const count = 400;
  const dummy = new THREE.Object3D();

  useFrame((state) => {
     if (particlesRef.current && intensity > 0) {
        const time = state.clock.elapsedTime * intensity;
        for (let i = 0; i < count; i++) {
           const phase = (time + i*0.01) % (Math.PI*2);
           let x, y, z;
           const t = (time * 0.5 + i/count) % 1;
           const w = 5, h = 5;
           if (t < 0.25) { x = w/2; y = (t/0.25)*h - h/2; z = 0; }
           else if (t < 0.5) { y = h/2; x = w/2 - ((t-0.25)/0.25)*w; z = 0; }
           else if (t < 0.75) { x = -w/2; y = h/2 - ((t-0.5)/0.25)*h; z = 0; }
           else { y = -h/2; x = -w/2 + ((t-0.75)/0.25)*w; z = 0; }

           const jitter = (Math.random() - 0.5) * 0.5;

           dummy.position.set(x, y, z + jitter);
           const scale = intensity * 0.1;
           dummy.scale.set(scale, scale, scale);
           dummy.updateMatrix();
           particlesRef.current.setMatrixAt(i, dummy.matrix);
        }
        particlesRef.current.instanceMatrix.needsUpdate = true;
     }
  });

  return (
    <group rotation={[0, -Math.PI/6, 0]}>
       
       {/* Street Context Ground */}
       <mesh position={[0, -18, 0]} rotation={[-Math.PI/2, 0, 0]}>
           <planeGeometry args={[100, 100]} />
           <meshPhysicalMaterial color="#333" roughness={0.9} />
       </mesh>
       
       <mesh position={[0, -17.9, 0]} rotation={[-Math.PI/2, 0, 0]}>
           <planeGeometry args={[2, 100]} />
           <meshPhysicalMaterial color="#ecf0f1" roughness={0.9} transparent opacity={0.6}/>
       </mesh>

       {/* Context: Wooden Power Pole 1 (Main) */}
       <group position={[-6, -6, -2]}>
          <mesh position={[0, -6, 0]}>
              <cylinderGeometry args={[0.8, 1, 24, 16]} />
              <meshPhysicalMaterial color="#5c4033" roughness={0.9} />
          </mesh>
          {/* Crossbars */}
          <mesh position={[0, 4, 0]} rotation={[0, 0, Math.PI/2]}>
              <boxGeometry args={[0.5, 8, 0.5]} />
              <meshPhysicalMaterial color="#3e2723" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2, 0]} rotation={[0, 0, Math.PI/2]}>
              <boxGeometry args={[0.5, 6, 0.5]} />
              <meshPhysicalMaterial color="#3e2723" roughness={0.9} />
          </mesh>
          {/* Ceramic Insulators */}
          {[-3, 0, 3].map((pos, i) => (
              <mesh key={i} position={[pos, 4.5, 0]}>
                  <cylinderGeometry args={[0.2, 0.2, 0.6, 8]} />
                  <meshPhysicalMaterial color="#ecf0f1" roughness={0.1} clearcoat={1.0} />
              </mesh>
          ))}
          {/* Bracket for transformer */}
          <mesh position={[2, -1, 0]}>
             <boxGeometry args={[4, 0.2, 3]} />
             <meshPhysicalMaterial color="#7f8c8d" metalness={0.8} />
          </mesh>

          {/* Outer metal bucket of the transformer */}
          <group position={[4, 0, 0]}>
              <mesh>
                 <cylinderGeometry args={[2.5, 2.5, 6, 32]} />
                 <meshPhysicalMaterial color="#95a5a6" metalness={0.6} roughness={0.4} transmission={0.9} transparent opacity={0.3} thickness={1} />
              </mesh>
              <mesh position={[0, 3.5, 0]}>
                 <cylinderGeometry args={[0.5, 0.5, 1, 16]} />
                 <meshPhysicalMaterial color="#ecf0f1" roughness={0.1} clearcoat={1.0} />
              </mesh>
              {/* Inner Iron Core & Coils (The actual simulation) */}
              <group scale={0.6} position={[0, 0, 0]}>
                  {/* Iron Core */}
                  <mesh>
                     <boxGeometry args={[5, 5, 1]} />
                     <meshPhysicalMaterial color="#34495e" roughness={0.4} metalness={0.8} />
                  </mesh>
                  {/* Primary Coil */}
                  <mesh position={[-2.5, 0, 0]}>
                     <cylinderGeometry args={[1, 1, 3.5, 32]} />
                     <meshPhysicalMaterial color="#d35400" roughness={0.2} metalness={1} wireframe={intensity > 5} />
                  </mesh>
                  {/* Secondary Coil */}
                  <mesh position={[2.5, 0, 0]}>
                     <cylinderGeometry args={[1, 1, 3.5, 32]} />
                     <meshPhysicalMaterial color="#f39c12" roughness={0.2} metalness={1} wireframe={intensity > 5} />
                  </mesh>

                  <instancedMesh ref={particlesRef} args={[undefined, undefined, count]}>
                   <sphereGeometry args={[0.06, 8, 8]} />
                   <meshBasicMaterial color={[2, 0, 4]} toneMapped={false} transparent opacity={0.8} blending={THREE.AdditiveBlending} />
                 </instancedMesh>
              </group>
          </group>

          {/* Power lines going away */}
          {[-3, 0, 3].map((pos, i) => (
             <mesh key={i} position={[pos, 4.5, 20]} rotation={[Math.PI/2, 0, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 40]} />
                <meshPhysicalMaterial color="#111" />
             </mesh>
          ))}
          {[-3, 0, 3].map((pos, i) => (
             <mesh key={i} position={[pos, 4.5, -20]} rotation={[Math.PI/2, 0, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 40]} />
                <meshPhysicalMaterial color="#111" />
             </mesh>
          ))}
       </group>

       {/* Context: Wooden Power Pole 2 (Far Away) */}
       <group position={[-6, -6, 28]}>
          <mesh position={[0, -6, 0]}>
              <cylinderGeometry args={[0.8, 1, 24, 16]} />
              <meshPhysicalMaterial color="#5c4033" roughness={0.9} />
          </mesh>
          {/* Crossbars */}
          <mesh position={[0, 4, 0]} rotation={[0, 0, Math.PI/2]}>
              <boxGeometry args={[0.5, 8, 0.5]} />
              <meshPhysicalMaterial color="#3e2723" roughness={0.9} />
          </mesh>
          {/* Small Transformer */}
          <mesh position={[1, 1, 0]}>
             <cylinderGeometry args={[1.5, 1.5, 3, 16]} />
             <meshPhysicalMaterial color="#7f8c8d" />
          </mesh>
       </group>
       
       <group position={[-6, -6, -32]}>
          <mesh position={[0, -6, 0]}>
              <cylinderGeometry args={[0.8, 1, 24, 16]} />
              <meshPhysicalMaterial color="#5c4033" roughness={0.9} />
          </mesh>
          <mesh position={[0, 4, 0]} rotation={[0, 0, Math.PI/2]}>
              <boxGeometry args={[0.5, 8, 0.5]} />
              <meshPhysicalMaterial color="#3e2723" roughness={0.9} />
          </mesh>
       </group>

    </group>
  );
}
