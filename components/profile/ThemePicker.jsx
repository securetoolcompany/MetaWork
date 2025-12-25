'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { profileThemes } from '@/lib/profile-mock-data';
import { Check } from 'lucide-react';

export default function ThemePicker({ open, onClose, onSelect }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Choose Your Profile Theme</DialogTitle>
          <DialogDescription>
            Each theme is designed for a specific purpose. Choose the one that best fits your goals.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {profileThemes.map((theme) => (
            <div
              key={theme.id}
              className="border-2 rounded-lg p-4 hover:border-primary transition-colors cursor-pointer group"
              onClick={() => onSelect(theme.id, theme.defaultColor)}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-16 h-16 rounded-lg flex items-center justify-center text-white font-bold text-xl"
                  style={{ backgroundColor: theme.defaultColor }}
                >
                  {theme.name.charAt(0)}
                </div>
                <div className="w-8 h-8 rounded-full border-2 border-muted group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-colors">
                  <Check className="w-5 h-5 opacity-0 group-hover:opacity-100" />
                </div>
              </div>

              <h3 className="font-semibold text-lg mb-1">{theme.name}</h3>
              <p className="text-sm text-muted-foreground mb-3">{theme.description}</p>

              <div className="flex flex-wrap gap-1.5">
                {theme.features.map((feature, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ 
                      backgroundColor: theme.defaultColor + '20',
                      color: theme.defaultColor
                    }}
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
