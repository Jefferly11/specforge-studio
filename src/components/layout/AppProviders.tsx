"use client";

import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { useStudioStore } from "@/store/useStudioStore";
import { InteractiveCursor } from "@/components/motion/InteractiveCursor";
import { ConnectionDrawer } from "@/components/layout/ConnectionDrawer";

export function AppProviders({ children }: { children: ReactNode }) {
  const initClientPreferences = useStudioStore((s) => s.initClientPreferences);

  useEffect(() => {
    initClientPreferences();
  }, [initClientPreferences]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="architectural-grain min-h-screen bg-background text-ink">
        {children}
      </div>
      <InteractiveCursor />
      <ConnectionDrawer />
    </MotionConfig>
  );
}
