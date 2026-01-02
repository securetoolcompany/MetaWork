'use client';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

import { useState, useEffect, Suspense } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Header from '@/components/layout/Header';
import { Save, X, Eye, Maximize2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useSearchParams, useRouter } from 'next/navigation';
import { creatorProfiles } from '@/lib/mock-data';
import { getAisleTutorial } from '@/lib/tutorials/aisle-tutorials';
import ThemeBrandingTab from '@/components/aisle/ThemeBrandingTab';
import CollectionsTab from '@/components/aisle/CollectionsTab';
import LayoutDisplayTab from '@/components/aisle/LayoutDisplayTab';
import RevenueSettingsTab from '@/components/aisle/RevenueSettingsTab';
import AislePreview from '@/components/aisle/AislePreview';
import TutorialOverlay from '@/components/onboarding/TutorialOverlay';

export default function AisleSettingsPage() {
  return (
    <Suspense fallback={null}>
      <AisleSettingsInner />
    </Suspense>
  );
}

function AisleSettingsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [settings, setSettings] = useState(null);
  const [originalSettings, setOriginalSettings] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState('theme');
  const [previewZoom, setPreviewZoom] = useState(75);
  const [lastSaved, setLastSaved] = useState(null);
  const [previewFullscreen, setPreviewFullscreen] = useState(false);
  
  // Tutorial state
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(1);
  const [tutorialId, setTutorialId] = useState(null);
  const [currentTutorial, setCurrentTutorial] = useState(null);

  // Load creator settings (mock - would come from current user)
  useEffect(() => {
    const currentCreator = creatorProfiles[0]; // Mock current user
    
    // Check for saved settings in localStorage
    let savedSettings = null;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('aisleSettings');
      if (saved) {
        try {
          savedSettings = JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse saved settings:', e);
        }
      }
    }
    
    // Use saved settings if available, otherwise use mock data
    const initialSettings = savedSettings || {
      ...currentCreator,
      aisleSettings: { ...currentCreator.aisleSettings },
      collections: [...currentCreator.collections]
    };
    
    setSettings(initialSettings);
    setOriginalSettings(JSON.parse(JSON.stringify(initialSettings)));
  }, []);

  // Initialize tutorial based on URL params
  useEffect(() => {
    const tutorial = searchParams.get('tutorial');
    const tab = searchParams.get('tab');
    
    if (tutorial === 'true' && tab) {
      // Set the active tab
      setActiveTab(tab);
      
      // Map tab to tutorial ID
      const tutorialMap = {
        'theme': 'aisle-theme',
        'collections': 'aisle-collections',
        'layout': 'aisle-layout',
        'revenue': 'aisle-revenue'
      };
      
      const tutId = tutorialMap[tab];
      if (tutId) {
        const tutorialData = getAisleTutorial(tutId);
        if (tutorialData) {
          setTutorialId(tutId);
          setCurrentTutorial(tutorialData);
          setTutorialStep(1);
          
          // Longer delay to let the tab content render first
          setTimeout(() => {
            setShowTutorial(true);
          }, 800);
        }
      }
    }
  }, [searchParams]);

  // Check for changes
  useEffect(() => {
    if (settings && originalSettings) {
      const changed = JSON.stringify(settings) !== JSON.stringify(originalSettings);
      setHasChanges(changed);
    }
  }, [settings, originalSettings]);

  // Tutorial handlers
  const handleTutorialNext = () => {
    if (tutorialStep < currentTutorial.length) {
      setTutorialStep(tutorialStep + 1);
    }
  };

  const handleTutorialPrev = () => {
    if (tutorialStep > 1) {
      setTutorialStep(tutorialStep - 1);
    }
  };

  const handleTutorialSkip = () => {
    setShowTutorial(false);
    toast.info('Tutorial skipped', {
      description: 'You can restart it anytime from Settings'
    });
  };

  const handleTutorialComplete = () => {
    setShowTutorial(false);
    
    // Mark as completed in localStorage
    if (typeof window !== 'undefined') {
      const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
      completed[tutorialId] = true;
      localStorage.setItem('onboarding_completed', JSON.stringify(completed));
    }
  };

  const updateSettings = (path, value) => {
    setSettings(prev => {
      const newSettings = { ...prev };
      const keys = path.split('.');
      let current = newSettings;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {};
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newSettings;
    });
  };

  const handleSave = () => {
    // Save to localStorage so changes persist when viewing aisle
    if (typeof window !== 'undefined') {
      localStorage.setItem('aisleSettings', JSON.stringify(settings));
    }
    
    toast.success('Settings saved successfully!', {
      description: 'Your Aisle has been updated.'
    });
    
    setOriginalSettings(JSON.parse(JSON.stringify(settings)));
    setHasChanges(false);
    setLastSaved(new Date());
  };

  const handleDiscard = () => {
    setSettings(JSON.parse(JSON.stringify(originalSettings)));
    setHasChanges(false);
    toast.info('Changes discarded');
  };

  const handleViewFullAisle = () => {
    window.open(`/aisle/${settings?.slug}`, '_blank');
  };

  if (!settings) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse text-muted-foreground">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      
      <div className="flex-1 overflow-hidden">
        <div className="flex h-full">
          {/* Left Panel - Settings Controls (60%) */}
          <div className="flex-1 lg:w-[60%] overflow-auto border-r border-border">
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-foreground mb-2">Aisle Settings</h1>
                  <p className="text-muted-foreground">
                    Customize your storefront appearance and manage collections
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={handleViewFullAisle}
                >
                  <ExternalLink className="w-4 h-4" />
                  View Public Aisle
                </Button>
              </div>

              {/* Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full" data-tutorial="aisle-tabs">
                <TabsList className="grid w-full grid-cols-4 bg-muted">
                  <TabsTrigger value="theme" data-tutorial="theme-tab">Theme & Branding</TabsTrigger>
                  <TabsTrigger value="collections" data-tutorial="collections-tab">Collections</TabsTrigger>
                  <TabsTrigger value="layout" data-tutorial="layout-tab">Layout & Display</TabsTrigger>
                  <TabsTrigger value="revenue" data-tutorial="revenue-tab">Revenue</TabsTrigger>
                </TabsList>

                <div className="mt-6">
                  <TabsContent value="theme" className="space-y-6 m-0">
                    <ThemeBrandingTab 
                      settings={settings} 
                      updateSettings={updateSettings}
                    />
                  </TabsContent>

                  <TabsContent value="collections" className="space-y-6 m-0">
                    <CollectionsTab
                      settings={settings}
                      updateSettings={updateSettings}
                      tutorialActive={showTutorial && tutorialId === 'aisle-collections'}
                      tutorialStep={tutorialStep}
                      onTutorialAdvance={handleTutorialNext}
                    />
                  </TabsContent>

                  <TabsContent value="layout" className="space-y-6 m-0">
                    <LayoutDisplayTab
                      settings={settings}
                      updateSettings={updateSettings}
                    />
                  </TabsContent>

                  <TabsContent value="revenue" className="space-y-6 m-0">
                    <RevenueSettingsTab
                      settings={settings}
                      updateSettings={updateSettings}
                    />
                  </TabsContent>
                </div>
              </Tabs>

              {/* Save/Discard Actions */}
              <Card className="border-2 border-primary/20 bg-card sticky bottom-0 p-4" data-tutorial="save-button">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {lastSaved ? (
                      <span>Last saved: {lastSaved.toLocaleTimeString()}</span>
                    ) : (
                      <span>No changes saved yet</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={handleDiscard}
                      disabled={!hasChanges}
                    >
                      <X className="mr-2 h-4 w-4" />
                      Discard
                    </Button>
                    <Button 
                      onClick={handleSave}
                      disabled={!hasChanges}
                      className="bg-primary"
                    >
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </Button>
                  </div>
                </div>
                {hasChanges && (
                  <div className="mt-2 text-xs text-amber-500">
                    ⚠️ You have unsaved changes
                  </div>
                )}
              </Card>
            </div>
          </div>

          {/* Right Panel - Live Preview (40%) */}
          <div className="hidden lg:block lg:w-[40%] bg-muted/30 overflow-auto">
            <div className="sticky top-0 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Live Preview</h3>
                  <p className="text-xs text-muted-foreground">Updates in real-time</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex border border-border rounded-lg overflow-hidden">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`rounded-none ${previewZoom === 50 ? 'bg-primary text-primary-foreground' : ''}`}
                      onClick={() => setPreviewZoom(50)}
                    >
                      50%
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`rounded-none ${previewZoom === 75 ? 'bg-primary text-primary-foreground' : ''}`}
                      onClick={() => setPreviewZoom(75)}
                    >
                      75%
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`rounded-none ${previewZoom === 100 ? 'bg-primary text-primary-foreground' : ''}`}
                      onClick={() => setPreviewZoom(100)}
                    >
                      100%
                    </Button>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewFullscreen(true)}
                  >
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <AislePreview 
                settings={settings} 
                zoom={previewZoom}
                fullscreen={previewFullscreen}
                onCloseFullscreen={() => setPreviewFullscreen(false)}
              />

              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleViewFullAisle}
              >
                <Eye className="mr-2 h-4 w-4" />
                View Full Aisle
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Tutorial Overlay */}
      {showTutorial && currentTutorial && currentTutorial[tutorialStep - 1] && (
        <TutorialOverlay
          step={tutorialStep}
          totalSteps={currentTutorial.length}
          title={currentTutorial[tutorialStep - 1].title}
          description={currentTutorial[tutorialStep - 1].description}
          targetSelector={currentTutorial[tutorialStep - 1].targetSelector}
          position={currentTutorial[tutorialStep - 1].position}
          highlightPadding={currentTutorial[tutorialStep - 1].highlightPadding}
          onNext={handleTutorialNext}
          onPrev={handleTutorialPrev}
          onSkip={handleTutorialSkip}
          onComplete={handleTutorialComplete}
        />
      )}
    </div>
  );
}
