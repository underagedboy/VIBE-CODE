import { motion } from 'framer-motion';

interface CircularTimerProps {
  percentage: number;
  timeString: string;
  subText?: string;
  color?: string;
}

export const CircularTimer = ({ percentage, timeString, subText, color = "#0066ff" }: CircularTimerProps) => {
  const radius = 140;
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-[340px] h-[340px]">
      <div className="absolute inset-4 rounded-full glass-card border-none shadow-[inset_0_0_40px_rgba(0,0,0,0.4)]" />
      
      <svg
        height={radius * 2}
        width={radius * 2}
        className="rotate-[-90deg] drop-shadow-[0_0_20px_rgba(0,102,255,0.2)]"
      >
        <circle
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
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
          transition={{ duration: 0.8, ease: "circOut" }}
          className="filter drop-shadow-[0_0_8px_rgba(0,102,255,0.6)]"
        />
      </svg>
      
      <div className="absolute flex flex-col items-center justify-center inset-0">
        <motion.span 
          key={timeString}
          initial={{ opacity: 0.8, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-7xl font-mono font-black tracking-tighter text-glow text-white"
        >
          {timeString}
        </motion.span>
        {subText && (
          <span className="mt-4 text-[10px] uppercase font-black tracking-[0.4em] text-white/30">
            {subText}
          </span>
        )}
      </div>

      <div className="absolute inset-0 rounded-full border border-white/5 pointer-events-none" />
      <div className="absolute inset-[2px] rounded-full border border-white/10 pointer-events-none opacity-20" />
    </div>
  );
};
