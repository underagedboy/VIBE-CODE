import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

type AiPlanInput = {
  tasks: Array<{ name: string; duration?: string }>;
  preferences?: string;
};

export function useAiPlan() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (input: AiPlanInput) => {
      const res = await fetch(api.ai.plan.path, {
        method: api.ai.plan.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to generate plan");
      return api.ai.plan.responses[200].parse(await res.json());
    },
    onError: (err) => {
      toast({ 
        title: "AI Planning Failed", 
        description: err.message || "Something went wrong.", 
        variant: "destructive" 
      });
    },
  });
}
