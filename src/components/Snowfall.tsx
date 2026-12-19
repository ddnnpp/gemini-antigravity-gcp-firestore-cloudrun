import type { CSSProperties } from "react";

interface Copo {
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  drift: string;
  desktopOnly?: boolean;
}

const COPOS: Copo[] = [
  { left: "4%", size: 4, duration: "13s", delay: "-2s", opacity: 0.55, drift: "12px" },
  { left: "11%", size: 6, duration: "16s", delay: "-9s", opacity: 0.45, drift: "-14px", desktopOnly: true },
  { left: "18%", size: 5, duration: "12s", delay: "-5s", opacity: 0.6, drift: "16px" },
  { left: "25%", size: 3, duration: "15s", delay: "-11s", opacity: 0.4, drift: "-10px", desktopOnly: true },
  { left: "32%", size: 6, duration: "14s", delay: "-3s", opacity: 0.5, drift: "14px" },
  { left: "39%", size: 4, duration: "17s", delay: "-7s", opacity: 0.45, drift: "-16px", desktopOnly: true },
  { left: "46%", size: 5, duration: "11s", delay: "-1s", opacity: 0.55, drift: "10px" },
  { left: "53%", size: 4, duration: "15s", delay: "-10s", opacity: 0.45, drift: "-12px", desktopOnly: true },
  { left: "60%", size: 6, duration: "13s", delay: "-4s", opacity: 0.55, drift: "15px" },
  { left: "67%", size: 3, duration: "18s", delay: "-13s", opacity: 0.4, drift: "-14px", desktopOnly: true },
  { left: "74%", size: 5, duration: "12s", delay: "-6s", opacity: 0.6, drift: "12px" },
  { left: "81%", size: 4, duration: "16s", delay: "-8s", opacity: 0.45, drift: "-15px", desktopOnly: true },
  { left: "88%", size: 6, duration: "14s", delay: "-2s", opacity: 0.5, drift: "14px" },
  { left: "95%", size: 4, duration: "12s", delay: "-9s", opacity: 0.55, drift: "-10px" },
];

export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {COPOS.map((copo, index) => {
        const style = {
          left: copo.left,
          width: `${copo.size}px`,
          height: `${copo.size}px`,
          opacity: copo.opacity,
          animationDuration: copo.duration,
          animationDelay: copo.delay,
          "--snow-drift": copo.drift,
        } as CSSProperties;

        return (
          <span
            key={index}
            style={style}
            className={`snowflake ${copo.desktopOnly ? "hidden md:block" : ""}`}
          />
        );
      })}
    </div>
  );
}
