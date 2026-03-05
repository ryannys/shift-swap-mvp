"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Shift } from "@/data/mockData";
import { useShiftContext } from "@/context/ShiftContext";

interface ShiftCardProps {
  shift: Shift;
  index: number;
  onClaim: (id: string, state: Shift["marketplaceState"]) => void;
  variant?: "marketplace" | "my_schedule" | "off_duty";
}

const generateNames = (count: number) => {
  const names = [
    "Sarah Miller", "Michael Thompson", "Jessica Reed", "David Lopez", "Emily Chen",
    "Chris Baker", "Amanda White", "Jason Rivera", "Nicole Scott", "Brian King",
    "Lauren Hall", "Kevin Young", "Rachel Adams", "Justin Perez", "Ashley Green",
    "Matthew Hill", "Stephanie Cook", "Daniel Nelson", "Elizabeth Carter", "Andrew Mitchell"
  ];
  return Array.from({ length: count }, (_, j) => names[j % names.length]);
};

const PAR_MATRIX: Record<string, Record<string, number>> = {
  MON: { Bartender: 2, Server: 3, Host: 0 },
  TUE: { Bartender: 2, Server: 3, Host: 0 },
  WED: { Bartender: 2, Server: 4, Host: 1 },
  THU: { Bartender: 3, Server: 5, Host: 1 },
  FRI: { Bartender: 4, Server: 6, Host: 2 },
  SAT: { Bartender: 4, Server: 6, Host: 2 },
  SUN: { Bartender: 2, Server: 4, Host: 1 },
};

type RosterEmployee = { name: string; status: string; id: string };

export default function ShiftCard({ shift, index, onClaim, variant = "marketplace" }: ShiftCardProps) {
  const { dropShift } = useShiftContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Tracks whether Jordan has dropped this specific shift
  const [jordanDropped, setJordanDropped] = useState(false);

  const state = shift.marketplaceState;
  const isMySchedule = variant === "my_schedule";
  const isOffDuty = variant === "off_duty";

  const dayOfWeek = shift.dayOfWeek.toUpperCase();
  const pars = PAR_MATRIX[dayOfWeek] || { Bartender: 2, Server: 4, Host: 1 };

  const generateRosterForRole = (role: string, count: number): RosterEmployee[] => {
    if (count === 0) return [{ name: "NONE", status: "Neutral", id: `none-${role}` }];
    return generateNames(count).map((name, i) => {
      let status = "Neutral";
      // Only flag first-slot employees in marketplace view
      if (role === shift.role && i === 0 && variant === "marketplace") {
        status = state === 'open' ? 'Open' : state === 'eager' ? 'Eager' : 'Neutral';
      } else if (Math.random() > 0.8) {
        status = Math.random() > 0.5 ? "Open" : "Eager";
      }
      return { name, status, id: `roster-${role}-${i}` };
    });
  };

  const bartenders = generateRosterForRole("Bartender", pars.Bartender);
  const baseServers = generateRosterForRole("Server", pars.Server);

  // Inject Jordan at top of servers when On Duty (and before he drops)
  const servers: RosterEmployee[] = isMySchedule && !jordanDropped
    ? [{ name: "Jordan Rivera (You)", status: "Self", id: "self-jordan" }, ...baseServers]
    : baseServers;

  const hosts = generateRosterForRole("Host", pars.Host);

  // Standby pool — inject Jordan as Neutral after he drops
  const baseStandby: RosterEmployee[] = [
    { name: "Kevin Young", status: "Open", id: "standby-1" },
    { name: "Rachel Adams", status: "Eager", id: "standby-2" },
    { name: "Justin Perez", status: "Open", id: "standby-3" },
    { name: "Ashley Green", status: "Neutral", id: "standby-4" },
  ];
  // Jordan appears in standby (Neutral/grey) after dropping — visible in both my_schedule post-drop AND off_duty view
  const standbyPool: RosterEmployee[] = (jordanDropped || isOffDuty)
    ? [...baseStandby, { name: "Jordan Rivera (You)", status: "Neutral", id: "self-jordan-standby" }]
    : baseStandby;

  // --- Helpers ---
  const getDotColor = (status: string): string => {
    if (status === 'Open') return 'bg-green-500';
    if (status === 'Eager') return 'bg-yellow-500';
    if (status === 'Self') return 'bg-blue-500';
    return 'bg-slate-500'; // Neutral, jordanDropped
  };

  const getNameClass = (name: string): string => {
    if (name === 'NONE') return 'text-gray-100 italic';
    if (name === 'Jordan Rivera (You)') return 'text-blue-400 font-black';
    return 'text-white';
  };

  const getSwapButtonClass = (status: string): string => {
    if (status === 'Open') return 'border-green-500 text-green-400 hover:bg-green-500/10';
    if (status === 'Eager') return 'border-orange-500 text-orange-400 hover:bg-orange-500/10';
    return 'border-blue-500 text-blue-400 hover:bg-blue-500/10';
  };

  // Drop shift: removes from context + updates local roster state
  const handleDropShift = (e: React.MouseEvent) => {
    e.stopPropagation();
    setJordanDropped(true);
    dropShift(shift.id);
    setIsModalOpen(false);
  };

  // showSwapInScheduled: true only for marketplace view (Jordan is off-duty, wants to pick up a shift)
  // showSwapInStandby: true only for my_schedule view (Jordan is on duty, wants to hand off)
  const showSwapInScheduled = variant === "marketplace";
  const showSwapInStandby = variant === "my_schedule";

  const renderRosterSection = (label: string, employees: RosterEmployee[], showSwap: boolean) => (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-black text-gray-100 uppercase tracking-widest italic">{label}</span>
      <div className="flex flex-col gap-1">
        {employees.map((emp) => (
          <div key={emp.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 group">
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full shrink-0 ${getDotColor(emp.status)}`} />
              <span className={`text-sm font-bold ${getNameClass(emp.name)}`}>
                {emp.name}
              </span>
            </div>
            {showSwap && emp.status !== 'Neutral' && emp.status !== 'Self' && emp.name !== "NONE" && (
              <button
                onClick={(e) => { e.stopPropagation(); onClaim(shift.id, emp.status.toLowerCase() as any); setIsModalOpen(false); }}
                className={`px-4 py-1.5 rounded-lg bg-transparent border text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 ${getSwapButtonClass(emp.status)}`}
              >
                SWAP
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // --- Shared Modal ---
  const modalJSX = (
    <AnimatePresence>
      {isModalOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/90 backdrop-blur-xl"
          onClick={() => setIsModalOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-stone-950 border border-white/10 shadow-2xl rounded-[32px] p-7 flex flex-col gap-6"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex flex-col">
                <h3 className="text-xl font-black text-white tracking-tighter uppercase italic">Shift Roster</h3>
                <p className="text-xs font-bold text-blue-500 uppercase tracking-[0.2em]">{shift.role} • {shift.month} {shift.dayNum}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-8 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {renderRosterSection("BARTENDERS", bartenders, showSwapInScheduled)}
              {renderRosterSection("SERVERS", servers, showSwapInScheduled)}
              {renderRosterSection("HOSTS", hosts, showSwapInScheduled)}

              {/* Standby section */}
              <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
                <span className="text-sm font-black text-gray-100 uppercase tracking-widest italic leading-none">STANDBY / AVAILABLE</span>
                <div className="flex flex-col gap-1">
                  {standbyPool.map(emp => (
                    <div key={emp.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 opacity-80">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${getDotColor(emp.status)}`} />
                        <span className={`text-sm font-bold ${getNameClass(emp.name)}`}>{emp.name}</span>
                      </div>
                      {/* Show SWAP only for my_schedule: Jordan hands off to Open/Eager standby employees */}
                      {showSwapInStandby && emp.status !== 'Neutral' && emp.id !== 'self-jordan-standby' && (
                        <button
                          onClick={handleDropShift}
                          className={`px-4 py-1.5 rounded-lg bg-transparent border text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 ${getSwapButtonClass(emp.status)}`}
                        >
                          SWAP
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // --- OFF DUTY: Read-only roster view (no SWAP buttons, subtle clickable row) ---
  if (isOffDuty) {
    return (
      <>
        <div
          onClick={() => setIsModalOpen(true)}
          className="flex flex-col justify-center h-full gap-1 ml-4 opacity-40 hover:opacity-70 cursor-pointer transition-opacity group"
        >
          <span className="text-sm font-black text-slate-500 uppercase tracking-widest leading-none group-hover:text-slate-400 transition-colors">
            Off Duty
          </span>
          <span className="text-[10px] text-slate-600 font-bold uppercase tracking-tighter group-hover:text-blue-500/50 transition-colors">
            View roster →
          </span>
        </div>
        {modalJSX}
      </>
    );
  }

  // --- ON DUTY: Jordan is scheduled ---
  if (isMySchedule) {
    return (
      <>
        <motion.div
          layout
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => setIsModalOpen(true)}
          className="flex-1 flex flex-col p-4 rounded-2xl bg-blue-900/40 border-2 border-blue-500/20 shadow-[inset_0_0_20px_rgba(59,130,246,0.05)] cursor-pointer hover:bg-blue-900/60 hover:border-blue-500/40 transition-all active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-black text-blue-500 uppercase tracking-widest leading-none">
              {shift.role} • DINNER
            </span>
            <span className="text-[9px] font-black text-blue-500/60 uppercase tracking-widest">TAP TO VIEW ROSTER →</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white uppercase tracking-tight">On Duty Session</span>
          </div>
        </motion.div>
        {modalJSX}
      </>
    );
  }

  // --- MARKETPLACE: Available shift ---
  const bulletColor = state === 'open' ? 'bg-green-500' : (state === 'eager' ? 'bg-yellow-500' : 'bg-blue-500');
  const textColor = state === 'open' ? 'text-green-500' : (state === 'eager' ? 'text-yellow-500' : 'text-blue-500');

  return (
    <>
      <div className="flex-1 flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${bulletColor} shadow-[0_0_8px_rgba(0,0,0,0.5)]`} />
        <button
          onClick={() => setIsModalOpen(true)}
          className={`text-sm font-bold uppercase tracking-wide hover:underline text-left ${textColor}`}
        >
          {shift.role} Available • {state === 'open' ? 'Open' : (state === 'eager' ? 'Eager' : 'Short Staffed')}
        </button>
      </div>
      {modalJSX}
    </>
  );
}
