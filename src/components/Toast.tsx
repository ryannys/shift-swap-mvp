"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface ToastProps {
  message: string;
  visible: boolean;
}

export default function Toast({ message, visible }: ToastProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2.5 px-5 py-3 rounded-xl bg-surface/90 border border-success/30 frosted"
          style={{
            boxShadow:
              "0 0 25px rgba(0,230,118,0.15), 0 4px 20px rgba(0,0,0,0.4)",
          }}
        >
          <CheckCircle2 className="w-5 h-5 text-success" />
          <span className="text-sm font-medium text-success">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
