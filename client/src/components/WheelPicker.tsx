import React, { useCallback, useEffect, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { cn } from '@/lib/utils';

interface WheelPickerProps {
  items: string[] | number[];
  value: string | number;
  onChange: (value: string | number) => void;
  loop?: boolean;
  label?: string;
}

export const WheelPicker: React.FC<WheelPickerProps> = ({ 
  items, 
  value, 
  onChange, 
  loop = true,
  label 
}) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop, 
    axis: 'y', 
    dragFree: true,
    containScroll: false
  });

  const isInternalChange = useRef(false);

  // Sync external value to scroll position
  useEffect(() => {
    if (!emblaApi || isInternalChange.current) return;
    const index = items.findIndex(item => item === value);
    if (index !== -1) emblaApi.scrollTo(index);
  }, [emblaApi, value, items]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const index = emblaApi.selectedScrollSnap();
    const selectedValue = items[index];
    
    if (selectedValue !== value) {
      isInternalChange.current = true;
      onChange(selectedValue);
      // Reset flag after a tick to allow re-syncs if needed
      setTimeout(() => { isInternalChange.current = false; }, 0);
    }
  }, [emblaApi, items, value, onChange]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div className="flex flex-col items-center mx-2">
      {label && <span className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">{label}</span>}
      <div className="embla relative h-48 w-20 bg-muted/20 rounded-xl border border-white/5 shadow-inner" ref={emblaRef}>
        <div className="embla__container py-[80px]">
          {items.map((item, index) => (
            <div 
              key={index} 
              className={cn(
                "embla__slide cursor-pointer select-none flex items-center justify-center",
                item === value ? "embla__slide--selected opacity-100 scale-110" : "opacity-40 scale-90"
              )}
            >
              {String(item).padStart(2, '0')}
            </div>
          ))}
        </div>
        {/* Selection Highlight Overlay */}
        <div className="absolute top-1/2 left-0 right-0 h-10 -mt-5 border-y border-primary/20 bg-primary/5 pointer-events-none rounded-sm" />
      </div>
    </div>
  );
};
