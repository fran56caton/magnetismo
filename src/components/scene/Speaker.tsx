import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Speaker({ intensity }: { intensity: number }) {
  const coneRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const count = 300;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Audio handling
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio instance
    audioRef.current = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
    audioRef.current.loop = true;
    audioRef.current.volume = 0;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
     if (audioRef.current) {
        if (intensity > 0) {
           if (audioRef.current.paused) {
               audioRef.current.play().catch(e => console.log('Audio play blocked:', e));
           }
           audioRef.current.volume = Math.min(1, intensity / 10);
        } else {
           audioRef.current.pause();
        }
     }
  }, [intensity]);

  useFrame((state) => {
     if (coneRef.current && intensity > 0) {
         // modulate cone based on sine waves simulating audio frequency
         const time = state.clock.elapsedTime;
         const subBass = Math.sin(time * 30);
         const midFreq = Math.sin(time * 120) * 0.5;
         coneRef.current.position.z = (subBass + midFreq) * (intensity * 0.05);
     }

     if (particlesRef.current && intensity > 0) {
        const time = state.clock.elapsedTime * intensity;
        for (let i = 0; i < count; i++) {
           const angle = i * 0.5;
           const r = 1 + (i % 5) * 0.5;
           const phase = (time + i*0.02) % 1;
           // Particles move outward to simulate soundwaves
           const z = (phase * 15); 
           
           dummy.position.set(Math.cos(angle)*r * (1 + phase*2), Math.sin(angle)*r * (1 + phase*2), z);
           const scale = Math.min(1.5, intensity * 0.1) * (1 - phase);
           dummy.scale.set(scale, scale, scale);
           dummy.updateMatrix();
           particlesRef.current.setMatrixAt(i, dummy.matrix);
        }
        particlesRef.current.instanceMatrix.needsUpdate = true;
     }
  });

  return (
    <group rotation={[0, Math.PI/4, 0]}>
       
       {/* Modern Transparent Speaker Cabinet */}
       <group position={[0,-1,-1]}>
           {/* Main Glass/Acrylic Box */}
           <mesh>
              <boxGeometry args={[8, 10, 6]} />
              <meshPhysicalMaterial color="#ecf0f1" transmission={0.95} roughness={0.05} thickness={2} transparent opacity={0.3} clearcoat={1.0}/>
           </mesh>
           {/* Inner structure/bracing */}
           <mesh>
              <boxGeometry args={[7.8, 9.8, 5.8]} />
              <meshPhysicalMaterial color="#34495e" wireframe transparent opacity={0.1}/>
           </mesh>
           {/* Rubber Feet */}
           {[ {x: 3.5, z: 2.5}, {x: -3.5, z: 2.5}, {x: 3.5, z: -2.5}, {x: -3.5, z: -2.5} ].map((pos, idx) => (
             <mesh key={idx} position={[pos.x, -5.2, pos.z]}>
                 <cylinderGeometry args={[0.4, 0.3, 0.4, 32]} />
                 <meshPhysicalMaterial color="#111" roughness={0.9} />
             </mesh>
           ))}
       </group>

       <group position={[0,0,-0.5]}>
           {/* Magnet assembly */}
           <mesh position={[0,0,-2]} rotation={[Math.PI/2,0,0]}>
              <cylinderGeometry args={[2, 2, 1.5, 32]} />
              <meshPhysicalMaterial color="#222" roughness={0.3} metalness={0.9} />
           </mesh>

           {/* Voice Coil & Suspension (Spider) */}
           <group ref={coneRef}>
              <mesh position={[0,0,-1]} rotation={[Math.PI/2,0,0]}>
                 <cylinderGeometry args={[0.8, 0.8, 1.5, 32]} />
                 <meshPhysicalMaterial color="#e67e22" roughness={0.2} metalness={1} wireframe={intensity > 5} />
              </mesh>
              {/* Spider (yellowish suspension) */}
              <mesh position={[0,0,-0.5]} rotation={[Math.PI/2,0,0]}>
                 <torusGeometry args={[1.5, 0.4, 16, 64]} />
                 <meshPhysicalMaterial color="#f1c40f" roughness={0.8} />
              </mesh>
              
              {/* Cone */}
              <mesh position={[0,0,0.5]} rotation={[Math.PI/2,0,0]}>
                 <coneGeometry args={[3, 2, 64]} openEnded />
                 <meshPhysicalMaterial color="#2c3e50" roughness={0.9} side={THREE.DoubleSide}/>
              </mesh>
              {/* Dust Cap */}
              <mesh position={[0,0,1]} rotation={[Math.PI/2,0,0]}>
                 <sphereGeometry args={[0.8, 32, 16, 0, Math.PI, 0, Math.PI]} />
                 <meshPhysicalMaterial color="#1a1a1a" roughness={0.9} />
              </mesh>
           </group>
       </group>

       {/* Sound waves emitted by magnetic field pushing the cone */}
       <instancedMesh ref={particlesRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color={[0, 3, 4]} toneMapped={false} transparent opacity={0.6} blending={THREE.AdditiveBlending} />
      </instancedMesh>
    </group>
  );
}
