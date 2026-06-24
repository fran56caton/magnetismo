import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { XR } from '@react-three/xr';
import { Espira } from './scene/Espira';
import { Solenoid } from './scene/Solenoid';
import { Motor } from './scene/Motor';
import { Valve } from './scene/Valve';
import { MRI } from './scene/MRI';
import { DoorLock } from './scene/DoorLock';
import { Doorbell } from './scene/Doorbell';
import { CarStarter } from './scene/CarStarter';
import { Speaker } from './scene/Speaker';
import { Generator } from './scene/Generator';
import { Transformer } from './scene/Transformer';
import { WirelessCharger } from './scene/WirelessCharger';
import { EnergySource } from './scene/EnergySource';
import type { SimulationMode } from '../types';
import { useAudioSimulation } from '../hooks/useAudioSimulation';
import * as THREE from 'three';

export function MagneticSimulation({ mode, intensity, store }: { mode: SimulationMode, intensity: number, store?: any }) {
  useAudioSimulation(mode, intensity);

  return (
    <div className="absolute inset-0 bg-[#020205] z-0">
      <Canvas camera={{ position: [0, 6, 18], fov: 45 }} gl={{ antialias: false }}>
        <XR store={store}>
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 15, 10]} intensity={200} color="#ffffff" angle={0.5} penumbra={1} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={50} color="#ff00ff" />
          
          <Suspense fallback={null}>
            <EnergySource mode={mode} intensity={intensity} />

            <group position={[0,0,0]}>
              {mode === 'espira' && <Espira intensity={intensity} />}
              {mode === 'solenoide' && <Solenoid intensity={intensity} />}
              {mode === 'motor' && <Motor intensity={intensity} />}
              {mode === 'valvula' && <Valve intensity={intensity} />}
              {mode === 'mri' && <MRI intensity={intensity} />}
              {mode === 'cerradura' && <DoorLock intensity={intensity} />}
              {mode === 'timbre' && <Doorbell intensity={intensity} />}
              {mode === 'arrancador' && <CarStarter intensity={intensity} />}
              {mode === 'altavoz' && <Speaker intensity={intensity} />}
              {mode === 'generador' && <Generator intensity={intensity} />}
              {mode === 'transformador' && <Transformer intensity={intensity} />}
              {mode === 'cargador' && <WirelessCharger intensity={intensity} />}
            </group>
            
            <Environment preset="warehouse" background={false} blur={0.85} />
            <ContactShadows position={[0, -5, 0]} opacity={0.6} scale={40} blur={2.5} far={10} />
          </Suspense>

          <OrbitControls 
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            maxDistance={100}
            minDistance={1}
            autoRotate={false}
            makeDefault
          />
          
          <EffectComposer disableNormalPass>
            <Bloom luminanceThreshold={1} mipmapBlur intensity={1.5} />
            <Noise opacity={0.03} />
            <Vignette eskil={false} offset={0.1} darkness={1.3} />
          </EffectComposer>
        </XR>
      </Canvas>
    </div>
  );
}
