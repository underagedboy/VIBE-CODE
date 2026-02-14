import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Clock, Timer as TimerIcon, Trash2 } from "lucide-react";
import { WheelPicker } from "@/components/WheelPicker";
import { CircularTimer } from "@/components/CircularTimer";
import { AiAssistantPanel } from "@/components/AiAssistantPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SettingsPanel, SOUND_OPTIONS } from "@/components/SettingsPanel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { useTasks, useDeleteTask } from "@/hooks/use-tasks";
import { useCreateSession } from "@/hooks/use-sessions";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const SECONDS = Array.from({ length: 60 }, (_, i) => i);

export default function Home() {
  const [activeTab, setActiveTab] = useState<"timer" | "stopwatch">("timer");
  const [selectedTask, setSelectedTask] = useState<{ id: number, title: string, duration: number } | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const { data: tasks, isLoading } = useTasks();
  const { mutate: deleteTask } = useDeleteTask();
  const { mutate: saveSession } = useCreateSession();

  const [hours, setHours] = useState<number>(0);
  const [minutes, setMinutes] = useState<number>(25);
  const [seconds, setSeconds] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [initialTime, setInitialTime] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const stopwatchIntervalRef = useRef<number | null>(null);
  const lastStartTimeRef = useRef<number>(0);

  const playCompletionSound = () => {
    const soundId = localStorage.getItem("timer-sound") || "bell";
    const volume = parseFloat(localStorage.getItem("timer-volume") || "0.5");
    const sound = SOUND_OPTIONS.find(s => s.id === soundId);
    if (sound) {
      const audio = new Audio(sound.url);
      audio.volume = volume;
      audio.play().catch(() => {});
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    if (!isTimerRunning && initialTime === timeLeft) {
      const totalSeconds = hours * 3600 + minutes * 60 + seconds;
      setInitialTime(totalSeconds);
      setTimeLeft(totalSeconds);
    }
  }, [hours, minutes, seconds]);

  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current!);
            setIsTimerRunning(false);
            playCompletionSound();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => { if (timerIntervalRef.current) clearInterval(timerIntervalRef.current); };
  }, [isTimerRunning]);

  useEffect(() => {
    if (isStopwatchRunning) {
      lastStartTimeRef.current = Date.now() - stopwatchTime;
      const update = () => {
        setStopwatchTime(Date.now() - lastStartTimeRef.current);
        stopwatchIntervalRef.current = requestAnimationFrame(update);
      };
      stopwatchIntervalRef.current = requestAnimationFrame(update);
    } else {
      if (stopwatchIntervalRef.current) cancelAnimationFrame(stopwatchIntervalRef.current);
    }
    return () => { if (stopwatchIntervalRef.current) cancelAnimationFrame(stopwatchIntervalRef.current); };
  }, [isStopwatchRunning]);

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning);
  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimeLeft(initialTime);
  };

  const toggleStopwatch = () => {
    if (isStopwatchRunning) {
      playCompletionSound();
    }
    setIsStopwatchRunning(!isStopwatchRunning);
  };
  const resetStopwatch = () => {
    setIsStopwatchRunning(false);
    if (stopwatchTime > 5000) {
      saveSession({
        startTime: new Date(Date.now() - stopwatchTime),
        endTime: new Date(),
        duration: stopwatchTime,
        label: selectedTask?.title || "Manual Session",
        taskId: selectedTask?.id
      });
    }
    setStopwatchTime(0);
    setLaps([]);
  };

  const lapStopwatch = () => setLaps([stopwatchTime, ...laps]);

  const formatTime = (ms: number) => {
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${cs.toString().padStart(2, '0')}`;
  };

  const startTask = (task: any) => {
    setSelectedTask(task);
    const durationMins = task.estimatedDuration || 25;
    if (activeTab === "timer") {
      setHours(Math.floor(durationMins / 60));
      setMinutes(durationMins % 60);
      setSeconds(0);
      setInitialTime(durationMins * 60);
      setTimeLeft(durationMins * 60);
      setIsTimerRunning(true);
    } else {
      resetStopwatch();
      setIsStopwatchRunning(true);
    }
  };

  return (
    <div className="min-h-screen text-white relative flex flex-col md:flex-row overflow-hidden">
      <div className="ios-noise" />
      <div 
        className="fixed inset-0 pointer-events-none opacity-20"
        style={{
          background: `radial-gradient(circle 600px at ${mousePos.x}px ${mousePos.y}px, rgba(0, 102, 255, 0.15), transparent)`
        }}
      />

      <aside className="w-full md:w-80 glass-card m-4 rounded-3xl p-6 flex flex-col gap-6 z-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-black tracking-tight text-glow">
            iOS-26 <span className="text-primary">Clock</span>
          </h1>
          <div className="flex items-center gap-1">
            <SettingsPanel />
            <ThemeToggle />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
          <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] px-2">
            Today's Plan
          </h3>
          
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse" />)}
            </div>
          ) : tasks?.length === 0 ? (
            <div className="text-center py-12 text-white/30 text-sm glass-card rounded-2xl border-dashed">
              <Sparkles className="w-8 h-8 mx-auto mb-3 opacity-20" />
              Use AI Assistant to plan
            </div>
          ) : (
            <div className="space-y-3">
              {tasks?.map((task: any) => (
                <motion.div
                  layout
                  key={task.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`group relative p-5 rounded-2xl transition-all cursor-pointer ${
                    selectedTask?.id === task.id 
                      ? "bg-primary/20 border-primary/40 ring-1 ring-primary/20 shadow-[0_0_20px_rgba(0,102,255,0.2)]" 
                      : "bg-white/5 border border-white/10 hover:bg-white/10"
                  }`}
                  onClick={() => startTask(task)}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <h4 className="font-bold text-sm tracking-tight">{task.title}</h4>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                          {task.estimatedDuration}m
                        </span>
                        {selectedTask?.id === task.id && (
                          <div className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
                        )}
                      </div>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                      className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/20 text-white/30 hover:text-red-400 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </aside>

      <main className="flex-1 relative flex flex-col items-center justify-center p-6">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full max-w-3xl">
          <div className="flex justify-center mb-16">
            <TabsList className="bg-white/5 border border-white/10 p-1.5 rounded-full backdrop-blur-3xl shadow-2xl">
              <TabsTrigger value="timer" className="rounded-full px-8 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-[0_0_15px_rgba(0,102,255,0.4)] transition-all font-bold tracking-tight">
                Timer
              </TabsTrigger>
              <TabsTrigger value="stopwatch" className="rounded-full px-8 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-[0_0_15px_rgba(0,102,255,0.4)] transition-all font-bold tracking-tight">
                Stopwatch
              </TabsTrigger>
            </TabsList>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="w-full flex flex-col items-center"
            >
              <TabsContent value="timer" className="w-full mt-0 outline-none">
                <div className="flex flex-col items-center gap-16">
                  <CircularTimer 
                    percentage={(timeLeft / initialTime) * 100}
                    timeString={`${Math.floor(timeLeft / 3600).toString().padStart(2, '0')}:${Math.floor((timeLeft % 3600) / 60).toString().padStart(2, '0')}:${(timeLeft % 60).toString().padStart(2, '0')}`}
                    subText={selectedTask?.title || "Focus"}
                    color="hsl(var(--primary))"
                  />

                  <div className="flex items-center gap-8">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-16 w-16 rounded-full glass-button border-white/10"
                      onClick={resetTimer}
                    >
                      <RotateCcw className="w-6 h-6" />
                    </Button>
                    
                    <Button
                      size="icon"
                      className="h-24 w-24 rounded-full glass-button bg-primary text-white border-none shadow-[0_0_30px_rgba(0,102,255,0.4)] hover:shadow-[0_0_40px_rgba(0,102,255,0.5)]"
                      onClick={toggleTimer}
                    >
                      {isTimerRunning ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
                    </Button>
                  </div>

                  <div className={`grid grid-cols-3 gap-8 transition-all duration-700 ${isTimerRunning ? 'opacity-0 scale-90 blur-xl pointer-events-none' : 'opacity-100 scale-100'}`}>
                    <WheelPicker label="H" items={HOURS} value={hours} onChange={(v) => setHours(Number(v))} />
                    <WheelPicker label="M" items={MINUTES} value={minutes} onChange={(v) => setMinutes(Number(v))} />
                    <WheelPicker label="S" items={SECONDS} value={seconds} onChange={(v) => setSeconds(Number(v))} />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="stopwatch" className="w-full mt-0 outline-none">
                <div className="flex flex-col items-center gap-16">
                  <div className="text-center relative">
                    <div className="text-[140px] font-mono font-black tracking-tighter tabular-nums leading-none text-glow text-white">
                      {formatTime(stopwatchTime)}
                    </div>
                    <div className="mt-4 text-xl text-white/40 font-bold uppercase tracking-[0.3em]">
                      {selectedTask?.title || "Manual Session"}
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <Button
                      variant="outline"
                      className="h-16 px-10 rounded-full glass-button border-white/10 font-bold"
                      onClick={lapStopwatch}
                      disabled={!isStopwatchRunning}
                    >
                      Lap
                    </Button>
                    
                    <Button
                      size="icon"
                      className={`h-24 w-24 rounded-full glass-button border-none shadow-2xl transition-all ${
                        isStopwatchRunning 
                          ? 'bg-red-500 shadow-red-500/40 hover:shadow-red-500/60' 
                          : 'bg-green-500 shadow-green-500/40 hover:shadow-green-500/60'
                      }`}
                      onClick={toggleStopwatch}
                    >
                      {isStopwatchRunning ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
                    </Button>

                    <Button
                      variant="outline"
                      className="h-16 px-10 rounded-full glass-button border-white/10 font-bold"
                      onClick={resetStopwatch}
                    >
                      Reset
                    </Button>
                  </div>

                  {laps.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="w-full max-w-md glass-card rounded-3xl p-6 max-h-64 overflow-y-auto no-scrollbar"
                    >
                      <div className="space-y-4">
                        {laps.map((lap, i) => (
                          <div key={i} className="flex justify-between items-center px-2 py-1 border-b border-white/5 last:border-0">
                            <span className="text-xs font-bold text-white/30 uppercase tracking-widest">Lap {laps.length - i}</span>
                            <span className="text-lg font-mono font-bold">{formatTime(lap)}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </main>

      <AiAssistantPanel />
    </div>
  );
}
