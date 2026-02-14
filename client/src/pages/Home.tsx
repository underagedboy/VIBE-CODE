import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Clock, Timer as TimerIcon, Trash2, CheckCircle2 } from "lucide-react";
import { WheelPicker } from "@/components/WheelPicker";
import { CircularTimer } from "@/components/CircularTimer";
import { AiAssistantPanel } from "@/components/AiAssistantPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { useTasks, useDeleteTask } from "@/hooks/use-tasks";
import { useCreateSession } from "@/hooks/use-sessions";
import { format } from "date-fns";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const SECONDS = Array.from({ length: 60 }, (_, i) => i);

export default function Home() {
  // Global State
  const [activeTab, setActiveTab] = useState<"timer" | "stopwatch">("timer");
  const [selectedTask, setSelectedTask] = useState<{ id: number, title: string, duration: number } | null>(null);

  // Data Hooks
  const { data: tasks, isLoading } = useTasks();
  const { mutate: deleteTask } = useDeleteTask();
  const { mutate: saveSession } = useCreateSession();

  // Timer State
  const [hours, setHours] = useState<number>(0);
  const [minutes, setMinutes] = useState<number>(25);
  const [seconds, setSeconds] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // In seconds
  const [initialTime, setInitialTime] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stopwatch State
  const [stopwatchTime, setStopwatchTime] = useState(0); // in ms
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const stopwatchIntervalRef = useRef<number | null>(null); // requestAnimationFrame ID
  const lastStartTimeRef = useRef<number>(0);

  // === TIMER LOGIC ===
  useEffect(() => {
    // Sync initial time when pickers change ONLY if timer is reset/stopped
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
            new Audio('/assets/alarm.mp3').play().catch(() => {}); // Assuming asset exists or just silent fail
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

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning);
  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimeLeft(initialTime);
  };

  // === STOPWATCH LOGIC ===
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

  const toggleStopwatch = () => setIsStopwatchRunning(!isStopwatchRunning);
  
  const resetStopwatch = () => {
    setIsStopwatchRunning(false);
    // Save session if significant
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

  const lapStopwatch = () => {
    setLaps([stopwatchTime, ...laps]);
  };

  const formatTime = (ms: number) => {
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${cs.toString().padStart(2, '0')}`;
  };

  // === QUICK START HANDLER ===
  const startTask = (task: typeof tasks[0]) => {
    setSelectedTask(task);
    if (activeTab === "timer") {
      const durationMins = task.estimatedDuration || 25;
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
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row overflow-hidden">
      {/* Sidebar / Quick List */}
      <aside className="w-full md:w-80 border-b md:border-r border-border bg-card/50 backdrop-blur-sm p-6 flex flex-col gap-6 z-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
            FocusFlow
          </h1>
          <ThemeToggle />
        </div>
        
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
            Today's Plan
          </h3>
          
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-16 rounded-xl bg-muted/50 animate-pulse" />)}
            </div>
          ) : tasks?.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No tasks yet. Ask AI to plan your day!
            </div>
          ) : (
            tasks?.map((task: any) => (
              <motion.div
                layout
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`group relative p-4 rounded-xl border transition-all cursor-pointer hover:shadow-lg ${
                  selectedTask?.id === task.id 
                    ? "bg-primary/10 border-primary shadow-md" 
                    : "bg-card border-border hover:border-primary/50"
                }`}
                onClick={() => startTask(task)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-sm">{task.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded text-foreground/80">
                        {task.estimatedDuration}m
                      </span>
                      {selectedTask?.id === task.id && (
                        <span className="text-xs text-primary font-medium animate-pulse">Active</span>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-destructive/10 hover:text-destructive rounded-md transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col items-center justify-center p-6 bg-dots-pattern">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full max-w-2xl">
          <div className="flex justify-center mb-12">
            <TabsList className="bg-muted/30 border border-white/5 p-1 rounded-full backdrop-blur-md">
              <TabsTrigger value="timer" className="rounded-full px-6 py-2 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
                <TimerIcon className="w-4 h-4 mr-2" /> Timer
              </TabsTrigger>
              <TabsTrigger value="stopwatch" className="rounded-full px-6 py-2 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
                <Clock className="w-4 h-4 mr-2" /> Stopwatch
              </TabsTrigger>
            </TabsList>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="w-full flex flex-col items-center"
            >
              <TabsContent value="timer" className="w-full mt-0 focus-visible:outline-none">
                <div className="flex flex-col items-center gap-12">
                  <CircularTimer 
                    percentage={(timeLeft / initialTime) * 100}
                    timeString={`${Math.floor(timeLeft / 3600).toString().padStart(2, '0')}:${Math.floor((timeLeft % 3600) / 60).toString().padStart(2, '0')}:${(timeLeft % 60).toString().padStart(2, '0')}`}
                    subText={selectedTask?.title || "Focus"}
                    color={activeTab === 'timer' ? 'hsl(var(--primary))' : 'hsl(var(--muted))'}
                  />

                  {/* Controls */}
                  <div className="flex items-center gap-6">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-14 w-14 rounded-full border-2 hover:border-primary/50 hover:bg-transparent"
                      onClick={resetTimer}
                    >
                      <RotateCcw className="w-6 h-6" />
                    </Button>
                    
                    <Button
                      size="icon"
                      className="h-20 w-20 rounded-full shadow-2xl bg-foreground text-background hover:bg-foreground/90 hover:scale-105 transition-all"
                      onClick={toggleTimer}
                    >
                      {isTimerRunning ? (
                        <Pause className="w-8 h-8 fill-current" />
                      ) : (
                        <Play className="w-8 h-8 fill-current ml-1" />
                      )}
                    </Button>
                  </div>

                  {/* Inputs - Only show if timer paused/reset */}
                  <div className={`grid grid-cols-3 gap-8 transition-all duration-500 ${isTimerRunning ? 'opacity-0 pointer-events-none scale-95 blur-sm' : 'opacity-100 scale-100'}`}>
                    <WheelPicker label="Hours" items={HOURS} value={hours} onChange={(v) => setHours(Number(v))} />
                    <WheelPicker label="Minutes" items={MINUTES} value={minutes} onChange={(v) => setMinutes(Number(v))} />
                    <WheelPicker label="Seconds" items={SECONDS} value={seconds} onChange={(v) => setSeconds(Number(v))} />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="stopwatch" className="w-full mt-0 focus-visible:outline-none">
                <div className="flex flex-col items-center gap-12">
                  {/* Digital Display */}
                  <div className="text-center space-y-2">
                    <div className="text-8xl font-mono font-bold tracking-tighter tabular-nums text-glow">
                      {formatTime(stopwatchTime)}
                    </div>
                    <div className="text-xl text-muted-foreground font-medium">
                      {selectedTask?.title || "Manual Session"}
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-6">
                    <Button
                      variant="outline"
                      className="h-14 px-8 rounded-full border-2 hover:border-primary/50"
                      onClick={lapStopwatch}
                      disabled={!isStopwatchRunning}
                    >
                      Lap
                    </Button>
                    
                    <Button
                      size="icon"
                      className={`h-20 w-20 rounded-full shadow-2xl transition-all hover:scale-105 ${
                        isStopwatchRunning 
                          ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' 
                          : 'bg-green-500 text-white hover:bg-green-600'
                      }`}
                      onClick={toggleStopwatch}
                    >
                      {isStopwatchRunning ? (
                        <Pause className="w-8 h-8 fill-current" />
                      ) : (
                        <Play className="w-8 h-8 fill-current ml-1" />
                      )}
                    </Button>

                    <Button
                      variant="outline"
                      className="h-14 px-8 rounded-full border-2 hover:border-primary/50"
                      onClick={resetStopwatch}
                    >
                      Reset
                    </Button>
                  </div>

                  {/* Laps */}
                  {laps.length > 0 && (
                    <Card className="w-full max-w-md bg-card/50 backdrop-blur border-border/50 p-4 max-h-60 overflow-y-auto custom-scrollbar">
                      <table className="w-full text-sm">
                        <thead className="text-muted-foreground border-b border-border/50">
                          <tr>
                            <th className="text-left pb-2 font-medium">Lap</th>
                            <th className="text-right pb-2 font-medium">Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {laps.map((lap, i) => (
                            <tr key={i} className="border-b border-border/10 last:border-0 hover:bg-white/5">
                              <td className="py-2 text-muted-foreground">#{laps.length - i}</td>
                              <td className="py-2 text-right font-mono">{formatTime(lap)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </main>

      {/* Floating Action Button */}
      <AiAssistantPanel />
    </div>
  );
}
