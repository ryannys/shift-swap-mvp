"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "react-hot-toast";
import Header from "@/components/Header";
import BottomNav, { TabId } from "@/components/BottomNav";
import BoardTab from "@/components/BoardTab";
import PostTab from "@/components/PostTab";
import ProfileTab from "@/components/ProfileTab";
import { ShiftProvider } from "@/context/ShiftContext";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("board");

  return (
    <ShiftProvider>
      <Toaster position="top-center" reverseOrder={false} />
      <main className="min-h-dvh flex flex-col max-w-lg mx-auto bg-black">
        <Header />
        <div className="flex-1 pb-24">
          <AnimatePresence mode="wait">
            {activeTab === "board" && (
              <motion.div key="board" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}>
                <BoardTab />
              </motion.div>
            )}
            {activeTab === "post" && (
              <motion.div key="post" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}>
                <PostTab />
              </motion.div>
            )}
            {activeTab === "profile" && (
              <motion.div key="profile" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}>
                <ProfileTab />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </main>
    </ShiftProvider>
  );
}
