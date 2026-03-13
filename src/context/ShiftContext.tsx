"use client";

import React, { createContext, useContext, useState } from "react";
import { Shift, MOCK_USER } from "@/data/mockData";
import toast from "react-hot-toast";

type UserProfile = typeof MOCK_USER;

interface ShiftContextType {
  mySchedule: Shift[];
  availableShifts: Shift[];
  userProfile: UserProfile;
  swapRecord: Record<string, string>; // date → name of employee who took it (keyed by shift.date for cross-variant stability)
  pickupInterests: Record<string, "neutral" | "open" | "eager">; // date → pickup status for unscheduled days
  claimShift: (id: string) => void;
  dropShift: (id: string, date: string, takenByName: string) => void;
  offerShift: (id: string, state: Shift["marketplaceState"]) => void;
  offerPickup: (date: string, state: "neutral" | "open" | "eager") => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const ShiftContext = createContext<ShiftContextType | undefined>(undefined);

export function ShiftProvider({ children }: { children: React.ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile>(MOCK_USER);
  const [swapRecord, setSwapRecord] = useState<Record<string, string>>({});
  const [pickupInterests, setPickupInterests] = useState<Record<string, "neutral" | "open" | "eager">>({});

  const [mySchedule, setMySchedule] = useState<Shift[]>([
    { id: "m1", role: "Server", date: "2026-03-02", dayOfWeek: "Mon", dayNum: "02", month: "MAR", postedBy: "Manager", marketplaceState: "neutral" },
    { id: "m2", role: "Server", date: "2026-03-04", dayOfWeek: "Wed", dayNum: "04", month: "MAR", postedBy: "Manager", marketplaceState: "neutral" },
    { id: "m3", role: "Server", date: "2026-03-05", dayOfWeek: "Thu", dayNum: "05", month: "MAR", postedBy: "Manager", marketplaceState: "neutral" },
    { id: "m4", role: "Server", date: "2026-03-08", dayOfWeek: "Sun", dayNum: "08", month: "MAR", postedBy: "Manager", marketplaceState: "neutral" },
    { id: "m5", role: "Server", date: "2026-03-12", dayOfWeek: "Thu", dayNum: "12", month: "MAR", postedBy: "Manager", marketplaceState: "neutral" },
    { id: "m6", role: "Server", date: "2026-03-14", dayOfWeek: "Sat", dayNum: "14", month: "MAR", postedBy: "Manager", marketplaceState: "neutral" },
  ]);

  const [availableShifts, setAvailableShifts] = useState<Shift[]>([
    { id: "a1", role: "Server", date: "2026-03-03", dayOfWeek: "Tue", dayNum: "03", month: "MAR", postedBy: "Jamie L.", marketplaceState: "open" },
    { id: "a2", role: "Bartender", date: "2026-03-06", dayOfWeek: "Fri", dayNum: "06", month: "MAR", postedBy: "System", marketplaceState: "short_staffed" },
    { id: "a3", role: "Server", date: "2026-03-07", dayOfWeek: "Sat", dayNum: "07", month: "MAR", postedBy: "Manager", marketplaceState: "short_staffed" },
    { id: "a6", role: "Server", date: "2026-03-09", dayOfWeek: "Mon", dayNum: "09", month: "MAR", postedBy: "Amanda W.", marketplaceState: "eager" },
    { id: "a4", role: "Host", date: "2026-03-10", dayOfWeek: "Tue", dayNum: "10", month: "MAR", postedBy: "Morgan K.", marketplaceState: "open" },
    { id: "a7", role: "Bartender", date: "2026-03-11", dayOfWeek: "Wed", dayNum: "11", month: "MAR", postedBy: "Chris B.", marketplaceState: "open" },
    { id: "a8", role: "Server", date: "2026-03-13", dayOfWeek: "Fri", dayNum: "13", month: "MAR", postedBy: "Lauren H.", marketplaceState: "open" },
    { id: "a5", role: "Server", date: "2026-03-15", dayOfWeek: "Sun", dayNum: "15", month: "MAR", postedBy: "Jessica R.", marketplaceState: "eager" },
  ]);

  const claimShift = (id: string) => {
    const shiftToClaim = availableShifts.find((s) => s.id === id);
    if (!shiftToClaim) return;
    setAvailableShifts((prev) => prev.filter((s) => s.id !== id));
    setMySchedule((prev) =>
      [...prev, { ...shiftToClaim, postedBy: "Self-Claimed", marketplaceState: "neutral" as const }]
        .sort((a, b) => a.date.localeCompare(b.date))
    );
  };

  const dropShift = (id: string, date: string, takenByName: string) => {
    setSwapRecord((prev) => ({ ...prev, [date]: takenByName }));
    setMySchedule((prev) => prev.filter((s) => s.id !== id));
    toast.success(`Shift swapped to ${takenByName}. Enjoy your time off!`, { icon: "🤝" });
  };

  const offerShift = (id: string, state: Shift["marketplaceState"] = "open") => {
    setMySchedule((prev) => prev.map((s) => s.id === id ? { ...s, marketplaceState: state } : s));
  };

  const offerPickup = (date: string, state: "neutral" | "open" | "eager") => {
    setPickupInterests((prev) => ({ ...prev, [date]: state }));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...updates }));
  };

  return (
    <ShiftContext.Provider value={{ mySchedule, availableShifts, userProfile, swapRecord, pickupInterests, claimShift, dropShift, offerShift, offerPickup, updateProfile }}>
      {children}
    </ShiftContext.Provider>
  );
}

export function useShiftContext() {
  const context = useContext(ShiftContext);
  if (context === undefined) {
    throw new Error("useShiftContext must be used within a ShiftProvider");
  }
  return context;
}
