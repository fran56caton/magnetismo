import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function MRI({ intensity }: { intensity: number }) {
  const fieldRefs = useRef<THREE.InstancedMesh>(null);
  const bedRef = useRef<THREE.Group>(null);
  const groupRef = useRef<THREE.Group>(null);
  const scannerRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  
  const count = 1000;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    // Subtle floaty camera-like motion of the whole setup
    if (groupRef.current) {
        groupRef.current.rotation.y = state.clock.elapsedTime * 0.05 - Math.PI/4;
    }

    if (bedRef.current) {
        // Bed slides in when turned on
        const targetZ = intensity > 2 ? 0 : 4;
        bedRef.current.position.z += (targetZ - bedRef.current.position.z) * 0.05;
    }

    if (scannerRef.current && intensity > 4) {
        // Violent shaking / pulsing based on intensity
        scannerRef.current.position.x = (Math.random() - 0.5) * 0.02 * (intensity/10);
        scannerRef.current.position.y = 1.5 + (Math.random() - 0.5) * 0.02 * (intensity/10);
    } else if (scannerRef.current) {
        scannerRef.current.position.set(0, 1.5, 0);
    }

    if (ringsRef.current && intensity > 0) {
        // gradient coils spinning rapidly indicating changing B field
        ringsRef.current.rotation.z += state.clock.getDelta() * intensity * 5;
    }

    if (fieldRefs.current && intensity > 0) {
      const time = state.clock.elapsedTime * intensity * 0.5;
      
      for (let i = 0; i < count; i++) {
        const offset = i / count;
        
        let x, y, z;
        const isInside = i < count * 0.6; // 60% of particles form uniform field inside
        
        if (isInside) {
            // Strictly parallel lines inside the bore
            const phase = (time + offset * 10) % 1;
            z = (phase - 0.5) * 12; // Along Z axis
            
            const r = Math.sqrt((i % 400) / 400) * 1.8; // Uniform distribution
            const angle = i * 2.39996; // Golden angle
            x = Math.cos(angle) * r;
            y = Math.sin(angle) * r;
        } else {
            // Field lines returning outside
            const phase = (time + offset * 10) % 1;
            const angle = i * 2.39996;
            const loopR = 2.5 + (i % 5) * 0.5;
            const pathAngle = phase * Math.PI - Math.PI/2; 
            
            x = Math.cos(angle) * (loopR + Math.cos(pathAngle) * 4);
            y = Math.sin(angle) * (loopR + Math.cos(pathAngle) * 4);
            z = Math.sin(pathAngle) * -12; 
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
    <group ref={groupRef}>
      {/* Medical Room Context Backdrop */}
      <mesh position={[0, -2, -6]}>
          <boxGeometry args={[20, 10, 0.5]} />
          <meshPhysicalMaterial color="#ecf0f1" roughness={0.9} />
      </mesh>
      <mesh position={[0, -2, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshPhysicalMaterial color="#bdc3c7" roughness={0.2} clearcoat={0.5} />
      </mesh>

      {/* MRI Scanner Outer Body (Donut shape) */}
      <group ref={scannerRef} position={[0, 1.5, 0]}>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[3, 1.5, 64, 128]} />
            <meshPhysicalMaterial color="#ffffff" metalness={0.1} roughness={0.1} clearcoat={1.0} clearcoatRoughness={0.05} />
          </mesh>
          <mesh position={[0, -2, 0]}>
             <boxGeometry args={[4.5, 4, 3]} />
             <meshPhysicalMaterial color="#ffffff" metalness={0.1} roughness={0.1} clearcoat={1.0} />
          </mesh>
          
          {/* Inner Rotating Rings (Gradient Coils Visualizer) */}
          <group ref={ringsRef}>
             {Array.from({length: 4}).map((_, i) => (
                 <mesh key={i} rotation={[0, 0, i * Math.PI/4]}>
                    <torusGeometry args={[1.6, 0.05, 16, 64]} />
                    <meshBasicMaterial color={[intensity, intensity*0.5, 0]} toneMapped={false} />
                 </mesh>
             ))}
          </group>

          {/* Superconducting Coil inside */}
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[3, 1.2, 32, 64]} />
            <meshPhysicalMaterial color="#c0392b" metalness={0.9} roughness={0.2} wireframe={intensity > 7} transparent opacity={intensity > 7 ? 0.3 : 0} />
          </mesh>

          {/* Extreme Magnetic Field Particles */}
          <instancedMesh ref={fieldRefs} args={[undefined, undefined, count]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color={[0, 2, 4]} toneMapped={false} transparent opacity={0.6} blending={THREE.AdditiveBlending} />
          </instancedMesh>
      </group>

      {/* Bed System / Table */}
      <group position={[0, 0, 0]}>
          <mesh position={[0, 0, 4]}>
              <boxGeometry args={[1.5, 1, 6]} />
              <meshPhysicalMaterial color="#7f8c8d" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Sliding Bed */}
          <group ref={bedRef}>
              <mesh position={[0, 0.6, 4]}>
                <boxGeometry args={[1.4, 0.2, 6]} />
                <meshPhysicalMaterial color="#bdc3c7" metalness={0.1} roughness={0.8} />
              </mesh>
              {/* Patient Avatar Form */}
              <group position={[0, 1.1, 4]} rotation={[Math.PI/2, 0, 0]}>
                  {/* Chest */}
                  <mesh position={[0, -0.2, 0]}>
                     <boxGeometry args={[0.8, 1.2, 0.4]} />
                     <meshPhysicalMaterial color="#3498db" metalness={0.1} roughness={0.6} />
                  </mesh>
                  {/* Head */}
                  <mesh position={[0, 0.8, 0]}>
                     <sphereGeometry args={[0.25, 32, 32]} />
                     <meshPhysicalMaterial color="#f1c27d" roughness={0.5} />
                  </mesh>
                  {/* Arms */}
                  <mesh position={[-0.5, -0.2, 0]}>
                     <capsuleGeometry args={[0.12, 1.2, 16, 16]} />
                     <meshPhysicalMaterial color="#f1c27d" roughness={0.5} />
                  </mesh>
                  <mesh position={[0.5, -0.2, 0]}>
                     <capsuleGeometry args={[0.12, 1.2, 16, 16]} />
                     <meshPhysicalMaterial color="#f1c27d" roughness={0.5} />
                  </mesh>
                  {/* Legs */}
                  <mesh position={[-0.2, -1.6, 0]}>
                     <capsuleGeometry args={[0.15, 1.6, 16, 16]} />
                     <meshPhysicalMaterial color="#2c3e50" roughness={0.8} />
                  </mesh>
                  <mesh position={[0.2, -1.6, 0]}>
                     <capsuleGeometry args={[0.15, 1.6, 16, 16]} />
                     <meshPhysicalMaterial color="#2c3e50" roughness={0.8} />
                  </mesh>
              </group>
          </group>
      </group>
    </group>
  );
}
