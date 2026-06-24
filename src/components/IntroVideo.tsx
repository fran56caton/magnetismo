import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, SkipForward } from 'lucide-react';

interface IntroVideoProps {
  onComplete: () => void;
}

export function IntroVideo({ onComplete }: IntroVideoProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);

  // Auto-hide controls after a delay
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isPlaying) {
      timeout = setTimeout(() => setShowControls(false), 3000);
    }
    return () => clearTimeout(timeout);
  }, [isPlaying]);

  return (
    <motion.div 
      className="fixed inset-0 z-50 bg-black flex items-center justify-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <div 
        className="relative w-full h-full"
        onMouseMove={() => {
          setShowControls(true);
        }}
      >
        <video
          className="w-full h-full object-cover"
          src="/intro-video.mp4"
          onEnded={onComplete}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          muted={false} // User wants to play it, but autoPlay with sound often requires interaction 
          controls={false}
          autoPlay={false} // Forcing user interaction to start the video due to browser autoplay policies
          id="intro-video-element"
        >
          {/* Fallback for when the file isn't found during dev */}
          Tu navegador no soporta el video. Sube "intro-video.mp4" a la carpeta public.
        </video>

        <AnimatePresence>
          {showControls && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center"
            >
              {!isPlaying ? (
                <div className="flex flex-col items-center gap-6">
                  <div className="text-center max-w-md px-6">
                    <h2 className="text-2xl font-bold text-white mb-2 font-mono tracking-wider text-center">INTRODUCCIÓN CONCEPTUAL</h2>
                    <p className="text-slate-300 text-sm mb-6 text-center">
                      (Por favor sube tu video editado a la carpeta <code className="bg-slate-800 text-blue-400 px-1 rounded">public/intro-video.mp4</code> para reemplazar este marcador de posición).
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => {
                      const video = document.getElementById('intro-video-element') as HTMLVideoElement;
                      if (video) video.play().catch(() => onComplete()); // Skip if error (file not found)
                    }}
                    className="w-20 h-20 bg-blue-600/30 hover:bg-blue-600/50 rounded-full flex items-center justify-center backdrop-blur-sm border border-blue-500/50 transition-all group"
                  >
                    <Play className="w-8 h-8 text-white ml-2 group-hover:scale-110 transition-transform" />
                  </button>
                  <span className="text-blue-400 text-xs font-bold tracking-widest mt-2 uppercase">Reproducir</span>
                </div>
              ) : (
                <div className="absolute top-0 w-full h-full pointer-events-none flex items-end justify-end p-8">
                  {/* Just showing controls overlay faintly */}
                </div>
              )}

              <button 
                onClick={onComplete}
                className="absolute bottom-8 right-8 flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white tracking-widest text-xs font-bold transition-all border border-white/20 pointer-events-auto"
              >
                SALTAR INTRO <SkipForward className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
