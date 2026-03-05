"use client";

import { motion } from "framer-motion";
import { LayoutGrid, PlusCircle, UserCircle } from "lucide-react";

export type TabId = "board" | "post" | "profile";

interface BottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: "board", label: "Board", icon: <LayoutGrid className="w-5 h-5" /> },
  { id: "post", label: "Post", icon: <PlusCircle className="w-5 h-5" /> },
  { id: "profile", label: "Profile", icon: <UserCircle className="w-5 h-5" /> },
];

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      {/* Top border glow */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-neon/30 to-transparent" />
      
      <div className="frosted bg-surface/70 border-t border-border/50 px-6 pb-[env(safe-area-inset-bottom,8px)] pt-2">
        <div className="flex items-center justify-around max-w-md mx-auto">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className="relative flex flex-col items-center gap-1 py-1.5 px-5 cursor-pointer"
              >
                <div className="relative">
                  <motion.div
                    animate={{
                      color: isActive ? "#1e90ff" : "#3e4568",
                      scale: isActive ? 1.1 : 1,
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  >
                    {tab.icon}
                  </motion.div>
                  {isActive && (
                    <motion.div
                      layoutId="nav-glow"
                      className="absolute -inset-2 rounded-full bg-neon/15 blur-md"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                </div>
                <motion.span
                  animate={{
                    color: isActive ? "#1e90ff" : "#3e4568",
                  }}
                  className="text-[10px] font-medium tracking-wider uppercase"
                >
                  {tab.label}
                </motion.span>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -top-1 w-6 h-0.5 rounded-full bg-neon"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    style={{
                      boxShadow: "0 0 10px rgba(30,144,255,0.5)",
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
