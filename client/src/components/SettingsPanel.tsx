import { Settings, Volume2, Music, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";

export const SOUND_OPTIONS = [
  { id: "bell", name: "Bell Ring", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/bell_ring.mp3" },
  { id: "click", name: "Button Click", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/button_click.mp3" },
  { id: "click_on", name: "Click On", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/button_click_on.mp3" },
  { id: "push", name: "Button Push", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/button_push.mp3" },
  { id: "beer", name: "Beer Can", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/beer_can_opening.mp3" },
  { id: "branch", name: "Branch Break", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/branch_break.mp3" },
  { id: "water", name: "Water Drop", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/water_droplet.mp3" },
  { id: "door", name: "Door Bell", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/door_bell.mp3" },
  { id: "camera", name: "Camera Shutter", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/camera_flashing.mp3" },
  { id: "glass", name: "Glass Crack", url: "https://cdnjs.cloudflare.com/ajax/libs/ion-sound/3.0.7/sounds/glass_crack.mp3" }
];

export function SettingsPanel() {
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem("timer-volume");
    return saved ? parseFloat(saved) : 0.5;
  });
  const [selectedSound, setSelectedSound] = useState(() => {
    return localStorage.getItem("timer-sound") || "bell";
  });

  useEffect(() => {
    localStorage.setItem("timer-volume", volume.toString());
  }, [volume]);

  useEffect(() => {
    localStorage.setItem("timer-sound", selectedSound);
  }, [selectedSound]);

  const playPreview = (soundId: string) => {
    const sound = SOUND_OPTIONS.find(s => s.id === soundId);
    if (sound) {
      const audio = new Audio(sound.url);
      audio.volume = volume;
      audio.play().catch(() => {});
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="text-white/40 hover:text-white hover:bg-white/5 rounded-full transition-all">
          <Settings className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Settings</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 glass-card border-white/10 p-6 rounded-3xl" align="end">
        <div className="space-y-6">
          <div className="space-y-2">
            <h4 className="text-sm font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Volume2 className="h-4 w-4" /> Sound Intensity
            </h4>
            <div className="flex items-center gap-4 pt-2">
              <Slider
                value={[volume * 100]}
                max={100}
                step={1}
                onValueChange={(v) => setVolume(v[0] / 100)}
                className="flex-1"
              />
              <span className="text-xs font-mono font-bold w-8">{Math.round(volume * 100)}%</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Music className="h-4 w-4" /> Notification Sound
            </h4>
            <ScrollArea className="h-48 pr-4 pt-2">
              <div className="space-y-1">
                {SOUND_OPTIONS.map((sound) => (
                  <button
                    key={sound.id}
                    onClick={() => {
                      setSelectedSound(sound.id);
                      playPreview(sound.id);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-sm font-medium ${
                      selectedSound === sound.id 
                        ? "bg-primary/20 text-white border border-primary/30" 
                        : "text-white/50 hover:bg-white/5"
                    }`}
                  >
                    <span>{sound.name}</span>
                    {selectedSound === sound.id && <Check className="h-4 w-4 text-primary" />}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
