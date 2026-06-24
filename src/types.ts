export type SimulationMode = 'espira' | 'solenoide' | 'motor' | 'valvula' | 'mri' | 'cerradura' | 'timbre' | 'arrancador' | 'altavoz' | 'generador' | 'transformador' | 'cargador';

export interface OverlayProps {
  currentLimit: number;
  magneticFieldTracker: number;
  mode: SimulationMode;
  setMode: (mode: SimulationMode) => void;
  intensity: number;
  setIntensity: (val: number) => void;
  store?: any;
}
