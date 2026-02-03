'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function AisleSettingsPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    title: '',
    theme: 'dark-professional',
    accentColor: '#3b82f6',
    headerStyle: 'full-banner',
    tipJarEnabled: true,
    productsPerRow: 4,
    // ... other settings
  });

  useEffect(() => {
    // Fetch current settings
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/user/aisle-settings');
        const data = await res.json();
        if (data.success) {
          setSettings(data.aisleSettings);
        }
      } catch (error) {
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/user/aisle-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aisleSettings: settings })
      });
      
      if (res.ok) {
        toast.success('Settings saved!');
      } else {
        throw new Error('Failed to save');
      }
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Aisle Settings</h1>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Aisle Display Name</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Custom Aisle Name</Label>
            <Input
              value={settings.title || ''}
              onChange={(e) => setSettings({...settings, title: e.target.value})}
              placeholder="e.g., Blake's MMA Gear"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Leave blank to use your full name
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Add other settings cards here: theme, colors, etc. */}

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        Save Settings
      </Button>
    </div>
  );
}