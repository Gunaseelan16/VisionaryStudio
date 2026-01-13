
import React, { useState, useEffect } from 'react';

const LOADING_STEPS = [
  "Initiating Latent Synthesis",
  "Traversing Vector Dimensions",
  "Materializing Visual DNA",
  "Refining Spectral Coherence",
  "Finalizing Masterpiece"
];

export const LoadingSkeleton: React.FC = () => {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Rotate messages
    const stepInterval = setInterval(() => {
      setStep((s) => (s + 1) % LOADING_STEPS.length);
    }, 2500);

    // Simulated progress bar
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 30) return prev + 0.5;
        if (prev < 70) return prev + 0.2;
        if (prev < 95) return prev + 0.05;
        return prev;
      });
    }, 50);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto mt-16 animate-in fade-in zoom-in duration-700">
      <div className="relative aspect-video w-full rounded-[3.5rem] bg-zinc-900/20 border border-white/5 overflow-hidden flex flex-col items-center justify-center shadow-[0_0_100px_rgba(37,99,235,0.05)]">
        
        {/* Animated Background Shapes */}
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-600/30 blur-[100px] animate-pulse rounded-full" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-600/20 blur-[120px] animate-pulse delay-700 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-600/10 blur-[150px] animate-pulse delay-1000 rounded-full" />
        </div>

        {/* Central Content */}
        <div className="relative z-10 flex flex-col items-center gap-8 px-12 text-center">
          <div className="relative">
             <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center animate-spin duration-[3000ms]">
                <div className="w-8 h-8 rounded-full border-2 border-t-blue-500 border-r-transparent border-b-indigo-500 border-l-transparent" />
             </div>
             <div className="absolute inset-0 animate-ping opacity-20 scale-150 rounded-3xl bg-blue-500" />
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] font-black uppercase tracking-[0.6em] text-zinc-500">Processing Vision</h4>
            <p className="text-xl font-bold tracking-tight text-white h-8 transition-all duration-500">
              {LOADING_STEPS[step]}...
            </p>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="absolute bottom-0 left-0 right-0 p-12">
          <div className="flex items-center justify-between mb-3">
             <span className="text-[8px] font-black uppercase tracking-widest text-zinc-700">Neural Sync</span>
             <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500">{Math.round(progress)}%</span>
          </div>
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div 
              className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-600 transition-all duration-300 ease-out shadow-[0_0_20px_rgba(37,99,235,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
