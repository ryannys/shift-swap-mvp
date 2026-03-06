"use client";

import { motion } from "framer-motion";
import ShiftCard from "./ShiftCard";
import { useShiftContext } from "@/context/ShiftContext";
import { Shift } from "@/data/mockData";
import toast from "react-hot-toast";

export default function BoardTab() {
  const { mySchedule, availableShifts, swapRecord, claimShift } = useShiftContext();

  const handleClaim = (id: string, state: string) => {
    claimShift(id);
    toast.success("Shift successfully claimed!", {
      icon: "⚡",
      style: { background: "#000", color: "#fff", border: "1px solid #3b82f6", padding: "16px", fontWeight: "bold" }
    });
  };

  const START_DATE_STR = "2026-03-02T12:00:00Z";
  const get14Days = () => {
    return Array.from({ length: 14 }).map((_, i) => {
      const d = new Date(START_DATE_STR);
      d.setUTCDate(d.getUTCDate() + i);
      const date = d.toISOString().split("T")[0];
      const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase();
      const dayOfWeek = d.toLocaleString("en-US", { weekday: "short", timeZone: "UTC" }).toUpperCase();
      const dayNum = String(d.getUTCDate()).padStart(2, "0");
      return { date, month, dayOfWeek, dayNum };
    });
  };

  const days = get14Days();
  const week1 = days.slice(0, 7);
  const week2 = days.slice(7, 14);

  const renderWeek = (weekDays: any[], label: string) => (
    <div className="flex flex-col gap-6 px-4">
      <div className="flex items-center gap-3 pt-6 pb-2">
        <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-700 whitespace-nowrap italic">
          {label}
        </h2>
        <div className="h-px bg-white/5 flex-1" />
      </div>

      <div className="flex flex-col gap-8">
        {weekDays.map((day, i) => {
          const myShift = mySchedule.find((s) => s.date === day.date);
          const availableShift = availableShifts.find((s) => s.date === day.date);

          // Synthetic "off duty" shift object — falls back to green Available/Open state
          const offDutyShift: Shift = {
            id: `off-${day.date}`,
            role: "Server",
            date: day.date,
            dayOfWeek: day.dayOfWeek,
            dayNum: day.dayNum,
            month: day.month,
            postedBy: "System",
            marketplaceState: "open",
          };

          return (
            <div key={day.date} className="flex items-center gap-5">
              {/* Date Block */}
              <div className="w-[70px] h-[70px] border-2 border-blue-500/80 rounded-2xl bg-transparent flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] font-black tracking-tighter text-blue-500 italic leading-none mb-1">
                  {day.dayOfWeek}
                </span>
                <span className="text-2xl font-black text-blue-500 leading-none antialiased">
                  {day.dayNum}
                </span>
              </div>

              {/* Shift Information */}
              <div className="flex-1 flex flex-col h-full pointer-events-auto min-w-0">
                {myShift ? (
                  <ShiftCard
                    key={`my-${myShift.id}`}
                    index={i}
                    shift={myShift}
                    onClaim={handleClaim}
                    variant="my_schedule"
                  />
                ) : availableShift ? (
                  <ShiftCard
                    key={`av-${availableShift.id}`}
                    index={i}
                    shift={availableShift}
                    onClaim={handleClaim}
                    variant="marketplace"
                  />
                ) : (
                  /* Off Duty: clickable read-only roster view */
                  <ShiftCard
                    key={`off-${day.date}`}
                    index={i}
                    shift={offDutyShift}
                    onClaim={handleClaim}
                    variant="marketplace"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="pb-24 pt-4 bg-black min-h-screen">
      <div className="max-w-md mx-auto">
        {renderWeek(week1, "Active Timeline")}
        <div className="h-12" />
        {renderWeek(week2, "Extended View")}
      </div>
    </div>
  );
}
