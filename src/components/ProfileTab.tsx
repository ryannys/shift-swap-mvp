"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Settings, Shield, Bell, ChevronRight, Check } from "lucide-react";
import { useShiftContext } from "@/context/ShiftContext";
import { useState } from "react";

function Accordion({ title, icon, isOpen, onClick, children }: any) {
  return (
    <div className="flex flex-col bg-[#0B101E] mb-3 rounded-2xl border border-blue-900/30 overflow-hidden shadow-lg">
      <button onClick={onClick} className="flex items-center justify-between p-6 hover:bg-blue-500/5 transition-all group text-left">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-black border border-white/10 flex items-center justify-center text-slate-500 group-hover:text-blue-500 transition-all">
            {icon}
          </div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-300 group-hover:text-white">
            {title}
          </span>
        </div>
        <ChevronRight className={`w-5 h-5 text-slate-600 transition-transform duration-300 ${isOpen ? 'rotate-90 text-blue-500' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-blue-950/30"
          >
            <div className="p-6 pt-0 flex flex-col gap-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProfileTab() {
  const { userProfile, updateProfile } = useShiftContext();
  const [openSection, setOpenSection] = useState<string | null>("availability");

  return (
    <div className="flex flex-col pb-24 max-w-lg mx-auto bg-black min-h-screen">
      {/* Header Layout: Flex-Row */}
      <div className="flex items-center gap-6 px-8 py-12 bg-gradient-to-b from-blue-500/5 to-transparent border-b border-white/5">
        <div className="relative shrink-0">
          <div className="w-24 h-24 rounded-full bg-brand-gradient p-1 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
            <div className="w-full h-full rounded-full bg-black flex items-center justify-center border-4 border-black">
              <span className="text-3xl font-black text-white italic tracking-tighter">JR</span>
            </div>
          </div>
          <div className="absolute bottom-1 right-1 w-7 h-7 bg-blue-500 rounded-full border-4 border-black flex items-center justify-center shadow-lg">
            <Check className="text-black w-4 h-4 stroke-[4px]" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic leading-none">Jordan Rivera</h1>
          {/* Tags: Minimalist Pills */}
          <div className="flex flex-wrap gap-2 mt-1">
            {["Server", "Bartender", "Host"].map(role => (
              <span key={role} className="px-2 py-0.5 rounded-full bg-transparent border border-blue-500/30 text-[9px] font-black text-blue-400 uppercase tracking-widest italic leading-none">
                {role}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col px-4 mt-8">
        <Accordion title="Availability Defaults" icon={<Settings className="w-5 h-5" />} isOpen={openSection === "availability"} onClick={() => setOpenSection(openSection === "availability" ? null : "availability")}>
          <div className="flex items-center justify-between p-5 rounded-2xl bg-black/40 border border-white/5 shadow-inner">
            <span className="text-[11px] font-black text-white uppercase tracking-wider italic">Override Manual Control</span>
            <button onClick={() => updateProfile({ overrideAvailability: !userProfile.overrideAvailability })}
              className={`w-12 h-7 rounded-full p-1 transition-all ${userProfile.overrideAvailability ? 'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'bg-slate-800'}`}>
              <div className={`w-5 h-5 rounded-full bg-black transition-transform ${userProfile.overrideAvailability ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
          <div className={`flex flex-col gap-4 ${!userProfile.overrideAvailability ? 'opacity-20 pointer-events-none' : ''}`}>
             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Global Status Logic</label>
             <select className="bg-black border border-white/10 rounded-xl p-4 text-xs font-bold text-white outline-none focus:border-blue-500 transition-all">
                <option>Neutral (Reactive)</option>
                <option>Always Open</option>
             </select>
          </div>
        </Accordion>
        
        <Accordion title="Account" icon={<Shield className="w-5 h-5" />} isOpen={openSection === "account"} onClick={() => setOpenSection(openSection === "account" ? null : "account")}>
           <div className="flex flex-col gap-4 bg-black/20 rounded-xl">
             <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Email</span>
                <span className="text-xs font-bold text-white">jordan.rivera@shiftswap.io</span>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Mobile</span>
                <span className="text-xs font-bold text-white">+1 (555) 942-0831</span>
             </div>
           </div>
        </Accordion>

        <Accordion title="Preferences" icon={<Bell className="w-5 h-5" />} isOpen={openSection === "preferences"} onClick={() => setOpenSection(openSection === "preferences" ? null : "preferences")}>
           <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between group">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">Push Notifications</span>
                  <span className="text-[9px] text-slate-600 font-bold uppercase">Immediate alerts</span>
                </div>
                <div className="w-8 h-4 rounded-full bg-blue-500/40 relative"><div className="w-3 h-3 bg-white rounded-full absolute right-0.5 top-0.5 shadow-sm" /></div>
              </div>
              <div className="flex items-center justify-between group">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">Email Alerts</span>
                  <span className="text-[9px] text-slate-600 font-bold uppercase">Weekly summary</span>
                </div>
                <div className="w-8 h-4 rounded-full bg-slate-800 relative shadow-inner"><div className="w-3 h-3 bg-slate-600 rounded-full absolute left-0.5 top-0.5" /></div>
              </div>
           </div>
        </Accordion>
      </div>
      
      <button className="mx-4 mt-12 py-5 rounded-2xl border border-blue-900/30 bg-[#0B101E] text-slate-500 text-[10px] font-black uppercase tracking-[0.45em] italic hover:border-blue-500/40 hover:text-blue-400 transition-all shadow-lg active:scale-[0.98]">
        End Secure Session
      </button>
    </div>
  );
}
