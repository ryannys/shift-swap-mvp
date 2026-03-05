"use client";

import { motion } from "framer-motion";
import WaveBackground from "./WaveBackground";
import { Waves } from "lucide-react";

export default function Header() {
  return (
    <div className="relative w-full h-52 flex items-center justify-center overflow-hidden bg-black pt-8">
      <WaveBackground />
      <div className="relative z-10 flex flex-col items-center text-center gap-3">
        <motion.div 
          initial={{ opacity: 0, y: -15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.7, ease: "easeOut" }} 
          className="flex flex-col items-center gap-3"
        >
          <div className="relative">
            <Waves className="w-10 h-10 text-blue-500" />
            <div className="absolute inset-0 blur-xl bg-blue-500/40 rounded-full" />
          </div>
          <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent italic uppercase">
            SHIFT SWAP
          </h1>
        </motion.div>
        <p className="text-slate-500 text-[10px] tracking-[0.5em] uppercase font-black italic">
          Trade shifts, stay flexible
        </p>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black to-transparent" />
    </div>
  );
}
