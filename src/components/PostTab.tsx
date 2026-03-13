"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { Handshake, ChevronDown, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { useShiftContext } from "@/context/ShiftContext";
import toast from "react-hot-toast";

type UpdateType = "drop" | "pickup";
type DropStatus = "neutral" | "open" | "eager";
type PickupStatus = "neutral" | "open" | "eager";

// Derive a sorted list of all unique dates in the schedule window that are NOT in mySchedule
function buildUnscheduledDates(
  mySchedule: { date: string; dayOfWeek: string; dayNum: string; month: string }[]
) {
  const scheduledDates = new Set(mySchedule.map((s) => s.date));

  // Build a range: MAR 01 – MAR 31 (demo month)
  const unscheduled: { date: string; dayOfWeek: string; dayNum: string; month: string }[] = [];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthName = "MAR";
  const year = 2026;
  const month = 2; // 0-indexed March

  for (let d = 1; d <= 31; d++) {
    const jsDate = new Date(year, month, d);
    const dateStr = `${year}-03-${String(d).padStart(2, "0")}`;
    if (!scheduledDates.has(dateStr)) {
      unscheduled.push({
        date: dateStr,
        dayOfWeek: dayNames[jsDate.getDay()],
        dayNum: String(d).padStart(2, "0"),
        month: monthName,
      });
    }
  }
  return unscheduled;
}

export default function PostTab() {
  const { mySchedule, offerShift, offerPickup, pickupInterests } = useShiftContext();

  // ── State ──────────────────────────────────────────────────────────────
  const [updateType, setUpdateType] = useState<UpdateType | "">("");
  const [typeOpen, setTypeOpen] = useState(false);

  // Drop-mode state
  const [selectedShiftId, setSelectedShiftId] = useState("");
  const [dropStatus, setDropStatus] = useState<DropStatus | "">("");
  const [shiftDropOpen, setShiftDropOpen] = useState(false);

  // Pickup-mode state
  const [selectedDate, setSelectedDate] = useState("");
  const [pickupStatus, setPickupStatus] = useState<PickupStatus | "">("");
  const [dateDropOpen, setDateDropOpen] = useState(false);

  const typeRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);

  const unscheduledDates = buildUnscheduledDates(mySchedule);
  const selectedShift = mySchedule.find((s) => s.id === selectedShiftId);
  const selectedUnscheduled = unscheduledDates.find((d) => d.date === selectedDate);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (typeRef.current && !typeRef.current.contains(e.target as Node)) setTypeOpen(false);
      if (shiftRef.current && !shiftRef.current.contains(e.target as Node)) setShiftDropOpen(false);
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) setDateDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Reset dependent fields when update type changes
  const handleTypeSelect = (type: UpdateType) => {
    setUpdateType(type);
    setTypeOpen(false);
    setSelectedShiftId("");
    setDropStatus("");
    setSelectedDate("");
    setPickupStatus("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (updateType === "drop") {
      if (!selectedShiftId || !dropStatus) return;
      offerShift(selectedShiftId, dropStatus as any);
      toast.success("Drop status updated!", {
        icon: "📤",
        style: {
          borderRadius: "16px",
          background: "#000",
          color: "#fff",
          border: "1px solid #3b82f6",
          padding: "16px",
          fontWeight: "bold",
        },
      });
    } else if (updateType === "pickup") {
      if (!selectedDate || !pickupStatus) return;
      offerPickup(selectedDate, pickupStatus as PickupStatus);
      toast.success("Pickup availability posted!", {
        icon: "📥",
        style: {
          borderRadius: "16px",
          background: "#000",
          color: "#fff",
          border: "1px solid #22c55e",
          padding: "16px",
          fontWeight: "bold",
        },
      });
    }
  };

  const canSubmit =
    (updateType === "drop" && !!selectedShiftId && !!dropStatus) ||
    (updateType === "pickup" && !!selectedDate && !!pickupStatus);

  // ── Helpers ────────────────────────────────────────────────────────────
  const dropStatusLabel: Record<DropStatus, string> = {
    neutral: "Neutral (On Duty)",
    open: "Open (Willing to Drop)",
    eager: "Eager (Need to Drop)",
  };

  const pickupStatusLabel: Record<PickupStatus, string> = {
    neutral: "Neutral (Off Duty)",
    open: "Open (Willing to Pickup)",
    eager: "Eager (Eager to Pickup)",
  };

  const dropStatusDot: Record<DropStatus, string> = {
    neutral: "bg-slate-600",
    open: "bg-green-500",
    eager: "bg-yellow-400",
  };

  const pickupStatusDot: Record<PickupStatus, string> = {
    neutral: "bg-slate-600",
    open: "bg-green-500",
    eager: "bg-yellow-400",
  };

  const isDropMode = updateType === "drop";
  const isPickupMode = updateType === "pickup";
  const accentColor = isPickupMode ? "green" : "blue";

  return (
    <div className="flex flex-col gap-6 px-4 py-10 pb-24 max-w-lg mx-auto bg-black min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-black p-8 rounded-[32px] border border-white/10 shadow-2xl overflow-visible"
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/30">
            <Handshake className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white uppercase italic">Post / Update</h2>
            <p className="text-sm font-bold text-slate-500">Declare your availability for any day.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">

          {/* ── Status Update Type ────────────────────────────── */}
          <div className="flex flex-col gap-2.5 relative" ref={typeRef}>
            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-500 ml-1">
              Status Update Type
            </label>
            <div
              onClick={() => setTypeOpen((p) => !p)}
              className="w-full h-14 px-5 rounded-2xl bg-[#0a0a0a] border-2 border-white/5 text-white font-bold flex items-center justify-between cursor-pointer hover:border-blue-500/30 transition-all"
            >
              {updateType === "" ? (
                <span className="text-slate-500 font-semibold">Choose type…</span>
              ) : updateType === "drop" ? (
                <span className="flex items-center gap-2.5">
                  <ArrowUpFromLine className="w-4 h-4 text-yellow-400" />
                  Drop
                </span>
              ) : (
                <span className="flex items-center gap-2.5">
                  <ArrowDownToLine className="w-4 h-4 text-green-400" />
                  Pickup
                </span>
              )}
              <ChevronDown className={`w-5 h-5 text-blue-500 transition-transform ${typeOpen ? "rotate-180" : ""}`} />
            </div>

            <AnimatePresence>
              {typeOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute top-[84px] left-0 right-0 z-50 bg-[#0f0f0f] border-2 border-white/10 rounded-2xl overflow-hidden shadow-2xl"
                >
                  {/* Drop option */}
                  <div
                    onClick={() => handleTypeSelect("drop")}
                    className="flex items-center gap-3 px-5 py-4 hover:bg-yellow-500/10 cursor-pointer border-b border-white/5 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
                      <ArrowUpFromLine className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Drop</p>
                      <p className="text-xs text-slate-500">Update status on a scheduled shift</p>
                    </div>
                  </div>
                  {/* Pickup option */}
                  <div
                    onClick={() => handleTypeSelect("pickup")}
                    className="flex items-center gap-3 px-5 py-4 hover:bg-green-500/10 cursor-pointer transition-colors"
                  >
                    <div className="w-8 h-8 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20">
                      <ArrowDownToLine className="w-4 h-4 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Pickup</p>
                      <p className="text-xs text-slate-500">Declare availability on an off day</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Date / Shift Selector ─────────────────────────── */}
          <AnimatePresence>
            {updateType !== "" && (
              <motion.div
                key="date-selector"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex flex-col gap-2.5 relative"
                ref={isDropMode ? shiftRef : dateRef}
              >
                <label className={`text-[11px] font-black uppercase tracking-[0.2em] ml-1 ${isPickupMode ? "text-green-500" : "text-blue-500"}`}>
                  {isDropMode ? "Select Shift" : "Select Date"}
                </label>

                <div
                  onClick={() => isDropMode ? setShiftDropOpen((p) => !p) : setDateDropOpen((p) => !p)}
                  className={`w-full h-14 px-5 rounded-2xl bg-[#0a0a0a] border-2 text-white font-bold flex items-center justify-between cursor-pointer transition-all ${
                    isPickupMode
                      ? "border-white/5 hover:border-green-500/30"
                      : "border-white/5 hover:border-blue-500/30"
                  }`}
                >
                  {isDropMode ? (
                    selectedShift ? (
                      <span>{selectedShift.month} {selectedShift.dayNum} ({selectedShift.dayOfWeek}) — {selectedShift.role}</span>
                    ) : (
                      <span className="text-slate-500 font-semibold">Choose a shift…</span>
                    )
                  ) : (
                    selectedUnscheduled ? (
                      <span>{selectedUnscheduled.month} {selectedUnscheduled.dayNum} ({selectedUnscheduled.dayOfWeek})</span>
                    ) : (
                      <span className="text-slate-500 font-semibold">Choose a date…</span>
                    )
                  )}
                  <ChevronDown className={`w-5 h-5 transition-transform ${isPickupMode ? "text-green-500" : "text-blue-500"} ${(isDropMode ? shiftDropOpen : dateDropOpen) ? "rotate-180" : ""}`} />
                </div>

                {/* Drop mode: scheduled shifts list */}
                <AnimatePresence>
                  {isDropMode && shiftDropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute top-[84px] left-0 right-0 z-40 bg-[#0f0f0f] border-2 border-white/10 rounded-2xl overflow-hidden shadow-2xl"
                    >
                      <div className="max-h-[240px] overflow-y-auto custom-scrollbar">
                        {mySchedule.map((shift) => (
                          <div
                            key={shift.id}
                            onClick={() => { setSelectedShiftId(shift.id); setShiftDropOpen(false); }}
                            className="flex items-center justify-between px-5 py-4 hover:bg-blue-500/10 cursor-pointer border-b border-white/5 last:border-0 transition-colors"
                          >
                            <span className="text-sm font-bold text-white">
                              {shift.month} {shift.dayNum} ({shift.dayOfWeek}) — {shift.role}
                            </span>
                            <div className={`w-3 h-3 rounded-sm ${
                              shift.marketplaceState === "open"
                                ? "bg-green-500"
                                : shift.marketplaceState === "eager"
                                ? "bg-yellow-400"
                                : "bg-slate-700"
                            }`} />
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Pickup mode: unscheduled dates list */}
                <AnimatePresence>
                  {isPickupMode && dateDropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute top-[84px] left-0 right-0 z-40 bg-[#0f0f0f] border-2 border-white/10 rounded-2xl overflow-hidden shadow-2xl"
                    >
                      <div className="max-h-[240px] overflow-y-auto custom-scrollbar">
                        {unscheduledDates.map((d) => {
                          const existingStatus = pickupInterests[d.date];
                          return (
                            <div
                              key={d.date}
                              onClick={() => { setSelectedDate(d.date); setDateDropOpen(false); }}
                              className="flex items-center justify-between px-5 py-4 hover:bg-green-500/10 cursor-pointer border-b border-white/5 last:border-0 transition-colors"
                            >
                              <span className="text-sm font-bold text-white">
                                {d.month} {d.dayNum} ({d.dayOfWeek})
                              </span>
                              {existingStatus ? (
                                <div className={`w-3 h-3 rounded-sm ${
                                  existingStatus === "open"
                                    ? "bg-green-500"
                                    : existingStatus === "eager"
                                    ? "bg-yellow-400"
                                    : "bg-slate-700"
                                }`} />
                              ) : (
                                <div className="w-3 h-3 rounded-sm bg-slate-800 border border-white/10" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Status Priority ───────────────────────────────── */}
          <AnimatePresence>
            {updateType !== "" && (
              <motion.div
                key="status-selector"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex flex-col gap-2.5"
              >
                <label className={`text-[11px] font-black uppercase tracking-[0.2em] ml-1 ${isPickupMode ? "text-green-500" : "text-blue-500"}`}>
                  Status Priority
                </label>
                <div className="relative">
                  <select
                    value={isDropMode ? dropStatus : pickupStatus}
                    onChange={(e) =>
                      isDropMode
                        ? setDropStatus(e.target.value as DropStatus)
                        : setPickupStatus(e.target.value as PickupStatus)
                    }
                    className={`w-full h-14 pl-5 pr-12 rounded-2xl bg-[#0a0a0a] border-2 border-white/5 text-white font-bold appearance-none outline-none transition-all cursor-pointer ${
                      isPickupMode ? "focus:border-green-500" : "focus:border-blue-500"
                    }`}
                  >
                    <option value="" disabled>Choose a status…</option>
                    {isDropMode ? (
                      <>
                        <option value="neutral">Neutral (On Duty)</option>
                        <option value="open">Open (Willing to Drop)</option>
                        <option value="eager">Eager (Need to Drop)</option>
                      </>
                    ) : (
                      <>
                        <option value="neutral">Neutral (Off Duty)</option>
                        <option value="open">Open (Willing to Pickup)</option>
                        <option value="eager">Eager (Eager to Pickup)</option>
                      </>
                    )}
                  </select>
                  <div className={`absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none ${isPickupMode ? "text-green-500" : "text-blue-500"}`}>
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </div>

                {/* Status preview pill */}
                <AnimatePresence>
                  {(isDropMode ? dropStatus : pickupStatus) !== "" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 self-start"
                    >
                      <div className={`w-2.5 h-2.5 rounded-full ${isDropMode ? dropStatusDot[dropStatus as DropStatus] : pickupStatusDot[pickupStatus as PickupStatus]}`} />
                      <span className="text-xs font-bold text-slate-300">
                        {isDropMode
                          ? dropStatusLabel[dropStatus as DropStatus]
                          : pickupStatusLabel[pickupStatus as PickupStatus]}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Submit ────────────────────────────────────────── */}
          <motion.button
            whileHover={canSubmit ? { scale: 1.02 } : {}}
            whileTap={canSubmit ? { scale: 0.98 } : {}}
            type="submit"
            disabled={!canSubmit}
            className={`w-full h-14 mt-4 text-white font-black uppercase tracking-[0.2em] rounded-2xl shadow-lg transition-all ${
              canSubmit
                ? isPickupMode
                  ? "bg-gradient-to-r from-green-600 to-emerald-500 shadow-green-500/20 cursor-pointer"
                  : "bg-brand-gradient shadow-blue-500/20 cursor-pointer"
                : "bg-white/5 text-white/25 cursor-not-allowed"
            }`}
          >
            Submit Request
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
