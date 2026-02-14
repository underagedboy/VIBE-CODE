import { motion } from 'framer-motion';

interface CircularTimerProps {
  percentage: number; // 0 to 100
  timeString: string;
  subText?: string;
  color?: string;
}

export const CircularTimer = ({ percentage, timeString, subText, color = "#7c3aed" }: CircularTimerProps) => {
  const radius = 120;
  const strokeWidth = 12;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-[300px] h-[300px]">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="rotate-[-90deg] drop-shadow-2xl"
      >
        <circle
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className="opacity-20"
        />
        <motion.circle
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center inset-0">
        <span className="text-6xl font-mono font-bold tracking-tight text-glow text-foreground">
          {timeString}
        </span>
        {subText && (
          <span className="mt-2 text-sm uppercase tracking-widest text-muted-foreground font-semibold">
            {subText}
          </span>
        )}
      </div>
    </div>
  );
};
