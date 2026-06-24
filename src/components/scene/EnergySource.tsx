import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Text } from '@react-three/drei';

export function EnergySource({ mode, intensity }: { mode: string; intensity: number }) {
  const electronsRef = useRef<THREE.InstancedMesh>(null);
  const count = 60;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Power Source position - placing it to the back-left
  const sourcePos = new THREE.Vector3(-5, -3, -5);
  // Target position (center of scene where most devices are)
  const targetPos = new THREE.Vector3(0, -1, 0);

  // Bezier curve for the wire
  const curve = useMemo(() => {
    return new THREE.QuadraticBezierCurve3(
      sourcePos,
      new THREE.Vector3(-2, -4, -2), // control point (drooping wire)
      targetPos
    );
  }, [sourcePos, targetPos]);

  // Wire geometry
  const tubeGeom = useMemo(() => new THREE.TubeGeometry(curve, 32, 0.05, 8, false), [curve]);

  useFrame((state) => {
    if (electronsRef.current && intensity > 0) {
       // Generador flows outward, everything else consumes (flows inward)
       const direction = mode === 'generador' ? -1 : 1; 
       const flowSpeed = direction * intensity * 0.4;
       const time = state.clock.elapsedTime * flowSpeed;
       
       for(let i=0; i<count; i++) {
          const t = Math.abs((i / count + time) % 1);
          const pos = curve.getPointAt(t);
          
          dummy.position.copy(pos);
          // Scale pulses with intensity
          const scale = 0.5 + Math.sin(t * Math.PI * 10) * 0.2 + (intensity * 0.05);
          dummy.scale.setScalar(scale);
          dummy.updateMatrix();
          electronsRef.current.setMatrixAt(i, dummy.matrix);
       }
       electronsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* The Origin Power Device */}
      <group position={sourcePos}>
         <PowerBox mode={mode} intensity={intensity} />
      </group>

      {/* The Connecting Cables */}
      <group>
        {/* Wire 1: Positive */}
        <mesh geometry={tubeGeom} position={[0.1, 0, 0]}>
          <meshPhysicalMaterial color="#c0392b" roughness={0.6} clearcoat={0.5} />
        </mesh>
        {/* Wire 2: Negative/Neutral */}
        <mesh geometry={tubeGeom} position={[-0.1, 0, 0]}>
          <meshPhysicalMaterial color="#111" roughness={0.6} clearcoat={0.5} />
        </mesh>
      </group>

      {/* Flowing Energy Particles */}
      <instancedMesh ref={electronsRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshBasicMaterial 
          color={mode === 'generador' ? [0, 4, 1] : [4, 4, 0]} 
          toneMapped={false} 
          transparent 
          opacity={0.8} 
        />
      </instancedMesh>
    </group>
  );
}

function PowerBox({ mode, intensity }: { mode: string; intensity: number }) {
  const isGrid = ['mri', 'transformador', 'valvula', 'timbre', 'cerradura', 'generador'].includes(mode);
  const isBattery = mode === 'arrancador' || mode === 'motor';

  if (isGrid) {
    return (
      <group>
        {/* Big Industrial Electric Cabinet / Grid Connection */}
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[3, 5, 2]} />
          <meshPhysicalMaterial color="#7f8c8d" roughness={0.7} metalness={0.5} />
        </mesh>
        <mesh position={[0, 2.5, 1.01]}>
          <planeGeometry args={[2, 1]} />
          <meshBasicMaterial color="#000" />
        </mesh>
        <Text position={[0, 2.5, 1.02]} fontSize={0.2} color={intensity > 0 ? "#e74c3c" : "#fff"}>
          {mode === 'generador' ? "POWER GRID\nRECEIVING" : "POWER GRID\nSUPPLY AC"}
        </Text>
        {/* High Voltage Warning */}
        <mesh position={[0, 1, 1.01]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial color="#f1c40f" />
        </mesh>
        <Text position={[0, 1, 1.02]} fontSize={0.15} color="#000" fontWeight="bold">
          HIGH\nVOLTAGE
        </Text>
      </group>
    );
  }

  if (isBattery) {
    return (
      <group>
        {/* 12V / Heavy Duty Battery */}
        <mesh position={[0, 1, 0]}>
          <boxGeometry args={[3, 2, 2.5]} />
          <meshPhysicalMaterial color="#222" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2, 0]}>
          <boxGeometry args={[2.8, 0.2, 2.3]} />
          <meshPhysicalMaterial color="#333" roughness={0.8} />
        </mesh>
        {/* Terminals */}
        <mesh position={[-1, 2.2, 0]}>
          <cylinderGeometry args={[0.2, 0.3, 0.4, 16]} />
          <meshPhysicalMaterial color="#c0392b" roughness={0.5} metalness={0.8} />
        </mesh>
        <mesh position={[1, 2.2, 0]}>
          <cylinderGeometry args={[0.2, 0.3, 0.4, 16]} />
          <meshPhysicalMaterial color="#111" roughness={0.5} metalness={0.8} />
        </mesh>
        <Text position={[0, 1, 1.26]} fontSize={0.3} color="#ecf0f1" fontWeight="bold">
          DC BATTERY
        </Text>
        <Text position={[0, 0.5, 1.26]} fontSize={0.2} color="#95a5a6">
          12V - 100Ah
        </Text>
      </group>
    );
  }

  // Default: Lab Power Supply (Espira, Solenoide, etc)
  return (
    <group>
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[3, 2, 2.5]} />
        <meshPhysicalMaterial color="#bdc3c7" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Front Panel */}
      <mesh position={[0, 1.5, 1.26]}>
        <boxGeometry args={[2.8, 1.8, 0.1]} />
        <meshPhysicalMaterial color="#34495e" roughness={0.8} />
      </mesh>
      {/* LED Display */}
      <mesh position={[0, 1.8, 1.32]}>
        <boxGeometry args={[1.5, 0.6, 0.05]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      <Text position={[-0.3, 1.8, 1.35]} fontSize={0.25} color="#2ecc71">
        {intensity.toFixed(1)} A
      </Text>
      <Text position={[0.4, 1.8, 1.35]} fontSize={0.25} color="#e74c3c">
        {(intensity * 12).toFixed(1)} V
      </Text>
      {/* Knobs */}
      <mesh position={[-0.8, 1.1, 1.32]} rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
        <meshPhysicalMaterial color="#222" />
      </mesh>
      <mesh position={[0.8, 1.1, 1.32]} rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
        <meshPhysicalMaterial color="#222" />
      </mesh>
      {/* Label */}
      <Text position={[0, 2.4, 0]} fontSize={0.2} color="#fff" rotation={[-Math.PI/2, 0, 0]}>
        LAB POWER SUPPLY
      </Text>
    </group>
  );
}
