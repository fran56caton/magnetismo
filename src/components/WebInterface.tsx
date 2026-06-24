import React from 'react';
import { Activity, Cpu, RotateCcw, Zap, Droplet, Shield, Bell, Car, Scan, Volume2, PlugZap, SmartphoneCharging, Play, SlidersHorizontal, ArrowRight, ZapIcon, Info } from 'lucide-react';
import { BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { cn } from '../lib/utils';
import type { SimulationMode } from '../types';
import { RealtimeChart } from './RealtimeChart';
import { motion, AnimatePresence } from 'framer-motion';

const modeImages: Record<SimulationMode, string> = {
  espira: "https://upload.wikimedia.org/wikipedia/commons/a/a2/Copper-clad_aluminum_%28CCA%29_coiled_wire.png",
  solenoide: "https://upload.wikimedia.org/wikipedia/commons/4/45/Solenoid-1.png",
  motor: "https://upload.wikimedia.org/wikipedia/commons/0/08/Electric_motor_on_the_slewing_bearing_of_a_remote_controlled_yellow_Liebherr_tower_crane.jpg",
  valvula: "https://upload.wikimedia.org/wikipedia/commons/0/07/Solenoid_Valve_Closed.png",
  mri: "https://upload.wikimedia.org/wikipedia/commons/e/ee/MRI-Philips.JPG",
  cerradura: "https://upload.wikimedia.org/wikipedia/commons/2/2c/Magnetic_Lock.jpg",
  timbre: "https://upload.wikimedia.org/wikipedia/commons/5/54/Oxford_Electric_Bell.jpg",
  arrancador: "https://upload.wikimedia.org/wikipedia/commons/8/83/Automobile_starter.JPG",
  altavoz: "https://upload.wikimedia.org/wikipedia/commons/c/ce/Moving-iron_cone_speaker_1929.png",
  generador: "https://upload.wikimedia.org/wikipedia/commons/0/0f/Wind_turbines_along_North_Middle_Road%2C_Essex_County%2C_Ontario%2C_2025-06-29.jpg",
  transformador: "https://upload.wikimedia.org/wikipedia/commons/d/dd/Pylon_transformer_in_Syria.jpg",
  cargador: "https://upload.wikimedia.org/wikipedia/commons/9/94/Samsung_EP-P1300_wireless_charger_internals.jpg",
};

interface WebInterfaceProps {
  mode: SimulationMode;
  setMode: (m: SimulationMode) => void;
  intensity: number;
  setIntensity: (i: number) => void;
}

export function WebInterface({ mode, setMode, intensity, setIntensity }: WebInterfaceProps) {
  const modosSolenoide: { id: SimulationMode; label: string; icon: React.ReactNode }[] = [
    { id: 'espira', label: 'Espira', icon: <RotateCcw size={18} /> },
    { id: 'solenoide', label: 'Solenoide', icon: <Activity size={18} /> },
    { id: 'valvula', label: 'Válvula', icon: <Droplet size={18} /> },
    { id: 'mri', label: 'Resonancia', icon: <Scan size={18} /> },
    { id: 'cerradura', label: 'Cerradura', icon: <Shield size={18} /> },
    { id: 'timbre', label: 'Timbre', icon: <Bell size={18} /> },
    { id: 'arrancador', label: 'Arrancador', icon: <Car size={18} /> },
  ];

  const modosCorriente: { id: SimulationMode; label: string; icon: React.ReactNode }[] = [
    { id: 'motor', label: 'Motor', icon: <Cpu size={18} /> },
    { id: 'altavoz', label: 'Altavoz', icon: <Volume2 size={18} /> },
    { id: 'generador', label: 'Generador', icon: <Zap size={18} /> },
    { id: 'transformador', label: 'Transformador', icon: <PlugZap size={18} /> },
    { id: 'cargador', label: 'Cargador IQ', icon: <SmartphoneCharging size={18} /> },
  ];

  const activeModeData = [...modosSolenoide, ...modosCorriente].find(m => m.id === mode);

  const getFormulaText = (mode: SimulationMode) => {
    switch (mode) {
      case 'espira': return 'B = \\frac{\\mu_0 \\cdot I}{2R}';
      case 'solenoide': return 'B = \\mu_0 \\cdot n \\cdot I';
      case 'motor': return 'F = I \\cdot L \\cdot B';
      case 'valvula': return 'F = \\frac{(N \\cdot I)^2 \\cdot \\mu_0 \\cdot A}{2g^2}';
      case 'mri': return '\\omega_0 = \\gamma \\cdot B_0';
      case 'cerradura': return 'F_{\\text{atracción}} = \\frac{\\mu_0 (NI)^2 A}{2g^2}';
      case 'timbre': return 'F = k \\cdot I \\cdot \\frac{N}{L}';
      case 'arrancador': return '\\tau = k \\cdot \\Phi \\cdot I_a';
      case 'altavoz': return 'F_{\\text{lorentz}} = B \\cdot L \\cdot I';
      case 'generador': return '\\varepsilon = N \\cdot B \\cdot A \\cdot \\omega \\cdot \\sin(\\omega t)';
      case 'transformador': return '\\frac{V_p}{V_s} = \\frac{N_p}{N_s}';
      case 'cargador': return '\\mathcal{E}_{\\text{inducida}} = -M \\cdot \\frac{dI}{dt}';
      default: return '';
    }
  };

  return (
    <div className="flex flex-col min-h-full pb-12">
      {/* Header section */}
      <header className="p-8 border-b border-white/5 bg-gradient-to-b from-blue-950/40 to-transparent">
        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2 flex items-center gap-3">
          <ZapIcon className="text-blue-500" size={32} />
          Magnética API
        </h1>
        <p className="text-slate-400 text-sm font-medium">
          Plataforma Profesional de Simulación Electromagnética en 3D. Explora las aplicaciones reales del electromagnetismo en la industria.
        </p>
      </header>

      {/* Global Controls */}
      <div className="p-8 pb-0">
        <div className="bg-blue-950/30 p-6 rounded-2xl border border-blue-500/30 shadow-lg">
          <div className="flex justify-between items-center text-sm font-bold text-blue-400 uppercase tracking-widest mb-4">
             <div className="flex items-center gap-2">
                <SlidersHorizontal size={16} />
                <span>Control de Flujo Maestro</span>
             </div>
             <span className="text-white text-lg">{intensity.toFixed(1)} A</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="10" 
            step="0.1" 
            value={intensity}
            onChange={(e) => setIntensity(parseFloat(e.target.value))}
            className="w-full accent-blue-500 cursor-pointer h-3 bg-slate-800 rounded-full appearance-none hover:accent-blue-400 transition-all"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-3 font-mono">
            <span>0A (SISTEMA APAGADO)</span>
            <span>10A (CARGA MÁXIMA)</span>
          </div>

          <RealtimeChart mode={mode} intensity={intensity} />
        </div>
      </div>

      <div className="p-8">
        <h2 className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-4 border-b border-white/10 pb-2">Contexto Documental</h2>
        
        {/* Dynamic Image representing mode */}
        <div className="relative h-56 w-full rounded-2xl overflow-hidden mb-6 border border-white/10 group bg-slate-900">
          <AnimatePresence mode="wait">
            <motion.img 
              key={mode}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              src={modeImages[mode]} 
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800";
              }}
              alt={activeModeData?.label}
              className="w-full h-full object-cover transition-opacity duration-700 absolute inset-0"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
            <motion.h3 
              key={`title-${mode}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-bold text-white mb-1 drop-shadow-md"
            >
              {activeModeData?.label}
            </motion.h3>
            <p className="text-sm text-cyan-400 font-mono tracking-widest uppercase">Simulación Activa en Tiempo Real</p>
          </div>
        </div>

        <div className="text-slate-300 text-sm leading-relaxed bg-white/5 p-5 rounded-xl border border-white/5 mb-8">
          <div className="flex items-center gap-2 text-blue-400 font-bold mb-2">
             <Info size={16} /> Fundamento Físico
          </div>
          <AnimatePresence mode="wait">
            <motion.div
               key={mode}
               initial={{ opacity: 0, x: -10 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: 10 }}
               transition={{ duration: 0.3 }}
            >
              <div className="bg-black/40 border border-blue-500/30 p-3 rounded-lg mb-4 flex flex-col items-center justify-center">
                 <span className="text-[10px] text-blue-400 font-mono tracking-widest uppercase mb-1">Ecuación Rectora</span>
                 <div className="text-white w-full overflow-x-auto overflow-y-hidden pt-2 pb-2">
                   <BlockMath math={getFormulaText(mode)} />
                 </div>
              </div>
              <p>
                {mode === 'espira' && 'Al enrollar un cable en forma de anillo (espira), el campo magnético de la corriente se concentra en el centro, creando líneas perpendiculares a la superficie de la espira. Al inyectar corriente de la fuente, el campo se expande.'}
                {mode === 'solenoide' && 'Múltiples espiras apiladas forman un solenoide. El campo magnético se vuelve uniforme, intenso y paralelo al eje en su interior, comportándose idéntico a un imán de barra.'}
                {mode === 'motor' && 'Motores Eléctricos: La energía de la batería de alto voltaje circula en bucles del estator para generar un campo magnético que choca con el rotor, transformando electricidad en movimiento rotatorio continuo.'}
                {mode === 'valvula' && 'Válvulas Eléctricas: Abren el paso en ductos. La energía de la red acciona un solenoide que levanta magnéticamente el émbolo, logrando liberar el líquido de forma instantánea.'}
                {mode === 'mri' && 'Resonancia: Sistemas de altísima potencia desde la red eléctrica generan campos magnéticos gigantes y súper conductores (Helio líquido) para alinear los protones del agua del cuerpo humano.'}
                {mode === 'cerradura' && 'Cerraduras Eléctricas: La corriente retrae a la fuerza un pestillo mecánico mediante la atracción de un electroimán alojado en el marco, destrabando la puerta en milisegundos.'}
                {mode === 'timbre' && 'Timbre de Casa: El transformador reduce la energía de pared. El campo magnético generado atrae un martillo hacia adelante. Un resorte lo regresa, creando una oscilación que golpea la campana rítmicamente.'}
                {mode === 'arrancador' && 'Arrancador (Motor de Partida): La enorme energía de la batería de 12V acciona un Bendix (solenoide) que empuja un piñón y, simultáneamente, enciende un potente motor eléctrico para mover el motor a combustión.'}
                {mode === 'altavoz' && 'Altavoz (Speaker): Las señales de audio se traducen en variaciones de corriente. La bobina interactúa con un potente imán de neodimio, haciendo vibrar velozmente el pesado cono de kevlar o papel.'}
                {mode === 'generador' && 'Generador Eólico: Inverso al motor. La fuerza mecánica (viento) rota inmensos imanes dentro de gigantescas bobinas fijas de cobre. Esto induce voltaje y fluye corriente eléctrica pura hacia la red pública.'}
                {mode === 'transformador' && 'Transformadores de Distribución: La corriente alterna fluye por una bobina primaria montada en el poste. El flujo magnético viaja por un pesado núcleo de acero y energiza la bobina secundaria a un menor voltaje para el uso residencial.'}
                {mode === 'cargador' && 'Carga Inalámbrica QI: La base conectada al tomacorriente emite un campo magnético oscilante a distancias muy cortas. El teléfono tiene otra espira que captura este flujo y recarga la batería del dispositivo inteligentemente.'}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Selection Menus */}
        <h2 className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-4 border-b border-white/10 pb-2">Selección de Módulo</h2>
        
        <div className="mb-8">
           <h3 className="text-sm font-bold text-blue-400 mb-3 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500" /> Solenoides e Inductores</h3>
           <motion.div 
             className="grid grid-cols-2 gap-2"
             initial="hidden"
             animate="show"
             variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 }
                }
             }}
           >
              {modosSolenoide.map(m => (
                <motion.button
                  key={m.id}
                  variants={{
                    hidden: { opacity: 0, scale: 0.95 },
                    show: { opacity: 1, scale: 1 }
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "flex flex-col items-start gap-2 p-3 rounded-xl transition-all border text-left",
                    mode === m.id 
                      ? "bg-blue-600/20 border-blue-500 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.15)]" 
                      : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {m.icon}
                  <span className="font-semibold text-sm">{m.label}</span>
                </motion.button>
              ))}
           </motion.div>
        </div>

        <div>
           <h3 className="text-sm font-bold text-green-400 mb-3 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500" /> Fuerza de Lorentz y Nivel de Sistema</h3>
           <motion.div 
             className="grid grid-cols-2 gap-2"
             initial="hidden"
             animate="show"
             variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05, delayChildren: 0.2 }
                }
             }}
           >
              {modosCorriente.map(m => (
                <motion.button
                  key={m.id}
                  variants={{
                    hidden: { opacity: 0, scale: 0.95 },
                    show: { opacity: 1, scale: 1 }
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "flex flex-col items-start gap-2 p-3 rounded-xl transition-all border text-left",
                    mode === m.id 
                      ? "bg-green-600/20 border-green-500 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.15)]" 
                      : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {m.icon}
                  <span className="font-semibold text-sm">{m.label}</span>
                </motion.button>
              ))}
           </motion.div>
        </div>
      </div>
    </div>
  );
}
