import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";
import { useAiPlan } from "@/hooks/use-ai-plan";
import { useCreateTask } from "@/hooks/use-tasks";
import { motion } from 'framer-motion';

export function AiAssistantPanel() {
  const [goal, setGoal] = useState("");
  const [duration, setDuration] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  
  const { mutate: plan, isPending } = useAiPlan();
  const { mutate: createTask } = useCreateTask();

  const handleGenerate = () => {
    if (!goal.trim()) return;

    plan({ tasks: [{ name: goal, duration }] }, {
      onSuccess: (data) => {
        data.timeBlocks.forEach(block => {
          createTask({
            title: block.taskName,
            estimatedDuration: block.durationMinutes,
            description: block.label,
            color: block.color || "#000000"
          });
        });
        setIsOpen(false);
        setGoal("");
        setDuration("");
      }
    });
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button 
          size="icon" 
          className="fixed bottom-8 right-8 h-14 w-14 rounded-full shadow-2xl bg-gradient-to-r from-primary to-blue-600 hover:scale-110 transition-transform z-50 glass-button border-none"
        >
          <Sparkles className="h-6 w-6 text-white" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md border-l border-white/10 glass-card">
        <SheetHeader className="mb-8">
          <SheetTitle className="text-2xl font-display flex items-center gap-2 text-white">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Productivity Planner
          </SheetTitle>
          <SheetDescription className="text-white/60">
            Tell me your main goal and total time, and I'll divide it into focused blocks.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 p-6 rounded-2xl bg-white/5 border border-white/10"
          >
            <div className="space-y-2">
              <label className="text-xs font-medium text-white/70 uppercase tracking-wider">What is your goal today?</label>
              <Input 
                placeholder="e.g. Build a landing page" 
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="bg-black/20 border-white/10 text-white placeholder:text-white/30 focus:ring-primary/40 h-12"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-white/70 uppercase tracking-wider">Total Time Available</label>
              <Input 
                placeholder="e.g. 3 hours" 
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="bg-black/20 border-white/10 text-white placeholder:text-white/30 focus:ring-primary/40 h-12"
              />
            </div>
          </motion.div>

          <Button 
            onClick={handleGenerate}
            disabled={isPending || !goal.trim()}
            className="w-full h-12 glass-button bg-primary text-white font-semibold group"
          >
            {isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <div className="flex items-center justify-center gap-2">
                Generate My Plan <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
