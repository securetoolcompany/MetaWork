'use client';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

import { useState, useEffect, Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Palette, Edit, BarChart3, Trash2, Grid3x3, List, ExternalLink, Wand2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { userProducts } from '@/lib/mock-data';
import ProductEditDialog from '@/components/products/ProductEditDialog';
import { cn } from '@/lib/utils';
import TutorialOverlay from '@/components/onboarding/TutorialOverlay';
import { toast } from 'sonner';

export default function MyProductsPage() {
  return (
    <Suspense fallback={null}>
      <MyProductsInner />
    </Suspense>
  );
}

function MyProductsInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isTutorial = searchParams.get('tutorial') === 'true';
  
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [editingProduct, setEditingProduct] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    if (isTutorial) {
      setTutorialStep(1);
    }
  }, [isTutorial]);

  const filteredProducts = userProducts.filter(product => {
    if (filter === 'all') return true;
    if (filter === 'published') return product.status === 'live';
    if (filter === 'draft') return product.status === 'draft';
    return true;
  });

  const handleEdit = (product) => {
    setEditingProduct(product);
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
      completed['edit-product'] = true;
      localStorage.setItem('onboarding_completed', JSON.stringify(completed));
      localStorage.removeItem('active_tutorial');
    }
  };

  const tutorialSteps = [
    {
      id: 1,
      title: 'Welcome to Product Editing! 🛍️',
      description: 'Learn how to manage your products! We\'ll walk through every field: name, description, tags, Aisle visibility, pricing, and cost breakdowns. Let\'s get started!',
      targetSelector: null,
      position: 'center'
    },
    {
      id: 2,
      title: 'Step 1: Select a Product to Edit',
      description: 'Click the "Edit" button on the Dragon Fighter Tee card below to open the editing dialog.',
      targetSelector: '#product-card-0',
      position: 'bottom',
      requiresAction: true
    },
    {
      id: 3,
      title: 'Edit Product Name',
      description: 'This is the name customers see on your Aisle. Make it catchy and descriptive! Try changing it now - maybe add "Limited Edition" or "Premium".',
      targetSelector: '#product-name-field',
      position: 'right'
    },
    {
      id: 4,
      title: 'Edit Description',
      description: 'This tells customers about your product. Be detailed and engaging! Feel free to add more information to make it appealing.',
      targetSelector: '#product-description-field',
      position: 'right'
    },
    {
      id: 5,
      title: 'Add Product Tags',
      description: 'Tags help customers find your product. Add keywords separated by commas. Try adding tags like "trendy", "bestseller", or "new"!',
      targetSelector: '#product-tags-field',
      position: 'right'
    },
    {
      id: 6,
      title: 'Aisle Visibility Toggle 🌐',
      description: 'Control if your product is LISTED (visible on your Aisle for purchase) or UNLISTED (hidden but preserved). Toggle this switch to see the difference!',
      targetSelector: '#product-visibility',
      position: 'left'
    },
    {
      id: 7,
      title: 'Set Your Selling Price 💰',
      description: 'This is CRITICAL for profits! Set your retail price here. The suggested price is 150% markup. Try changing it to see how it affects your profit margin!',
      targetSelector: '#product-price-field',
      position: 'left'
    },
    {
      id: 8,
      title: 'Review Cost Breakdown',
      description: 'See exactly where your costs come from: base product + IP royalties = total cost. Your profit is retail price minus costs. Green margin = good profit!',
      targetSelector: '#product-pricing',
      position: 'left'
    },
    {
      id: 9,
      title: 'Save Your Changes',
      description: 'Excellent work! Now click "Save Changes" to apply all your edits. Changes take effect immediately on your Aisle!',
      targetSelector: '#product-save-button',
      position: 'top',
      requiresAction: true
    },
    {
      id: 10,
      title: 'Tutorial Complete! 🎉',
      description: 'You\'ve learned how to manage products! Key tips:\n\n• Watch profit margins in cost breakdown\n• Use Aisle visibility to control sales\n• Update prices based on performance\n• Keep descriptions engaging\n\nYou can edit any product anytime from this page!',
      targetSelector: null,
      position: 'center'
    }
  ];

  // Get current tutorial step config
  const currentTutorialStep = tutorialSteps[tutorialStep - 1];
  const shouldShowTutorial = tutorialStep > 0 && tutorialStep <= tutorialSteps.length;

  return (
    <div className="flex flex-col h-full">
      <Header title="My Products" />
      
      <div className="flex-1 p-4 md:p-8 space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-full sm:w-40 bg-card border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-full sm:w-48 bg-card border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="best-selling">Best Selling</SelectItem>
                <SelectItem value="highest-earning">Highest Earning</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* View Toggle */}
          <div className="flex gap-2">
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
        </div>

        {/* Products Display */}
        {filteredProducts.length > 0 ? (
          viewMode === 'grid' ? (
            // Grid View
            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product, index) => (
                <Card
                  key={product.id}
                  id={`product-card-${index}`}
                  className="group border-border bg-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
                >
                  <div className="aspect-square relative overflow-hidden bg-muted">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute top-2 right-2">
                      <Badge className={product.status === 'live' ? 'bg-green-600' : 'bg-gray-600'}>
                        {product.status === 'live' ? 'Live' : 'Draft'}
                      </Badge>
                    </div>
                    {!product.isPublic && product.status === 'live' && (
                      <div className="absolute top-2 left-2">
                        <Badge className="bg-orange-600">
                          Unlisted
                        </Badge>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3 sm:p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-foreground text-base sm:text-lg mb-1 line-clamp-1">{product.name}</h3>
                      <p className="text-xs text-muted-foreground">{product.baseProduct}</p>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-base sm:text-lg font-bold text-foreground">${product.price}</span>
                      <span className="text-xs sm:text-sm text-muted-foreground">{product.salesCount} sold</span>
                    </div>
                    <div className="font-semibold text-green-500 text-sm sm:text-base">
                      ${product.earnings.toFixed(2)} earned
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEdit(product)}>
                        <Edit className="h-3 w-3 sm:mr-1" />
                        <span className="hidden sm:inline">Edit</span>
                      </Button>
                      <Link href={`/product/creator?productId=${product.id}`}>
                        <Button size="sm" variant="outline" className="gap-1" title="Edit in Creator">
                          <Wand2 className="h-3 w-3" />
                          <span className="hidden sm:inline text-xs">Design</span>
                        </Button>
                      </Link>
                      <Link href="/showroom" target="_blank">
                        <Button size="sm" variant="outline" className="gap-1">
                          <ExternalLink className="h-3 w-3" />
                          <span className="hidden sm:inline text-xs">View</span>
                        </Button>
                      </Link>
                      <Button size="sm" variant="outline">
                        <BarChart3 className="h-3 w-3" />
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
              {filteredProducts.map((product) => (
                <Card key={product.id} className="border-border bg-card hover:shadow-lg transition-shadow">
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex gap-3 sm:gap-4">
                      {/* Image */}
                      <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="object-cover w-full h-full"
                        />
                      </div>
                      
                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-2">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-foreground text-base sm:text-lg mb-1 truncate">{product.name}</h3>
                            <p className="text-xs text-muted-foreground">{product.baseProduct}</p>
                          </div>
                          <div className="flex gap-2 self-start">
                            <Badge className={cn(
                              product.status === 'live' ? 'bg-green-600' : 'bg-gray-600'
                            )}>
                              {product.status === 'live' ? 'Live' : 'Draft'}
                            </Badge>
                            {!product.isPublic && product.status === 'live' && (
                              <Badge className="bg-orange-600">
                                Unlisted
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mb-3">
                          <div>
                            <p className="text-xs text-muted-foreground">Price</p>
                            <p className="font-semibold text-foreground">${product.price}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Sales</p>
                            <p className="font-semibold text-foreground">{product.salesCount} units</p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-xs text-muted-foreground">Earnings</p>
                            <p className="font-semibold text-green-500">${product.earnings.toFixed(2)}</p>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleEdit(product)}>
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          <Link href={`/product/creator?productId=${product.id}`}>
                            <Button size="sm" variant="outline" className="gap-1">
                              <Wand2 className="h-3 w-3 mr-1" />
                              Edit in Creator
                            </Button>
                          </Link>
                          <Link href="/showroom" target="_blank">
                            <Button size="sm" variant="outline" className="gap-1">
                              <ExternalLink className="h-3 w-3" />
                              View in Showroom
                            </Button>
                          </Link>
                          <Button size="sm" variant="outline">
                            <BarChart3 className="h-3 w-3 mr-1" />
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
          )
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <div className="rounded-full bg-muted p-6 mb-4">
              <Palette className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No products yet</h3>
            <p className="text-muted-foreground mb-6">Create your first product to get started</p>
            <div className="flex gap-3">
              <Button onClick={() => router.push('/product/creator')}>
                <Wand2 className="mr-2 h-4 w-4" />
                Create with Printful
              </Button>
              <Button variant="outline" onClick={() => router.push('/product-designer')}>
                <Palette className="mr-2 h-4 w-4" />
                Use Basic Designer
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <ProductEditDialog
        product={editingProduct}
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
