import React, { useState, useMemo } from 'react';
import { MagneticSimulation } from './components/MagneticSimulation';
import { WebInterface } from './components/WebInterface';
import { IntroVideo } from './components/IntroVideo';
import type { SimulationMode } from './types';
import { createXRStore } from '@react-three/xr';
import { AnimatePresence } from 'framer-motion';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [mode, setMode] = useState<SimulationMode>('espira');
  const [intensity, setIntensity] = useState<number>(5);
  
  const store = useMemo(() => createXRStore(), []);

  return (
    <>
      <AnimatePresence>
        {showIntro && (
          <IntroVideo onComplete={() => setShowIntro(false)} />
        )}
      </AnimatePresence>

      <div className={`flex flex-col lg:flex-row w-full h-screen overflow-hidden bg-[#050505] text-slate-200 font-sans ${showIntro ? 'opacity-0 pointer-events-none' : 'opacity-100'} transition-opacity duration-1000`}>
        {/* Sidebar: Professional Web UI */}
        <div className="w-full lg:w-[450px] xl:w-[500px] h-[55vh] lg:h-full overflow-y-auto border-b lg:border-b-0 lg:border-r border-slate-800 custom-scrollbar relative z-10 bg-[#0a0a0f] shrink-0">
          <WebInterface 
            mode={mode} 
            setMode={setMode} 
            intensity={intensity} 
            setIntensity={setIntensity} 
          />
        </div>

        {/* Main View: 3D Simulator Space */}
        <div className="flex-1 h-[45vh] lg:h-full relative select-none">
          {!showIntro && (
            <MagneticSimulation mode={mode} intensity={intensity} store={store} />
          )}
          
          {/* Top Right HUD: AR/VR Controls */}
        <div className="absolute top-4 right-4 z-10 flex flex-col md:flex-row gap-2 pointer-events-auto">
          {store && (
             <div className="flex gap-2 backdrop-blur-md bg-black/50 p-2 rounded-xl border border-slate-800">
               <button 
                 onClick={() => store.enterAR()} 
                 className="hover:bg-blue-600/30 px-4 py-2 rounded-lg border border-blue-500/50 font-bold tracking-widest text-blue-400 text-xs transition-all flex items-center justify-center min-w-[70px]"
               >
                 AR
               </button>
               <button 
                 onClick={() => store.enterVR()} 
                 className="hover:bg-purple-600/30 px-4 py-2 rounded-lg border border-purple-500/50 font-bold tracking-widest text-purple-400 text-xs transition-all flex items-center justify-center min-w-[70px]"
               >
                 VR
               </button>
             </div>
          )}
        </div>
        
        {/* Bottom indicator */}
        <div className="absolute bottom-6 w-full flex justify-center pointer-events-none">
           <div className="backdrop-blur-md bg-black/40 px-6 py-2 rounded-full border border-slate-800 text-slate-400 text-[10px] sm:text-xs tracking-widest font-mono text-center flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              ARRASTRE O GIRE LA RUEDA PARA EXPLORAR EL MODELO 3D
           </div>
        </div>
      </div>
    </div>
    </>
  );
}
