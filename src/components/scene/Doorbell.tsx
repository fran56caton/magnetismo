import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Doorbell({ intensity }: { intensity: number }) {
  const strikerRef = useRef<THREE.Group>(null);
  const bellRef = useRef<THREE.Group>(null);
  const handRef = useRef<THREE.Group>(null);
  const [pulse, setPulse] = useState(0);

  useFrame((state) => {
    // Oscillation for the striker
    let targetX = 0;
    if (intensity > 2) {
      const hitting = Math.sin(state.clock.elapsedTime * 40) > 0.5;
      targetX = hitting ? 1.4 : 0.5;
      if (hitting) setPulse(1); else setPulse(prev => Math.max(0, prev - 0.1));
    } else {
        setPulse(0);
    }
    
    if (strikerRef.current) {
        strikerRef.current.position.x += (targetX - strikerRef.current.position.x) * 0.4;
    }
    
    // Hand approaching when intensity increases
    if (handRef.current) {
        const handZ = intensity > 2 ? 0.6 : 3.5; 
        handRef.current.position.z += (handZ - handRef.current.position.z) * 0.1;
    }
    
    if (bellRef.current) {
        if (targetX > 1.2) {
            bellRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 100) * 0.05;
        } else {
            bellRef.current.rotation.z = 0;
        }
    }
  });

  return (
    <group rotation={[0, -Math.PI/6, 0]}>
      {/* House Front Wall */}
      <mesh position={[0, -2, -1]}>
         <boxGeometry args={[12, 10, 0.5]} />
         <meshPhysicalMaterial color="#bdc3c7" roughness={0.8} />
      </mesh>
      
      {/* House Door */}
      <mesh position={[-3, -2, -0.7]}>
         <boxGeometry args={[4, 8, 0.2]} />
         <meshPhysicalMaterial color="#8e44ad" roughness={0.4} clearcoat={0.5} />
      </mesh>

      {/* Door Handle */}
      <mesh position={[-1.5, -2, -0.4]}>
         <cylinderGeometry args={[0.1, 0.1, 1]} />
         <meshPhysicalMaterial color="#2c3e50" roughness={0.2} metalness={0.8}/>
      </mesh>

      {/* Doorbell mechanism exposed on the wall */}
      <group position={[2, 0, 0]}>
          {/* Box backplate */}
          <mesh position={[1, 0, -0.4]}>
             <boxGeometry args={[5, 4, 0.2]} />
             <meshPhysicalMaterial color="#34495e" roughness={0.8} />
          </mesh>

          {/* Solenoid Block */}
          <mesh position={[-1, 0, 0]}>
            <boxGeometry args={[2, 1.5, 1.5]} />
            <meshPhysicalMaterial color="#2c3e50" metalness={0.7} roughness={0.4} />
          </mesh>

          <mesh position={[-1, 0, 0]} rotation={[0, 0, Math.PI/2]}>
              <cylinderGeometry args={[0.5, 0.5, 2.2, 32]} />
              <meshPhysicalMaterial color="#d35400" metalness={0.9} roughness={0.3} wireframe={intensity > 5} />
          </mesh>

          {/* Moving Striker/Hammer */}
          <group ref={strikerRef} position={[0, 0, 0]}>
              {/* Rod */}
              <mesh rotation={[0, 0, Math.PI/2]}>
                  <cylinderGeometry args={[0.1, 0.1, 3, 16]} />
                  <meshPhysicalMaterial color="#bdc3c7" metalness={1.0} roughness={0.2} />
              </mesh>
              {/* Hammer Head */}
              <mesh position={[1, 0, 0]}>
                  <sphereGeometry args={[0.3, 16, 16]} />
                  <meshPhysicalMaterial color="#95a5a6" metalness={1.0} roughness={0.3} />
              </mesh>
          </group>

          {/* The Bell / Dome */}
          <group ref={bellRef} position={[2.8, 0, 0]}>
            <mesh rotation={[0, 0, Math.PI/2]}>
                <sphereGeometry args={[1.5, 32, 32, 0, Math.PI, 0, Math.PI]} />
                <meshPhysicalMaterial color="#f1c40f" metalness={1} roughness={0.1} clearcoat={1.0} />
            </mesh>
            
            {/* Soundwave Ripple Effect */}
            <mesh rotation={[0, Math.PI/2, 0]}>
                <torusGeometry args={[1.5 + pulse * 2, 0.05, 16, 64]} />
                <meshBasicMaterial color={[4, 4, 0]} toneMapped={false} transparent opacity={pulse * 0.5} />
            </mesh>
            <mesh rotation={[0, Math.PI/2, 0]}>
                <torusGeometry args={[1.5 + pulse * 4, 0.02, 16, 64]} />
                <meshBasicMaterial color={[4, 4, 0]} toneMapped={false} transparent opacity={pulse * 0.2} />
            </mesh>
          </group>

          {/* Magnetic Spark/Effect around solenoid */}
          {intensity > 0 && (
              <mesh position={[-1, 0, 0]}>
                  <sphereGeometry args={[1.2, 16, 16]} />
                  <meshBasicMaterial color={[0, 2, 4]} toneMapped={false} transparent opacity={0.1 + intensity*0.01} blending={THREE.AdditiveBlending} />
              </mesh>
          )}

          {/* Push Button on top representing user input */}
          <group position={[-1, -2, 0.5]}>
             <mesh position={[0,0,-0.5]}>
                 <boxGeometry args={[1, 1.5, 0.2]} />
                 <meshPhysicalMaterial color="#222" roughness={0.8} />
             </mesh>
             <mesh position={[0, 0, -0.4]}>
                <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} rotation={[Math.PI/2, 0, 0]} />
                <meshPhysicalMaterial color={intensity > 2 ? "#e74c3c" : "#bdc3c7"} roughness={0.5} />
             </mesh>
          </group>
          
          {/* Avatar Person simulating pressing the button */}
          <group ref={handRef} position={[-2, -3.5, 3.5]} rotation={[0, 0, 0]}>
             {/* Torso */}
             <mesh position={[0, -2, 0]}>
                <boxGeometry args={[3, 4, 1.5]} />
                <meshPhysicalMaterial color="#2980b9" roughness={0.7} />
             </mesh>
             {/* Head */}
             <mesh position={[0, 1, 0]}>
                <sphereGeometry args={[1, 32, 32]} />
                <meshPhysicalMaterial color="#f1c27d" roughness={0.6} />
             </mesh>
             {/* Arm reaching out to press button */}
             <group position={[1.5, -0.5, 0]} rotation={[Math.PI/2.5, -Math.PI/8, 0]}>
                 <mesh position={[0, 1.5, 0]}>
                    <cylinderGeometry args={[0.3, 0.25, 3, 16]} />
                    <meshPhysicalMaterial color="#2980b9" roughness={0.7} />
                 </mesh>
                 {/* Hand/Finger */}
                 <mesh position={[0, 3, 0]}>
                    <capsuleGeometry args={[0.2, 0.6, 16, 16]} />
                    <meshPhysicalMaterial color="#f1c27d" roughness={0.6} />
                 </mesh>
             </group>
          </group>
      </group>
    </group>
  );
}
