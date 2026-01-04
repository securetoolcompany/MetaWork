'use client';

import { useState, useEffect, Suspense } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import Header from '@/components/layout/Header';
import { Save, X, Eye, Maximize2, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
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
  const { user, loading: authLoading } = useAuth();

  // --- Data State ---
  const [settings, setSettings] = useState(null);
  const [originalSettings, setOriginalSettings] = useState(null);
  const [userProducts, setUserProducts] = useState([]); 
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState('theme');
  const [lastSaved, setLastSaved] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPublished, setIsPublished] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // --- View State ---
  const [previewZoom, setPreviewZoom] = useState(75);
  const [previewFullscreen, setPreviewFullscreen] = useState(false);

  // --- Tutorial State ---
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(1);
  const [tutorialId, setTutorialId] = useState(null);
  const [currentTutorial, setCurrentTutorial] = useState(null);

  // 1. Load Real Creator Settings
  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
        router.push('/login?redirect=/aisle-settings');
        return;
    }

    const fetchSettings = async () => {
        try {
            // FIX: Fallback to ID if username is missing
            const identifier = user.username || user.id;
            const res = await fetch(`/api/aisle/${identifier}`);
            const data = await res.json();
            
            if (data.success && data.creator) {
                const dbData = data.creator;
                
                const mergedSettings = {
                    ...dbData,
                    // Ensure core fields exist
                    userId: user.id,
                    username: dbData.username || user.username, 
                    aisleSettings: {
                        theme: 'dark-professional',
                        accentColor: '#3b82f6',
                        tipJarEnabled: false,
                        showSalesCounter: true,
                        defaultSort: 'newest',
                        productsPerRow: 4,
                        adSettings: { header: true, sidebar: true },
                        ...dbData.aisleSettings
                    },
                    collections: dbData.collections || []
                };

                setSettings(mergedSettings);
                setOriginalSettings(JSON.parse(JSON.stringify(mergedSettings)));
                setIsPublished(dbData.aisleStatus === 'live');
            }
        } catch (error) {
            console.error("Failed to load settings:", error);
            toast.error("Failed to load aisle settings");
        } finally {
            setIsLoading(false);
        }
    };

    fetchSettings();
  }, [user, authLoading, router]);

  // 2. Fetch User Products
  useEffect(() => {
    if (!user) return;
    
    const fetchProducts = async () => {
       try {
         const res = await fetch('/api/products');
         const data = await res.json();
         if (data.success) {
            setUserProducts(data.products || []);
         }
       } catch (e) {
         console.error("Failed to load products", e);
       }
    };
    fetchProducts();
  }, [user]);

  // 3. Initialize Tutorial
  useEffect(() => {
    const tutorial = searchParams.get('tutorial');
    const tab = searchParams.get('tab');
    
    if (tutorial === 'true' && tab) {
      setActiveTab(tab);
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
          setTimeout(() => { setShowTutorial(true); }, 800);
        }
      }
    }
  }, [searchParams]);

  // 4. Change Detection
  useEffect(() => {
    if (settings && originalSettings) {
      const changed = JSON.stringify(settings) !== JSON.stringify(originalSettings);
      setHasChanges(changed);
    }
  }, [settings, originalSettings]);

  // --- Handlers ---

  const updateSettings = (path, value) => {
    setSettings(prev => {
      const newSettings = { ...prev };
      // Handle deep updates (e.g. 'aisleSettings.theme')
      const keys = path.split('.');
      
      if (keys.length === 1) {
         newSettings[keys[0]] = value;
      } else {
         let current = newSettings;
         for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) current[keys[i]] = {};
            current = current[keys[i]];
         }
         current[keys[keys.length - 1]] = value;
      }
      return newSettings;
    });
  };

  const handlePublishToggle = async (checked) => {
     setIsPublished(checked);
     try {
        await fetch('/api/admin/platform-settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: user.id, // FIX: Send User ID
                username: user.username, // Send username if available
                aisleStatus: checked ? 'live' : 'draft' 
            })
        });
        toast.success(checked ? 'Aisle is now LIVE!' : 'Aisle is now hidden (Draft)');
     } catch (e) {
        toast.error('Failed to update status');
        setIsPublished(!checked);
     }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
        // Use a generic update endpoint or reuse platform-settings
        const res = await fetch('/api/admin/platform-settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: user.id, // FIX: Always send ID
                ...settings
            })
        });

        if (!res.ok) throw new Error('Save failed');
        
        toast.success('Settings saved successfully!');
        setOriginalSettings(JSON.parse(JSON.stringify(settings)));
        setHasChanges(false);
        setLastSaved(new Date());
    } catch (e) {
        console.error(e);
        toast.error("Failed to save settings");
    } finally {
        setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    setSettings(JSON.parse(JSON.stringify(originalSettings)));
    setHasChanges(false);
    toast.info('Changes discarded');
  };

  const handleViewFullAisle = () => {
    // FIX: Fallback to ID if username is missing
    const identifier = settings?.username || settings?.userId || user?.id;
    if (identifier) {
        window.open(`/aisle/${identifier}`, '_blank');
    } else {
        toast.error("Could not determine aisle URL. Please save your profile.");
    }
  };

  // --- Tutorial Handlers ---
  const handleTutorialNext = () => {
    if (tutorialStep < currentTutorial.length) setTutorialStep(tutorialStep + 1);
  };
  const handleTutorialPrev = () => {
    if (tutorialStep > 1) setTutorialStep(tutorialStep - 1);
  };
  const handleTutorialSkip = () => {
    setShowTutorial(false);
    toast.info('Tutorial skipped');
  };
  const handleTutorialComplete = () => {
    setShowTutorial(false);
    if (typeof window !== 'undefined') {
      const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
      completed[tutorialId] = true;
      localStorage.setItem('onboarding_completed', JSON.stringify(completed));
    }
  };

  if (authLoading || isLoading || !settings) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading your aisle...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      
      <div className="flex-1 overflow-hidden">
        <div className="flex h-full">
          {/* Left Panel - Settings Controls */}
          <div className="flex-1 lg:w-[60%] overflow-auto border-r border-border">
            <div className="p-6 space-y-6">
              
              {/* Header with Publish Toggle */}
              <div className="flex items-center justify-between bg-muted/20 p-4 rounded-lg border border-border">
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Aisle Settings</h1>
                  <p className="text-sm text-muted-foreground">
                    Editing: <span className="font-semibold text-primary">{settings.username || 'My Aisle'}</span>
                  </p>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Label htmlFor="publish-mode" className="text-sm font-medium">
                            {isPublished ? 'Published' : 'Draft Mode'}
                        </Label>
                        <Switch 
                            id="publish-mode" 
                            checked={isPublished}
                            onCheckedChange={handlePublishToggle}
                            className="data-[state=checked]:bg-green-600"
                        />
                    </div>
                    <Button
                      variant="outline"
                      className="gap-2"
                      onClick={handleViewFullAisle}
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Live
                    </Button>
                </div>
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
                    <ThemeBrandingTab settings={settings} updateSettings={updateSettings} />
                  </TabsContent>
                  
                  <TabsContent value="collections" className="space-y-6 m-0">
                    <CollectionsTab
                      settings={settings}
                      updateSettings={updateSettings}
                      tutorialActive={showTutorial && tutorialId === 'aisle-collections'}
                      tutorialStep={tutorialStep}
                      onTutorialAdvance={handleTutorialNext}
                      enableMongoSync={true} 
                    />
                  </TabsContent>
                  
                  <TabsContent value="layout" className="space-y-6 m-0">
                    <LayoutDisplayTab settings={settings} updateSettings={updateSettings} />
                  </TabsContent>
                  
                  <TabsContent value="revenue" className="space-y-6 m-0">
                    <RevenueSettingsTab settings={settings} updateSettings={updateSettings} />
                  </TabsContent>
                </div>
              </Tabs>

              {/* Save Bar */}
              <Card className="border-2 border-primary/20 bg-card sticky bottom-0 p-4 shadow-lg" data-tutorial="save-button">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {lastSaved ? <span>Last saved: {lastSaved.toLocaleTimeString()}</span> : <span>Unsaved changes</span>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={handleDiscard} disabled={!hasChanges || isSaving}>
                      <X className="mr-2 h-4 w-4" /> Discard
                    </Button>
                    <Button onClick={handleSave} disabled={!hasChanges || isSaving} className="bg-primary">
                      {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      Save Changes
                    </Button>
                  </div>
                </div>
                {hasChanges && <div className="mt-2 text-xs text-amber-500">⚠️ You have unsaved changes</div>}
              </Card>
            </div>
          </div>

          {/* Right Panel - Live Preview */}
          <div className="hidden lg:block lg:w-[40%] bg-muted/30 overflow-auto border-l border-border">
            <div className="sticky top-0 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                     <Eye className="h-4 w-4" /> Preview
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex border border-border rounded-lg overflow-hidden bg-background">
                    {[50, 75, 100].map(z => (
                        <button
                          key={z}
                          onClick={() => setPreviewZoom(z)}
                          className={`px-3 py-1 text-xs transition-colors ${previewZoom === z ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                        >
                          {z}%
                        </button>
                    ))}
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setPreviewFullscreen(true)}>
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <AislePreview 
                settings={settings} 
                products={userProducts}
                zoom={previewZoom}
                fullscreen={previewFullscreen}
                onCloseFullscreen={() => setPreviewFullscreen(false)}
              />
              
              <div className="text-center">
                 <Button variant="link" onClick={handleViewFullAisle} className="text-muted-foreground gap-1">
                    Preview as Visitor <ExternalLink className="h-3 w-3" />
                 </Button>
              </div>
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
