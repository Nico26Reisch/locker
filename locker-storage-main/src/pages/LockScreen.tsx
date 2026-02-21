import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fingerprint } from "lucide-react";

interface LockScreenProps {
  onUnlock: () => void;
}

const LockScreen = ({ onUnlock }: LockScreenProps) => {
  const [phase, setPhase] = useState<"idle" | "spinning" | "opening" | "done">("idle");

  const handleTap = () => {
    if (phase !== "idle") return;
    setPhase("spinning");
    // Spin the dial, then swing door open
    setTimeout(() => setPhase("opening"), 1200);
    setTimeout(() => setPhase("done"), 2400);
    setTimeout(onUnlock, 2600);
  };

  return (
    <AnimatePresence>
      {phase !== "done" ? (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background"
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-center gap-14"
          >
            {/* Vault */}
            <Vault phase={phase} />

            {/* Fingerprint */}
            <motion.div
              className="flex flex-col items-center gap-4"
              animate={phase !== "idle" ? { opacity: 0, y: 20 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <motion.button
                onTap={handleTap}
                whileTap={{ scale: 0.95 }}
                className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full border border-border/40 bg-card/30 backdrop-blur-md"
              >
                <Fingerprint
                  className="h-9 w-9 text-muted-foreground/50"
                  strokeWidth={1.2}
                />
                {/* Subtle glow ring on hover */}
                <div className="absolute inset-0 rounded-full border border-transparent hover:border-primary/20 transition-colors duration-500" />
              </motion.button>

              <p className="text-[9px] uppercase tracking-[0.5em] text-muted-foreground/40 font-light select-none">
                Tap to unlock
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

const Vault = ({ phase }: { phase: string }) => {
  const isSpinning = phase === "spinning" || phase === "opening" || phase === "done";
  const isOpen = phase === "opening" || phase === "done";
  const ticks = Array.from({ length: 60 }, (_, i) => i);

  return (
    <div className="relative flex flex-col items-center gap-6">
      {/* Vault assembly */}
      <div className="relative" style={{ width: 220, height: 220 }}>
        
        {/* Outermost decorative ring */}
        <div className="absolute inset-0 rounded-full border border-border/20" />
        
        {/* Second ring with subtle gradient */}
        <div className="absolute inset-1.5 rounded-full border border-border/15 bg-gradient-to-b from-muted/20 to-transparent" />
        
        {/* Third ring */}
        <div className="absolute inset-3 rounded-full border border-border/10" />

        {/* Dark interior revealed behind door */}
        <motion.div
          className="absolute inset-5 rounded-full bg-background border border-border/20"
          style={{ zIndex: 0 }}
          initial={{ opacity: 0 }}
          animate={isOpen ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* Inner vault hint */}
          <div className="absolute inset-6 rounded-full border border-border/10 bg-muted/5" />
          <div className="absolute inset-12 rounded-full border border-border/5" />
        </motion.div>

        {/* THE DOOR */}
        <motion.div
          className="absolute inset-5 rounded-full border border-border/30 bg-gradient-to-br from-card via-card/95 to-muted/30 flex items-center justify-center overflow-hidden shadow-2xl"
          style={{
            transformStyle: "preserve-3d",
            transformOrigin: "15% 50%",
            zIndex: 1,
          }}
          animate={
            isOpen
              ? { rotateY: -130, scale: 0.8, opacity: 0.3, x: -30 }
              : { rotateY: 0, scale: 1, opacity: 1, x: 0 }
          }
          transition={{
            duration: 1.0,
            ease: [0.4, 0, 0.2, 1],
            delay: isOpen ? 0 : 0,
          }}
        >
          {/* Brushed metal texture */}
          <div className="absolute inset-0 rounded-full opacity-[0.03] bg-[repeating-conic-gradient(hsl(var(--foreground))_0%,transparent_0.5%,transparent_1%)]" />

          {/* Dial assembly — spins on unlock */}
          <motion.div
            className="relative flex items-center justify-center"
            animate={isSpinning ? { rotate: -900 } : { rotate: 0 }}
            transition={{
              duration: 1.8,
              ease: [0.2, 0.8, 0.3, 1],
            }}
          >
            {/* Tick marks ring */}
            <div className="relative" style={{ width: 110, height: 110 }}>
              {ticks.map((i) => {
                const angle = (i * 360) / ticks.length;
                const isMajor = i % 5 === 0;
                const isQuarter = i % 15 === 0;
                return (
                  <div
                    key={i}
                    className="absolute left-1/2 top-0"
                    style={{
                      transform: `translateX(-50%) rotate(${angle}deg)`,
                      transformOrigin: `50% 55px`,
                    }}
                  >
                    <div
                      className={`w-px mx-auto ${
                        isQuarter
                          ? "h-3 bg-muted-foreground/40"
                          : isMajor
                          ? "h-2 bg-muted-foreground/25"
                          : "h-1 bg-muted-foreground/10"
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* Inner dial face */}
            <div className="absolute h-16 w-16 rounded-full border border-muted-foreground/10 bg-gradient-to-b from-muted/20 to-transparent" />
            
            {/* Cross hairs */}
            <div className="absolute h-16 w-px bg-muted-foreground/8" />
            <div className="absolute h-px w-16 bg-muted-foreground/8" />
            
            {/* Diagonal crosses */}
            <div className="absolute h-12 w-px bg-muted-foreground/5 rotate-45" />
            <div className="absolute h-12 w-px bg-muted-foreground/5 -rotate-45" />
            
            {/* Center hub */}
            <div className="absolute h-4 w-4 rounded-full border border-muted-foreground/15 bg-card" />
            <div className="absolute h-1.5 w-1.5 rounded-full bg-muted-foreground/25" />

            {/* Handle notch at top */}
            <div className="absolute -top-[2px] left-1/2 -translate-x-1/2 w-1 h-3 bg-primary/40 rounded-full" />
          </motion.div>

          {/* Corner bolts */}
          {[30, 110, 210, 330].map((deg) => (
            <motion.div
              key={deg}
              className="absolute"
              style={{
                top: `${50 + 44 * Math.sin((deg * Math.PI) / 180)}%`,
                left: `${50 + 44 * Math.cos((deg * Math.PI) / 180)}%`,
                transform: "translate(-50%, -50%)",
              }}
              animate={isOpen ? { opacity: 0, scale: 0 } : { opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <div className="h-3 w-3 rounded-full border border-muted-foreground/15 bg-muted/30" />
              <div className="absolute inset-[3px] rounded-full bg-muted-foreground/10" />
            </motion.div>
          ))}
          
          {/* Locking bars */}
          {[0, 90, 180, 270].map((deg) => (
            <motion.div
              key={`bar-${deg}`}
              className="absolute bg-muted-foreground/8 rounded-full"
              style={{
                width: deg % 180 === 0 ? 2 : 14,
                height: deg % 180 === 0 ? 14 : 2,
                top: `${50 + 48 * Math.sin((deg * Math.PI) / 180)}%`,
                left: `${50 + 48 * Math.cos((deg * Math.PI) / 180)}%`,
                transform: "translate(-50%, -50%)",
              }}
              animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
              transition={{ duration: 0.2 }}
            />
          ))}
        </motion.div>
      </div>

      {/* Brand */}
      <motion.h1
        className="text-lg font-medium tracking-[0.25em] text-foreground/70 uppercase select-none"
        animate={isOpen ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        Locker
      </motion.h1>
    </div>
  );
};

export default LockScreen;
