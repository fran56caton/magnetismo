import { useEffect, useRef } from 'react';
import type { SimulationMode } from '../types';

export function useAudioSimulation(mode: SimulationMode, intensity: number) {
  const ctxRef = useRef<AudioContext | null>(null);
  
  const oscRef = useRef<OscillatorNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);
  const lfoGainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const amGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    const initAudio = () => {
      if (!ctxRef.current) {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        ctxRef.current = new Ctx();
      }
      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume();
      }
    };
    window.addEventListener('pointerdown', initAudio);
    window.addEventListener('keydown', initAudio);
    return () => {
      window.removeEventListener('pointerdown', initAudio);
      window.removeEventListener('keydown', initAudio);
    };
  }, []);

  useEffect(() => {
    if (!ctxRef.current || intensity <= 0) {
      if (masterGainRef.current && ctxRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0, ctxRef.current.currentTime, 0.1);
      }
      return;
    }

    const ctx = ctxRef.current;

    if (!oscRef.current) {
      oscRef.current = ctx.createOscillator();
      lfoRef.current = ctx.createOscillator();
      lfoGainRef.current = ctx.createGain();
      filterRef.current = ctx.createBiquadFilter();
      amGainRef.current = ctx.createGain();
      masterGainRef.current = ctx.createGain();

      oscRef.current.connect(filterRef.current);
      filterRef.current.connect(amGainRef.current);
      amGainRef.current.connect(masterGainRef.current);
      masterGainRef.current.connect(ctx.destination);
      
      lfoRef.current.connect(lfoGainRef.current);
      lfoGainRef.current.connect(amGainRef.current.gain);

      oscRef.current.start();
      lfoRef.current.start();
    }

    const osc = oscRef.current;
    const lfo = lfoRef.current;
    const lfoGain = lfoGainRef.current;
    const filter = filterRef.current;
    const amGain = amGainRef.current;
    const masterGain = masterGainRef.current;

    const now = ctx.currentTime;
    const vol = Math.min(1, intensity * 0.1) * 0.5;
    
    // Reset AM for standard sounds
    amGain.gain.cancelScheduledValues(now);
    amGain.gain.setValueAtTime(1, now);
    lfoGain.gain.cancelScheduledValues(now);
    lfoGain.gain.setValueAtTime(0, now);

    masterGain.gain.setTargetAtTime(vol, now, 0.1);

    switch (mode) {
      case 'espira':
      case 'solenoide':
      case 'transformador':
      case 'cargador':
        osc.type = 'sawtooth';
        osc.frequency.setTargetAtTime(60 + (intensity * 0.5), now, 0.1);
        filter.type = 'lowpass';
        filter.frequency.setTargetAtTime(150 + (intensity * 20), now, 0.1);
        break;

      case 'motor':
      case 'generador':
      case 'arrancador':
        osc.type = 'sawtooth';
        osc.frequency.setTargetAtTime(50 + (intensity * 15), now, 0.1);
        filter.type = 'bandpass';
        filter.frequency.setTargetAtTime(200 + (intensity * 30), now, 0.1);
        filter.Q.value = 5;
        break;

      case 'valvula':
      case 'cerradura':
        osc.type = 'square';
        osc.frequency.setTargetAtTime(60, now, 0.1);
        filter.type = 'lowpass';
        filter.frequency.setTargetAtTime(200, now, 0.1);
        break;

      case 'timbre':
        osc.type = 'square';
        osc.frequency.setTargetAtTime(400, now, 0.1);
        filter.type = 'lowpass';
        filter.frequency.setTargetAtTime(2000, now, 0.1);
        
        amGain.gain.setValueAtTime(0.5, now);
        lfo.type = 'square';
        lfo.frequency.setValueAtTime(40, now);
        lfoGain.gain.setValueAtTime(0.5, now);
        break;

      case 'mri':
        osc.type = 'square';
        osc.frequency.setTargetAtTime(150, now, 0.1);
        filter.type = 'bandpass';
        filter.frequency.setTargetAtTime(900, now, 0.1);
        filter.Q.value = 3;

        amGain.gain.setValueAtTime(0.5, now);
        lfo.type = 'square';
        lfo.frequency.setValueAtTime(1 + intensity * 0.5, now);
        lfoGain.gain.setValueAtTime(0.5, now);
        break;

      case 'altavoz':
        osc.type = 'sine';
        osc.frequency.setTargetAtTime(40, now, 0.1);
        filter.type = 'lowpass';
        filter.frequency.setTargetAtTime(100 + intensity*20, now, 0.1);
        
        amGain.gain.setValueAtTime(0.5, now);
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(2 + intensity * 0.2, now);
        lfoGain.gain.setValueAtTime(0.5, now);
        
        masterGain.gain.setTargetAtTime(vol * 2, now, 0.1);
        break;
    }
  }, [mode, intensity]);

  useEffect(() => {
    return () => {
      if (masterGainRef.current && ctxRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0, ctxRef.current.currentTime, 0.1);
      }
    }
  }, [mode]);
}
