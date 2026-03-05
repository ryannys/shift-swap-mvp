"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Handshake, ChevronDown } from "lucide-react";
import { useShiftContext } from "@/context/ShiftContext";
import toast from "react-hot-toast";

export default function PostTab() {
  const { mySchedule, offerShift } = useShiftContext();
  const [selectedShiftId, setSelectedShiftId] = useState(mySchedule[0]?.id || "");
  const [status, setStatus] = useState<"neutral" | "open" | "eager">("open");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const selectedShift = mySchedule.find(s => s.id === selectedShiftId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShiftId) return;

    offerShift(selectedShiftId, status as any);
    toast.success("Shift status updated", {
      icon: "✨",
      style: {
        borderRadius: "16px",
        background: "#000",
        color: "#fff",
        border: "1px solid #3b82f6",
        padding: "16px",
        fontWeight: "bold"
      },
    });
  };

  return (
    <div className="flex flex-col gap-6 px-4 py-10 pb-24 max-w-lg mx-auto bg-black min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-black p-8 rounded-[32px] border border-white/10 shadow-2xl overflow-visible"
      >
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/30">
            <Handshake className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white uppercase italic">Post / Update</h2>
            <p className="text-sm font-bold text-slate-500">Manage your scheduled sessions.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Custom Dropdown for Shift Selection */}
          <div className="flex flex-col gap-2.5 relative">
            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-500 ml-1">
              Select Shift
            </label>
            <div 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full h-14 px-5 rounded-2xl bg-[#0a0a0a] border-2 border-white/5 text-white font-bold flex items-center justify-between cursor-pointer hover:border-blue-500/30 transition-all"
            >
              <span>
                {selectedShift ? `${selectedShift.month} ${selectedShift.dayNum} (${selectedShift.dayOfWeek})` : "Choose a shift"}
              </span>
              <ChevronDown className={`w-5 h-5 text-blue-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </div>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-[84px] left-0 right-0 z-50 bg-[#0a0a0a] border-2 border-white/10 rounded-2xl overflow-hidden shadow-2xl"
                >
                  <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                    {mySchedule.map((shift) => (
                      <div
                        key={shift.id}
                        onClick={() => {
                          setSelectedShiftId(shift.id);
                          setIsDropdownOpen(false);
                        }}
                        className="flex items-center justify-between px-5 py-4 hover:bg-blue-500/10 cursor-pointer border-b border-white/5 last:border-0"
                      >
                        <span className="text-sm font-bold text-white">
                          {shift.month} {shift.dayNum} ({shift.dayOfWeek}) — {shift.role}
                        </span>
                        {/* Status Square */}
                        <div className={`w-3 h-3 rounded-sm ${
                          shift.marketplaceState === 'open' ? 'bg-green-500' : 
                          shift.marketplaceState === 'eager' ? 'bg-yellow-500' : 
                          'bg-slate-700'
                        }`} />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Status Selection */}
          <div className="flex flex-col gap-2.5">
            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-500 ml-1">
              Status Priority
            </label>
            <div className="relative">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full h-14 pl-5 pr-12 rounded-2xl bg-[#0a0a0a] border-2 border-white/5 text-white font-bold appearance-none outline-none focus:border-blue-500 transition-all cursor-pointer"
              >
                <option value="neutral">Neutral (On Duty)</option>
                <option value="open">Open (Willing to drop)</option>
                <option value="eager">Eager (Need to drop)</option>
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-blue-500">
                <ChevronDown className="w-5 h-5" />
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full h-14 mt-6 bg-brand-gradient text-white font-black uppercase tracking-[0.2em] rounded-2xl shadow-lg shadow-blue-500/20"
          >
            Submit Request
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
