"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Shift } from "@/data/mockData";
import { useShiftContext } from "@/context/ShiftContext";

interface ShiftCardProps {
  shift: Shift;
  index: number;
  onClaim: (id: string, state: Shift["marketplaceState"]) => void;
  variant?: "marketplace" | "my_schedule";
}

const ALL_NAMES = [
  "Sarah Miller", "Michael Thompson", "Jessica Reed", "David Lopez", "Emily Chen",
  "Chris Baker", "Amanda White", "Jason Rivera", "Nicole Scott", "Brian King",
  "Lauren Hall", "Kevin Young", "Rachel Adams", "Justin Perez", "Ashley Green",
  "Matthew Hill", "Stephanie Cook", "Daniel Nelson", "Elizabeth Carter", "Andrew Mitchell"
];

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

// Deterministic "random" status based on a seed string so re-renders don't flicker
const seededStatus = (seed: string): string => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  const r = ((h >>> 0) % 100) / 100;
  if (r > 0.82) return r > 0.91 ? "Eager" : "Open";
  return "Neutral";
};

export default function ShiftCard({ shift, index, onClaim, variant = "marketplace" }: ShiftCardProps) {
  const { dropShift, swapRecord } = useShiftContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Local: tracks whether Jordan has dropped THIS specific shift via local interaction
  const [jordanDropped, setJordanDropped] = useState(false);

  const state = shift.marketplaceState;
  const isMySchedule = variant === "my_schedule";
  const isOffDuty    = variant !== "my_schedule";

  const dayOfWeek = shift.dayOfWeek.toUpperCase();
  const pars = PAR_MATRIX[dayOfWeek] || { Bartender: 2, Server: 4, Host: 1 };

  // Stable roster generation — uses a deterministic seed so re-renders are consistent
  // Now ensures uniqueness ACROSS roles by passing a shared starting index
  const generateRosterForRole = useMemo(() => (role: string, count: number, startIndex: number): { roster: RosterEmployee[], nextIndex: number } => {
    if (count === 0) return { roster: [{ name: "NONE", status: "Neutral", id: `none-${role}` }], nextIndex: startIndex };
    
    const roster = Array.from({ length: count }, (_, i) => {
      // Use startIndex to keep moving forward sequentially, preventing any role overlap
      const name = ALL_NAMES[(startIndex + i) % ALL_NAMES.length];
      const status = seededStatus(`${shift.date}-${role}-${i}`);
      return { name, status, id: `roster-${shift.date}-${role}-${i}` };
    });
    
    return { roster, nextIndex: startIndex + count };
  }, [shift.date]);

  // Seed the start index deterministically based on the date string
  const dateSeed = useMemo(() => {
    let h = 0;
    for (let i = 0; i < shift.date.length; i++) h = (Math.imul(31, h) + shift.date.charCodeAt(i)) | 0;
    return Math.abs(h) % ALL_NAMES.length;
  }, [shift.date]);

  // Base lists — stable across renders and strictly deduplicated
  const { roster: baseBartenders, nextIndex: idx1 } = useMemo(() => generateRosterForRole("Bartender", pars.Bartender, dateSeed), [generateRosterForRole, pars.Bartender, dateSeed]);
  const { roster: baseServers, nextIndex: idx2 }   = useMemo(() => generateRosterForRole("Server", pars.Server, idx1), [generateRosterForRole, pars.Server, idx1]);
  const { roster: baseHosts }                      = useMemo(() => generateRosterForRole("Host", pars.Host, idx2), [generateRosterForRole, pars.Host, idx2]);

  // Check if this shift was swapped via context (persisted after card unmount/remount)
  const takenByName = swapRecord[shift.date]; // e.g. "Rachel Adams" or undefined (keyed by date for cross-variant stability)

  // For short_staffed marketplace shifts, we inject an (Empty!) slot into the matching role
  // For my_schedule, we inject Jordan into the matching role
  const processRoleList = (roleName: string, baseList: RosterEmployee[]) => {
    let list = [...baseList];
    const isThisRole = shift.role === roleName;
    
    if (isThisRole && isMySchedule && !jordanDropped) {
      return [{ name: "Jordan Rivera (You)", status: "Self", id: "self-jordan" }, ...list];
    }
    
    // If it's this role, and it's swapped away, inject the taker
    if (roleName === "Server" && (isOffDuty || jordanDropped) && takenByName) {
       // Only inject into Servers for backward compatibility with the previous swap logic, 
       // or we could do it for any role. Let's assume shift.role dictates what they took.
       if (isThisRole) {
         return [
           { name: takenByName, status: "Neutral", id: "swap-takee" },
           ...list.filter(e => e.name !== takenByName)
         ];
       }
    }
    
    // Inject (Empty!) for short staffed
    if (state === 'short_staffed' && isThisRole && !isMySchedule) {
      // replace the last slot with the empty placeholder
      list[list.length - 1] = { name: "(Empty!)", status: "Empty", id: "empty-slot" };
    }
    
    return list;
  };

  const bartenders = useMemo(() => processRoleList("Bartender", baseBartenders), [baseBartenders, isMySchedule, jordanDropped, state, shift.role, isOffDuty, takenByName]);
  const servers = useMemo(() => processRoleList("Server", baseServers), [baseServers, isMySchedule, jordanDropped, state, shift.role, isOffDuty, takenByName]);
  const hosts = useMemo(() => processRoleList("Host", baseHosts), [baseHosts, isMySchedule, jordanDropped, state, shift.role, isOffDuty, takenByName]);


  // Build the STANDBY and UNAVAILABLE lists strictly ensuring EVERY employee is accounted for
  const { standbyPool, unavailablePool } = useMemo(() => {
    // 1. Determine everyone actively sitting in a scheduled slot
    const scheduledNames = new Set([
      ...baseBartenders.map(e => e.name),
      ...baseServers.map(e => e.name),
      ...baseHosts.map(e => e.name)
    ]);
    
    const jordanIsScheduled = isMySchedule && !jordanDropped;
    
    if ((isOffDuty || jordanDropped) && takenByName) {
      scheduledNames.add(takenByName);
    }
    
    if (jordanIsScheduled) {
      scheduledNames.add("Jordan Rivera (You)");
    }
    
    // 2. Build the pools from anyone in the global roster NOT scheduled
    const sPool: RosterEmployee[] = [];
    const uPool: RosterEmployee[] = [];
    
    ALL_NAMES.forEach(name => {
      if (!scheduledNames.has(name) && name !== "NONE") {
        // Deterministically assign ~15% of unscheduled staff to "Unavailable"
        const seedStr = `${shift.date}-unavail-${name}`;
        let h = 0;
        for (let i = 0; i < seedStr.length; i++) h = (Math.imul(31, h) + seedStr.charCodeAt(i)) | 0;
        const r = ((h >>> 0) % 100) / 100;
        
        if (r < 0.15) {
          uPool.push({
            name,
            status: "Unavailable",
            id: `unavailable-${name}`
          });
        } else {
          // For consistent standby status (Open, Eager, Neutral), we reuse the seeded generator
          sPool.push({
            name, 
            status: seededStatus(`${shift.date}-standby-${name}`),
            id: `standby-${name}`
          });
        }
      }
    });
    
    // 3. Ensure the current user is always present if not scheduled
    if (!jordanIsScheduled) {
      sPool.push({ name: "Jordan Rivera (You)", status: "Neutral", id: "self-jordan-standby" });
    }
    
    // Optionally sort so Jordan is always at the bottom, others alphabetical
    sPool.sort((a, b) => {
      if (a.name === "Jordan Rivera (You)") return 1;
      if (b.name === "Jordan Rivera (You)") return -1;
      return a.name.localeCompare(b.name);
    });
    
    uPool.sort((a, b) => a.name.localeCompare(b.name));
    
    return { standbyPool: sPool, unavailablePool: uPool };
  }, [baseBartenders, baseServers, baseHosts, isMySchedule, isOffDuty, jordanDropped, takenByName, shift.date]);

  // --- Helpers ---
  const getDotColor = (status: string): string => {
    if (status === 'Open')        return 'bg-green-500';
    if (status === 'Eager')       return 'bg-yellow-500';
    if (status === 'Self')        return 'bg-blue-500';
    if (status === 'Unavailable') return 'bg-red-900/50';
    if (status === 'Empty')       return 'bg-orange-500';
    return 'bg-slate-500';
  };

  const getNameClass = (name: string, status?: string): string => {
    if (name === 'NONE') return 'text-gray-100 italic';
    if (status === 'Empty') return 'text-orange-500 font-black';
    if (name === 'Jordan Rivera (You)') return 'text-blue-400 font-black';
    if (status === 'Unavailable') return 'text-slate-500';
    return 'text-white';
  };

  const getSwapButtonClass = (status: string): string => {
    if (status === 'Empty') return 'border-orange-500 text-orange-500 hover:bg-orange-500/10';
    if (status === 'Open')  return 'border-green-500 text-green-400 hover:bg-green-500/10';
    if (status === 'Eager') return 'border-yellow-500 text-yellow-400 hover:bg-yellow-500/10'; // using yellow instead of orange for eager to diff from empty
    return 'border-blue-500 text-blue-400 hover:bg-blue-500/10';
  };

  // SWAP handler: Jordan hands shift to the clicked standby employee
  const handleDropShift = (e: React.MouseEvent, takenBy: RosterEmployee) => {
    e.stopPropagation();
    setJordanDropped(true);
    dropShift(shift.id, shift.date, takenBy.name); // persisted to context, keyed by date for off_duty card lookup
    setIsModalOpen(false);
  };

  // Button visibility rules:
  //   Marketplace  → SWAP in scheduled sections only (Jordan claims)
  //   my_schedule  → SWAP in standby only (Jordan drops)
  //   off_duty     → no SWAP buttons (read-only)
  const showSwapInScheduled = variant === "marketplace";
  const showSwapInStandby   = variant === "my_schedule";

  const renderRosterSection = (label: string, employees: RosterEmployee[], showSwap: boolean) => (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-black text-gray-100 uppercase tracking-widest italic">{label}</span>
      <div className="flex flex-col gap-1">
        {employees.map((emp) => (
          <div key={emp.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full shrink-0 ${getDotColor(emp.status)}`} />
              <span className={`text-sm font-bold ${getNameClass(emp.name, emp.status)}`}>{emp.name}</span>
            </div>
            {showSwap && emp.status !== 'Neutral' && emp.status !== 'Self' && emp.name !== "NONE" && (
              <button
                onClick={(e) => { e.stopPropagation(); onClaim(shift.id, emp.status.toLowerCase() as any); setIsModalOpen(false); }}
                className={`px-4 py-1.5 rounded-lg bg-transparent border text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 ${getSwapButtonClass(emp.status)}`}
              >
                {emp.status === 'Empty' ? 'CLAIM' : 'SWAP'}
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
                        <span className={`text-sm font-bold ${getNameClass(emp.name, emp.status)}`}>{emp.name}</span>
                      </div>
                      {showSwapInStandby && emp.status !== 'Neutral' && emp.id !== 'self-jordan-standby' && (
                        <button
                          onClick={(e) => handleDropShift(e, emp)}
                          className={`px-4 py-1.5 rounded-lg bg-transparent border text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 ${getSwapButtonClass(emp.status)}`}
                        >
                          SWAP
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Unavailable section */}
              {unavailablePool.length > 0 && (
                <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
                  <span className="text-sm font-black text-gray-100 uppercase tracking-widest italic leading-none">UNAVAILABLE</span>
                  <div className="flex flex-col gap-1">
                    {unavailablePool.map(emp => (
                      <div key={emp.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 opacity-50">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${getDotColor(emp.status)}`} />
                          <span className={`text-sm font-bold ${getNameClass(emp.name, emp.status)}`}>{emp.name}</span>
                        </div>
                        {/* CRITICAL: NO SWAP BUTTON ALLOWED HERE */}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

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
  const bulletColor = state === 'open' ? 'bg-green-500' : (state === 'short_staffed' ? 'bg-orange-500' : 'bg-yellow-500');
  const textColor   = state === 'open' ? 'text-green-500' : (state === 'short_staffed' ? 'text-orange-500' : 'text-yellow-500');

  return (
    <>
      <div className="flex-1 flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${bulletColor} shadow-[0_0_8px_rgba(0,0,0,0.5)]`} />
        <button
          onClick={() => setIsModalOpen(true)}
          className={`text-sm font-bold uppercase tracking-wide hover:underline text-left ${textColor}`}
        >
          {shift.role} {state === 'short_staffed' ? '- NEEDED (SHORT)' : `Available • ${state === 'open' ? 'Open' : 'Eager'}`}
        </button>
      </div>
      {modalJSX}
    </>
  );
}
