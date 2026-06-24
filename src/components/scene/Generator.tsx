import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Cloud, Sky } from '@react-three/drei';

export function Generator({ intensity }: { intensity: number }) {
  const rotorRef = useRef<THREE.Group>(null);
  const bladesRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const count = 400;
  const dummy = new THREE.Object3D();

  useFrame((state) => {
     const speed = intensity * 1.5;
     if (rotorRef.current) {
         rotorRef.current.rotation.z += state.clock.getDelta() * speed;
     }
     if (bladesRef.current) {
         bladesRef.current.rotation.z += state.clock.getDelta() * speed;
     }

     if (particlesRef.current && intensity > 0) {
        const time = state.clock.elapsedTime * speed;
        for (let i = 0; i < count; i++) {
           // Flowing electricity out of the generator and down the tower
           const phase = (time + i*0.01) % 1;
           const path = Math.floor(i / 100);
           
           let x, y, z;
           
           if (path === 0) {
               // Inside generator coil ring
               const angle = (time + i*0.1) % (Math.PI*2);
               const r = 2.5 + Math.sin(i)*0.2;
               x = Math.cos(angle)*r;
               y = Math.sin(angle)*r;
               z = (i%10 - 5)*0.5;
           } else {
               // Traveling down the back and down the tower pillar
               x = Math.sin(i) * 0.5;
               y = Math.cos(i) * 0.5 - (phase * 15);
               z = -5 - (path * 0.2);
           }

           dummy.position.set(x, y, z);
           const scale = intensity * 0.1 * (1 - phase*0.5);
           dummy.scale.set(scale, scale, scale);
           dummy.updateMatrix();
           particlesRef.current.setMatrixAt(i, dummy.matrix);
        }
        particlesRef.current.instanceMatrix.needsUpdate = true;
     }
  });

  return (
    <group rotation={[Math.PI/12, -Math.PI/6, 0]}>
       
       {/* Real World Environment Context */}
       {/* Sky & Clouds */}
       <Sky distance={450000} sunPosition={[0, 1, 0]} inclination={0} azimuth={0.25} />
       <Cloud position={[-10, 10, -20]} speed={0.2} opacity={0.5} />
       <Cloud position={[10, 5, -30]} speed={0.2} opacity={0.5} />
       <Cloud position={[0, -5, -40]} speed={0.2} opacity={0.4} />

       {/* Ground / Grass field */}
       <mesh position={[0, -20, 0]} rotation={[-Math.PI/2, 0, 0]}>
           <planeGeometry args={[200, 200]} />
           <meshPhysicalMaterial color="#27ae60" roughness={1.0} />
       </mesh>

       {/* Secondary Wind Turbines in the background */}
       <group position={[-20, 0, -30]} scale={0.5}>
           <mesh position={[0, -20, -5]}><cylinderGeometry args={[1.5, 2, 40, 16]} /><meshPhysicalMaterial color="#bdc3c7" /></mesh>
           <mesh position={[0, 2, 4]}><cylinderGeometry args={[1, 1, 2, 32]} rotation={[Math.PI/2, 0, 0]}/><meshPhysicalMaterial color="#fff" /></mesh>
           {[0, 1, 2].map((i) => (
               <mesh key={i} rotation={[0, 0, i * Math.PI*2/3]} position={[0, 5, 4.5]}>
                   <boxGeometry args={[0.5, 15, 0.1]} />
                   <meshPhysicalMaterial color="#ecf0f1" />
               </mesh>
           ))}
       </group>

       {/* Wind Turbine Context - Nacelle */}
       <group position={[0, -1, -3]}>
           <mesh>
               <boxGeometry args={[4, 5, 12]} />
               <meshPhysicalMaterial color="#ecf0f1" transmission={0.9} roughness={0.2} transparent opacity={0.3} thickness={1} clearcoat={1.0}/>
           </mesh>
       </group>
       
       {/* Wind Turbine Context - Tower pole (going down to the ground) */}
       <mesh position={[0, -10, -5]}>
           <cylinderGeometry args={[1.5, 2, 20, 16]} />
           <meshPhysicalMaterial color="#bdc3c7" roughness={0.6} />
       </mesh>

       {/* Wind Turbine Blades */}
       <group position={[0, 0, 4]}>
           <mesh>
              <cylinderGeometry args={[1, 1, 2, 32]} rotation={[Math.PI/2, 0, 0]}/>
              <meshPhysicalMaterial color="#fff" />
           </mesh>
           <group ref={bladesRef}>
               {/* Nose cone */}
               <mesh position={[0,0,1.5]} rotation={[Math.PI/2, 0, 0]}>
                  <cylinderGeometry args={[0.1, 1, 1, 32]} />
                  <meshPhysicalMaterial color="#ecf0f1" roughness={0.4} />
               </mesh>
               {/* 3 Blades */}
               {[0, 1, 2].map((i) => (
                   <mesh key={i} rotation={[0, 0, i * Math.PI*2/3]} position={[0, 7, 0.5]}>
                       <boxGeometry args={[0.5, 14, 0.1]} />
                       <meshPhysicalMaterial color="#ecf0f1" roughness={0.6}/>
                   </mesh>
               ))}
           </group>
       </group>

       {/* Generator Core (Main focus) */}
       <group scale={0.8} position={[0, 0, 0]}>
           <mesh>
              <cylinderGeometry args={[3, 3, 4, 32, 1, true]} />
              <meshPhysicalMaterial color="#2c3e50" metalness={0.9} roughness={0.4} clearcoat={0.2} transparent opacity={0.4} side={THREE.DoubleSide} />
           </mesh>
           
           <group ref={rotorRef}>
              {/* Massive Magnets rotating */}
              <mesh position={[0,1.5,0]}>
                 <boxGeometry args={[1.5,2,3.5]} />
                 <meshPhysicalMaterial color="#c0392b" metalness={0.5} roughness={0.2} />
              </mesh>
              <mesh position={[0,-1.5,0]}>
                 <boxGeometry args={[1.5,2,3.5]} />
                 <meshPhysicalMaterial color="#2980b9" metalness={0.5} roughness={0.2} />
              </mesh>
              {/* Shaft */}
              <mesh rotation={[Math.PI/2,0,0]}>
                 <cylinderGeometry args={[0.4, 0.4, 8, 16]} />
                 <meshPhysicalMaterial color="#7f8c8d" metalness={0.8} roughness={0.4} />
              </mesh>
           </group>
           
           {/* Coils (Stator) extracting power */}
           <mesh position={[0, 0, 0]} rotation={[0,0,0]}>
               <torusGeometry args={[2.5, 0.6, 16, 64]} />
               <meshPhysicalMaterial color="#e67e22" roughness={0.2} metalness={1} wireframe={intensity > 5} />
           </mesh>
           <mesh position={[0, 0, 1.5]} rotation={[0,0,0]}>
               <torusGeometry args={[2.5, 0.4, 16, 64]} />
               <meshPhysicalMaterial color="#e67e22" roughness={0.2} metalness={1} />
           </mesh>
           <mesh position={[0, 0, -1.5]} rotation={[0,0,0]}>
               <torusGeometry args={[2.5, 0.4, 16, 64]} />
               <meshPhysicalMaterial color="#e67e22" roughness={0.2} metalness={1} />
           </mesh>
       </group>

       {/* Electrical Power Flow visualizer */}
       <instancedMesh ref={particlesRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshBasicMaterial color={[0, 4, 0]} toneMapped={false} transparent opacity={0.8} blending={THREE.AdditiveBlending} />
      </instancedMesh>
    </group>
  );
}
