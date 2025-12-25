'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Grid3x3, List, Edit, TrendingUp, Trash2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import { ipAssets } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import IPEditDialog from '@/components/ip/IPEditDialog';
import TutorialOverlay from '@/components/onboarding/TutorialOverlay';
import { toast } from 'sonner';

export default function MyIP() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isTutorial = searchParams.get('tutorial') === 'true';
  
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [editingIP, setEditingIP] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    if (isTutorial) {
      setTutorialStep(1);
    }
  }, [isTutorial]);

  const filteredAssets = ipAssets.filter(asset => {
    if (filter === 'all') return true;
    return asset.status === filter;
  });

  const getStatusBadge = (status) => {
    const variants = {
      approved: { className: 'bg-green-600', label: 'Approved' },
      pending: { className: 'bg-yellow-600', label: 'Pending Review' },
      rejected: { className: 'bg-red-600', label: 'Rejected' }
    };
    return variants[status] || variants.pending;
  };

  const handleEdit = (asset) => {
    setEditingIP(asset);
    setEditDialogOpen(true);
    
    // If in tutorial at step 2 (just clicked Edit), advance to step 3 automatically
    if (tutorialStep === 2) {
      setTimeout(() => setTutorialStep(3), 1200);
    }
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
    
    // If in tutorial and dialog closes after saving (step 9), advance to final step
    if (tutorialStep === 9) {
      setTimeout(() => setTutorialStep(10), 500);
    }
  };

  const handleTutorialNext = () => {
    const currentStep = tutorialSteps[tutorialStep - 1];
    
    // Special handling for steps that require actions
    if (currentStep?.requiresAction) {
      if (tutorialStep === 2 && !editDialogOpen) {
        toast.info('Please click the Edit button', {
          description: 'Click the highlighted Edit button to continue'
        });
        return;
      }
      
      if (tutorialStep === 9 && editDialogOpen) {
        toast.info('Please save your changes', {
          description: 'Click "Save Changes" to continue the tutorial'
        });
        return;
      }
    }
    
    setTutorialStep(tutorialStep + 1);
  };

  const handleTutorialSkip = () => {
    setTutorialStep(0);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('active_tutorial');
    }
  };

  const handleTutorialComplete = () => {
    setTutorialStep(0);
    
    // Mark tutorial as complete
    if (typeof window !== 'undefined') {
      const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
      completed['edit-ip'] = true;
      localStorage.setItem('onboarding_completed', JSON.stringify(completed));
      localStorage.removeItem('active_tutorial');
    }
  };

  const tutorialSteps = [
    {
      id: 1,
      title: 'Welcome to IP Editing! 🎨',
      description: 'Learn how to manage your IP assets! We\'ll walk through every field you can edit: name, description, category, tags, visibility, and licensing fees. Let\'s get started!',
      targetSelector: null,
      position: 'center'
    },
    {
      id: 2,
      title: 'Step 1: Select an IP to Edit',
      description: 'Click the "Edit" button on the Dragon Logo card below to open the editing dialog.',
      targetSelector: '#ip-card-0',
      position: 'bottom',
      requiresAction: true
    },
    {
      id: 3,
      title: 'Edit IP Name',
      description: 'This is the display name for your IP. Make it clear and descriptive! Try changing it now - maybe add "2024" or "Premium" to the end.',
      targetSelector: '#ip-name-field',
      position: 'right'
    },
    {
      id: 4,
      title: 'Edit Description',
      description: 'Describe what your IP is and how it can be used. This helps others understand your artwork. Feel free to add more details to the description!',
      targetSelector: '#ip-description-field',
      position: 'right'
    },
    {
      id: 5,
      title: 'Set Category',
      description: 'Choose the category that best fits your IP. This helps with organization and discoverability. Click the dropdown to see all options!',
      targetSelector: '#ip-category-field',
      position: 'right'
    },
    {
      id: 6,
      title: 'Add Tags',
      description: 'Tags help others find your IP when searching. Add keywords separated by commas. Try adding tags like "professional", "modern", or "bold"!',
      targetSelector: '#ip-tags-field',
      position: 'right'
    },
    {
      id: 7,
      title: 'Public vs Private Toggle 🔒',
      description: 'PUBLIC IP: Available in global library, earns royalties. PRIVATE IP: Only you can use, NO COST in your products. Toggle this switch to see the difference!',
      targetSelector: '#ip-visibility-toggle',
      position: 'left'
    },
    {
      id: 8,
      title: 'Set Licensing Fee 💰',
      description: 'This is CRITICAL for earnings! Set how much you earn each time someone uses your IP in a product. Recommended: $1.50-$5.00. Try changing the value to see the impact analysis!',
      targetSelector: '#ip-licensing-fee',
      position: 'left'
    },
    {
      id: 9,
      title: 'Save Your Changes',
      description: 'Great work! Now click "Save Changes" to apply all your edits. Your changes take effect immediately!',
      targetSelector: '#ip-save-button',
      position: 'top',
      requiresAction: true
    },
    {
      id: 10,
      title: 'Tutorial Complete! 🎉',
      description: 'You\'ve learned how to edit your IP! Key tips:\n\n• Update names and descriptions for clarity\n• Use tags for better discoverability\n• Adjust licensing fees based on demand\n• Toggle Public/Private as needed\n\nYou can edit any IP anytime from this page!',
      targetSelector: null,
      position: 'center'
    }
  ];

  // Get current tutorial step config
  const currentTutorialStep = tutorialSteps[tutorialStep - 1];
  const shouldShowTutorial = tutorialStep > 0 && tutorialStep <= tutorialSteps.length;

  return (
    <div className="flex flex-col h-full">
      <Header title="My Intellectual Property" />
      
      <div className="flex-1 p-4 md:p-8 space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <Tabs value={filter} onValueChange={setFilter} className="w-full sm:w-auto">
              <TabsList className="bg-card border border-border w-full sm:w-auto">
                <TabsTrigger value="all" className="flex-1 sm:flex-initial">All</TabsTrigger>
                <TabsTrigger value="approved" className="flex-1 sm:flex-initial">Approved</TabsTrigger>
                <TabsTrigger value="pending" className="flex-1 sm:flex-initial">Pending</TabsTrigger>
                <TabsTrigger value="rejected" className="flex-1 sm:flex-initial">Rejected</TabsTrigger>
              </TabsList>
            </Tabs>
            
            <div className="flex gap-2">
              <div className="flex gap-2 flex-1 sm:flex-initial">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="flex-1 sm:flex-initial"
                >
                  <Grid3x3 className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Grid</span>
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="flex-1 sm:flex-initial"
                >
                  <List className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">List</span>
                </Button>
              </div>
              <Button onClick={() => router.push('/upload-ip')} size="sm" className="bg-primary flex-1 sm:flex-initial">
                <Upload className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Upload New IP</span>
                <span className="sm:hidden">Upload</span>
              </Button>
            </div>
          </div>
        </div>

        {/* IP Display */}
        {viewMode === 'grid' ? (
          // Grid View
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredAssets.map((asset, index) => (
              <Card
                key={asset.id}
                id={`ip-card-${index}`}
                className="group border-border bg-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
              >
                <div className="aspect-square relative overflow-hidden bg-muted">
                  <img
                    src={asset.imageUrl}
                    alt={asset.name}
                    className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge className={getStatusBadge(asset.status).className}>
                      {getStatusBadge(asset.status).label}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-3 sm:p-4 space-y-2">
                  <h3 className="font-semibold text-foreground text-base sm:text-lg line-clamp-1">{asset.name}</h3>
                  <p className="text-xs text-muted-foreground">{asset.category}</p>
                  <div className="flex items-center justify-between pt-2 text-xs sm:text-sm">
                    <span className="text-muted-foreground">Used in {asset.usageCount} products</span>
                  </div>
                  <div className="font-semibold text-green-500 text-base sm:text-lg">
                    ${asset.earnings.toFixed(2)}
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEdit(asset)}>
                      <Edit className="h-3 w-3 sm:mr-1" />
                      <span className="hidden sm:inline">Edit</span>
                    </Button>
                    <Button size="sm" variant="outline">
                      <TrendingUp className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="outline">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          // List View
          <div className="space-y-3">
            {filteredAssets.map((asset) => (
              <Card key={asset.id} className="border-border bg-card hover:shadow-lg transition-shadow">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex gap-3 sm:gap-4">
                    {/* Image */}
                    <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                      <img
                        src={asset.imageUrl}
                        alt={asset.name}
                        className="object-cover w-full h-full"
                      />
                    </div>
                    
                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-2">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-foreground text-base sm:text-lg mb-1 truncate">{asset.name}</h3>
                          <p className="text-xs text-muted-foreground">{asset.category}</p>
                        </div>
                        <Badge className={cn(
                          'self-start',
                          getStatusBadge(asset.status).className
                        )}>
                          {getStatusBadge(asset.status).label}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Usage</p>
                          <p className="font-semibold text-foreground">{asset.usageCount} products</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Earnings</p>
                          <p className="font-semibold text-green-500">${asset.earnings.toFixed(2)}</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(asset)}>
                          <Edit className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                        <Button size="sm" variant="outline">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          Stats
                        </Button>
                        <Button size="sm" variant="outline">
                          <Trash2 className="h-3 w-3 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {filteredAssets.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-muted p-6 mb-4">
              <Upload className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No IP assets found</h3>
            <p className="text-muted-foreground mb-6">Upload your first IP to get started</p>
            <Button onClick={() => router.push('/upload-ip')}>
              <Upload className="mr-2 h-4 w-4" />
              Upload New IP
            </Button>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <IPEditDialog
        ipAsset={editingIP}
        open={editDialogOpen}
        onOpenChange={handleEditDialogClose}
        tutorialStep={tutorialStep}
      />

      {/* Tutorial Overlay */}
      {shouldShowTutorial && (
        <TutorialOverlay
          step={tutorialStep}
          totalSteps={tutorialSteps.length}
          title={currentTutorialStep.title}
          description={currentTutorialStep.description}
          targetSelector={currentTutorialStep.targetSelector}
          position={currentTutorialStep.position}
          onNext={handleTutorialNext}
          onPrev={() => setTutorialStep(tutorialStep - 1)}
          onSkip={handleTutorialSkip}
          onComplete={handleTutorialComplete}
          hideNextButton={currentTutorialStep.requiresAction}
        />
      )}
    </div>
  );
}
