import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Loader2, Plus, ArrowRight } from "lucide-react";
import { useAiPlan } from "@/hooks/use-ai-plan";
import { useCreateTask } from "@/hooks/use-tasks";
import { motion, AnimatePresence } from 'framer-motion';

export function AiAssistantPanel() {
  const [tasks, setTasks] = useState<{name: string, duration: string}[]>([{ name: "", duration: "" }]);
  const [isOpen, setIsOpen] = useState(false);
  
  const { mutate: plan, isPending } = useAiPlan();
  const { mutate: createTask } = useCreateTask();

  const handleAddTask = () => setTasks([...tasks, { name: "", duration: "" }]);
  
  const updateTask = (index: number, field: 'name' | 'duration', value: string) => {
    const newTasks = [...tasks];
    newTasks[index][field] = value;
    setTasks(newTasks);
  };

  const handleGenerate = () => {
    const validTasks = tasks.filter(t => t.name.trim());
    if (validTasks.length === 0) return;

    plan({ tasks: validTasks }, {
      onSuccess: (data) => {
        // Automatically add generated blocks to tasks
        data.timeBlocks.forEach(block => {
          createTask({
            title: block.taskName,
            estimatedDuration: block.durationMinutes,
            description: block.analysis.slice(0, 100) + "...",
            color: block.color || "#000000"
          });
        });
        setIsOpen(false);
        setTasks([{ name: "", duration: "" }]);
      }
    });
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button 
          size="icon" 
          className="fixed bottom-8 right-8 h-14 w-14 rounded-full shadow-2xl bg-gradient-to-r from-primary to-purple-600 hover:scale-105 transition-transform z-50"
        >
          <Sparkles className="h-6 w-6 text-white" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md border-l border-white/10 bg-card/95 backdrop-blur-md">
        <SheetHeader className="mb-8">
          <SheetTitle className="text-2xl font-display flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Productivity Planner
          </SheetTitle>
          <SheetDescription>
            Tell me what you need to do, and I'll break it down into focused time blocks.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6">
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
            <AnimatePresence>
              {tasks.map((task, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2 p-4 rounded-xl bg-muted/30 border border-white/5"
                >
                  <div className="flex gap-2">
                    <div className="flex-1 space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Task</label>
                      <Input 
                        placeholder="e.g. Write report" 
                        value={task.name}
                        onChange={(e) => updateTask(i, 'name', e.target.value)}
                        className="bg-background/50 border-white/10 focus:ring-primary/20"
                      />
                    </div>
                    <div className="w-24 space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Duration</label>
                      <Input 
                        placeholder="45m" 
                        value={task.duration}
                        onChange={(e) => updateTask(i, 'duration', e.target.value)}
                        className="bg-background/50 border-white/10 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline" 
              onClick={handleAddTask}
              className="flex-1 border-dashed border-white/20 hover:bg-muted/50"
            >
              <Plus className="h-4 w-4 mr-2" /> Add Task
            </Button>
            <Button 
              onClick={handleGenerate}
              disabled={isPending}
              className="flex-[2] bg-primary hover:bg-primary/90 text-white font-semibold shadow-lg shadow-primary/25"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  Generate Plan <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
