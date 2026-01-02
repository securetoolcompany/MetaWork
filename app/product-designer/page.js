'use client';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import ProductSelector from '@/components/designer/ProductSelector';
import DesignCanvas from '@/components/designer/DesignCanvas';
import TutorialOverlay from '@/components/onboarding/TutorialOverlay';
import { toast } from 'sonner';

export default function ProductDesignerPage() {
  return (
    <Suspense fallback={null}>
      <ProductDesignerInner />
    </Suspense>
  );
}

function ProductDesignerInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isTutorial = searchParams.get('tutorial') === 'true';
  
  const [step, setStep] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    if (isTutorial) {
      setTutorialStep(1);
    }
  }, [isTutorial]);

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    setStep(2);
    
    // If in tutorial at step 2, advance to step 3 after product is selected
    if (tutorialStep === 2) {
      setTimeout(() => setTutorialStep(3), 1000);
    }
  };

  const handleElementAdded = () => {
    // If in tutorial at step 4 (waiting for IP to be added), advance to step 5
    if (tutorialStep === 4) {
      setTimeout(() => setTutorialStep(5), 800);
    }
  };

  const handleTutorialNext = () => {
    const currentStep = tutorialSteps[tutorialStep - 1];
    
    // Special handling for steps that require actions
    if (currentStep?.requiresAction) {
      if (tutorialStep === 2 && step === 1) {
        toast.info('Please select the Men\'s T-Shirt to continue', {
          description: 'Click on the highlighted product card'
        });
        return;
      }
      
      if (tutorialStep === 4 && step === 2) {
        toast.info(currentStep.actionHelp || 'Please complete the required action', {
          description: 'Follow the instructions above'
        });
        return;
      }
      
      if (tutorialStep === 6 && step === 2) {
        toast.info(currentStep.actionHelp || 'Please complete the required action', {
          description: 'Click the Submit Design button to continue'
        });
        return;
      }
    }
    
    // For other steps, advance normally
    setTutorialStep(tutorialStep + 1);
  };

  const handleTutorialSkip = () => {
    setTutorialStep(0);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('active_tutorial');
    }
  };

  const tutorialSteps = [
    {
      id: 1,
      title: 'Welcome to Product Designer! 🎨',
      description: 'Let\'s create your first product together! You\'ll learn to: (1) Select a product, (2) Add your IP design, (3) Save the design, and (4) Publish to your Aisle where customers can buy it.',
      targetSelector: null,
      position: 'center',
      showOnStep: 1
    },
    {
      id: 2,
      title: 'Step 1: Select a Product',
      description: 'Click on the "Men\'s T-Shirt" card below to start designing. This will be the base product for your design. (You must click it to continue!)',
      targetSelector: '#product-card-1',
      position: 'bottom',
      showOnStep: 1,
      requiresAction: true
    },
    {
      id: 3,
      title: 'Welcome to the Design Canvas! ✨',
      description: 'This is where the magic happens! You have: (Left) Tools to add IP, text & shapes, (Center) The canvas to design on, (Right) Layers to manage elements.',
      targetSelector: null,
      position: 'center',
      showOnStep: 2
    },
    {
      id: 4,
      title: 'Step 2: Add Your IP Design',
      description: 'Click on ANY image from your IP library on the left to add it to your T-shirt. These are your approved artworks that you can use. Click one now!',
      targetSelector: '#ip-selector',
      position: 'right',
      showOnStep: 2,
      requiresAction: true,
      actionHelp: 'Click any IP image to continue'
    },
    {
      id: 5,
      title: 'Great! Your Design is On the Canvas 🎉',
      description: 'You can drag it to reposition, and add more elements if you want. You\'ll see it in the Layers panel on the right. Now let\'s save this product!',
      targetSelector: '#layers-panel',
      position: 'left',
      showOnStep: 2
    },
    {
      id: 6,
      title: 'Step 3: Submit Your Design',
      description: 'Click "Submit Design" to save this product. This creates the product and adds it to "My Products" where you\'ll set pricing next.',
      targetSelector: '#submit-actions',
      position: 'left',
      showOnStep: 2,
      requiresAction: true,
      actionHelp: 'Click "Submit Design" button'
    },
    {
      id: 7,
      title: 'Step 4: What Happens Next 🚀',
      description: 'After clicking Submit, you\'ll go to "My Products" where you can:\n\n• Set your retail price\n• See cost breakdown & profit\n• Publish to your Aisle (your online storefront)\n• Edit anytime\n\nYour Aisle is where customers discover and buy your products!',
      targetSelector: null,
      position: 'center',
      showOnStep: 2
    }
  ];

  // Get current tutorial step config
  const currentTutorialStep = tutorialSteps[tutorialStep - 1];
  const shouldShowTutorial = tutorialStep > 0 && 
                            tutorialStep <= tutorialSteps.length && 
                            currentTutorialStep?.showOnStep === step;

  const handleTutorialComplete = () => {
    setTutorialStep(0);
    
    // Mark tutorial as complete
    if (typeof window !== 'undefined') {
      const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
      completed['create-product'] = true;
      localStorage.setItem('onboarding_completed', JSON.stringify(completed));
      localStorage.removeItem('active_tutorial');
    }
    
    // Ask if they want to do the other tutorial
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
        if (!completed['upload-ip']) {
          // Show toast asking about IP upload tutorial
          import('sonner').then(({ toast }) => {
            toast('Want to learn more?', {
              description: 'Try the IP Upload tutorial to learn about licensing',
              action: {
                label: 'Start Tutorial',
                onClick: () => router.push('/upload-ip?tutorial=true')
              },
              duration: 10000
            });
          });
        }
      }
    }, 2000);
  };

  return (
    <div className="flex flex-col h-full">
      <Header title={step === 1 ? 'Choose Your Product' : 'Design Canvas'} />
      
      <div className="flex-1 overflow-auto">
        {step === 1 && (
          <div className="p-4 md:p-8">
            <div className="mb-6">
              <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-2">Select a Base Product</h2>
              <p className="text-sm md:text-base text-muted-foreground">Choose the product you want to design</p>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { id: 1, name: "Men's T-Shirt", price: 19.99, imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop" },
                { id: 2, name: "Women's T-Shirt", price: 19.99, imageUrl: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400&h=400&fit=crop" },
                { id: 3, name: "Unisex Hoodie", price: 39.99, imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop" },
                { id: 4, name: "11oz Mug", price: 12.99, imageUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400&h=400&fit=crop" },
                { id: 5, name: "Sticker Sheet", price: 8.99, imageUrl: "https://images.unsplash.com/photo-1527850484057-dcc2e1bb6dc7?w=400&h=400&fit=crop" },
                { id: 6, name: "Tote Bag", price: 16.99, imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&h=400&fit=crop" }
              ].map((product) => (
                <div
                  key={product.id}
                  id={`product-card-${product.id}`}
                  className="group border-2 border-border bg-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden rounded-lg cursor-pointer"
                  onClick={() => handleProductSelect(product)}
                >
                  <div className="aspect-square relative overflow-hidden bg-muted">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                    <div>
                      <h3 className="font-semibold text-foreground text-lg sm:text-xl mb-1">{product.name}</h3>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xl sm:text-2xl font-bold text-foreground">${product.price}</span>
                      <span className="text-primary font-semibold">Design This →</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {step === 2 && (
          <DesignCanvas 
            product={selectedProduct} 
            onBack={() => setStep(1)} 
            onElementAdded={handleElementAdded}
          />
        )}
      </div>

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
