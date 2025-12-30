'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Upload, Info, Globe, Lock } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import TutorialTooltip from '@/components/onboarding/TutorialTooltip';

export default function UploadIP() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isTutorial = searchParams.get('tutorial') === 'true';
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    pricingModel: 'per-use',
    isPublic: true, // New field for public/private
    licensingFee: 2.50
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    if (isTutorial) {
      setTutorialStep(1);
    }
  }, [isTutorial]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast.error('File too large', { description: 'Maximum file size is 10MB' });
        return;
      }
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
      
      if (tutorialStep === 4) {
        setTimeout(() => setTutorialStep(5), 500);
      }
    }
  };

  const handleDescriptionChange = (e) => {
    const text = e.target.value;
    if (text.length <= 500) {
      setFormData({ ...formData, description: text });
      setCharCount(text.length);
    }
  };

      const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name || !formData.category || !file) {
          toast.error('Missing fields', { description: 'Please fill in all required fields' });
          return;
        }

        if (!accountAddress) {
          toast.error('Wallet not connected', { description: 'Please connect your Pera wallet first.' });
          return;
        }

        setIsLoading(true);
        const toastId = toast.loading("Starting IP creation...");

        try {
          // 1. Prepare Data
          const data = new FormData();
          data.append('walletAddress', accountAddress); // <--- CRITICAL FIX for "Wrong Wallet" issue
          data.append('name', formData.name);
          data.append('description', formData.description);
          data.append('category', formData.category);
          data.append('tags', formData.tags);
          data.append('licensable', formData.licensable);
          data.append('licenseFeeUsd', formData.licenseFeeUsd);
          data.append('isPublic', formData.isPublic);
          data.append('image', file);

          // Add stakeholders if you have them in state, otherwise it defaults to you
          data.append('stakeholders', JSON.stringify(stakeholders || []));

          // 2. STEP 1: Upload & Deploy Pool
          toast.loading("Uploading and deploying contract...", { id: toastId });

          const res1 = await fetch('/api/ip/mint-v2', {
            method: 'POST',
            body: data, // No headers needed for FormData, browser sets them
            headers: { 'Authorization': `Bearer ${token}` } // If using token auth
          });

          const step1 = await res1.json();
          if (!res1.ok) throw new Error(step1.error || "Deployment failed");

          // 3. Sign Deploy Txn
          toast.loading("Please sign the deployment transaction...", { id: toastId });
          const signedDeploy = await signTransactionGroup([new Uint8Array(Buffer.from(step1.transaction, 'base64'))]);

          // 4. STEP 2: Confirm Deploy & Get Init Txns
          toast.loading("Initializing Revenue Pool...", { id: toastId });
          const res2 = await fetch('/api/ip/mint-v2', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ 
              step: 'confirm_deploy', 
              ipAssetId: step1.ipAssetId, 
              signedTxn: Buffer.from(signedDeploy[0]).toString('base64') 
            })
          });

          const step2 = await res2.json();
          if (!res2.ok) throw new Error(step2.error || "Initialization failed");

          // 5. Sign Init Txns (Multiple)
          toast.loading(`Please sign ${step2.transactionCount} initialization transactions...`, { id: toastId });
          const initTxnsBytes = step2.transactions.map(t => new Uint8Array(Buffer.from(t, 'base64')));
          const signedInit = await signTransactionGroup(initTxnsBytes);

          // 6. STEP 3: Confirm Init & Get NFT Mint Txn
          toast.loading("Minting IP NFT...", { id: toastId });
          const res3 = await fetch('/api/ip/mint-v2', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ 
              step: 'confirm_init', 
              ipAssetId: step1.ipAssetId, 
              signedTxns: signedInit.map(t => Buffer.from(t).toString('base64')) 
            })
          });

          const step3 = await res3.json();
          if (!res3.ok) throw new Error(step3.error || "NFT Mint failed");

          // 7. Sign NFT Mint Txn
          toast.loading("Please sign the final NFT mint...", { id: toastId });
          const signedNft = await signTransactionGroup([new Uint8Array(Buffer.from(step3.transaction, 'base64'))]);

          // 8. FINAL: Confirm NFT
          const res4 = await fetch('/api/ip/mint-v2', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ 
              step: 'confirm_nft', 
              ipAssetId: step1.ipAssetId, 
              signedTxn: Buffer.from(signedNft[0]).toString('base64') 
            })
          });

          const final = await res4.json();
          if (!res4.ok) throw new Error(final.error);

          toast.success("IP Successfully Minted!", { id: toastId });

          // Redirect or clear form
          // router.push('/ip'); 

        } catch (error) {
          console.error(error);
          const msg = error.message.includes('balance') ? 'Insufficient ALGO balance (Need ~5 ALGO)' : error.message;
          toast.error(msg, { id: toastId });
        } finally {
          setIsLoading(false);
        }
      };
  
    // Mark tutorial as complete
    if (isTutorial && typeof window !== 'undefined') {
      const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
      completed['upload-ip'] = true;
      localStorage.setItem('onboarding_completed', JSON.stringify(completed));
      localStorage.removeItem('active_tutorial');
    }
    
    setTimeout(() => {
      router.push('/my-ip');
    }, 1000);
  };

  const tutorialSteps = [
    { id: 1, title: 'Welcome to IP Upload!', description: 'Let\'s upload your first IP asset. You can upload artwork, logos, patterns, and more!' },
    { id: 2, title: 'Choose Privacy Option', description: 'Decide if you want to share your IP globally for licensing (earn royalties) or keep it private for your own use.' },
    { id: 3, title: 'Enter IP Details', description: 'Give your IP a name and description. This helps others find and license your work if it\'s public.' },
    { id: 4, title: 'Upload Your File', description: 'Click here to upload your IP file. Supported formats: PNG, JPG, SVG (max 10MB).' },
    { id: 5, title: 'Set Category & Fee', description: 'Choose a category and set your licensing fee if it\'s public. For private IP, you can skip the fee.' },
    { id: 6, title: 'Submit for Review', description: 'Click submit to add your IP! Public IPs need approval (24-48 hours), private ones are ready immediately.' }
  ];

  const handleTutorialComplete = () => {
    setTutorialStep(0);
    
    // Ask if they want to do the other tutorial
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
        if (!completed['create-product']) {
          toast('Want to learn more?', {
            description: 'Try the Product Creation tutorial',
            action: {
              label: 'Start Tutorial',
              onClick: () => router.push('/product-designer?tutorial=true')
            }
          });
        }
      }
    }, 2000);
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Upload IP" />
      
      <div className="flex-1 p-4 md:p-8 flex items-center justify-center">
        <Card className="w-full max-w-2xl border-border bg-card">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold text-foreground">Submit Your Intellectual Property</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Privacy Toggle */}
              <div className="relative space-y-3 p-4 rounded-lg border-2 border-border bg-muted/30">
                {tutorialStep === 2 && (
                  <TutorialTooltip
                    step={2}
                    totalSteps={6}
                    title={tutorialSteps[1].title}
                    description={tutorialSteps[1].description}
                    position="bottom"
                    onNext={() => setTutorialStep(3)}
                    onPrev={() => setTutorialStep(1)}
                    onSkip={() => setTutorialStep(0)}
                    onComplete={handleTutorialComplete}
                  />
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="isPublic" className="text-base font-semibold">
                      {formData.isPublic ? 'Public IP' : 'Private IP'}
                    </Label>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p><strong>Public:</strong> Available in IP library for others to license. You earn royalties.</p>
                          <p className="mt-1"><strong>Private:</strong> Only you can see and use it. No cost when using in your products.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <div className="flex items-center gap-2">
                    {formData.isPublic ? (
                      <Globe className="h-4 w-4 text-blue-500" />
                    ) : (
                      <Lock className="h-4 w-4 text-gray-500" />
                    )}
                    <Switch
                      id="isPublic"
                      checked={formData.isPublic}
                      onCheckedChange={(checked) => setFormData({ ...formData, isPublic: checked })}
                    />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {formData.isPublic ? (
                    <>📢 Your IP will be available in the global library. Others can license it and you'll earn royalties per use.</>
                  ) : (
                    <>🔒 Your IP will be private. Only you can use it, and it won't add to your product costs.</>
                  )}
                </p>
              </div>

              {/* IP Name */}
              <div className="relative space-y-2">
                {tutorialStep === 3 && (
                  <TutorialTooltip
                    step={3}
                    totalSteps={6}
                    title={tutorialSteps[2].title}
                    description={tutorialSteps[2].description}
                    position="bottom"
                    onNext={() => setTutorialStep(4)}
                    onPrev={() => setTutorialStep(2)}
                    onSkip={() => setTutorialStep(0)}
                    onComplete={handleTutorialComplete}
                  />
                )}
                <Label htmlFor="name" className="text-foreground">IP Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Tiger Mascot Logo"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-background border-border"
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-foreground">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your IP and intended use..."
                  value={formData.description}
                  onChange={handleDescriptionChange}
                  className="bg-background border-border min-h-[120px]"
                />
                <p className="text-xs text-muted-foreground text-right">{charCount}/500</p>
              </div>

              {/* Category */}
              <div className="relative space-y-2">
                {tutorialStep === 5 && (
                  <TutorialTooltip
                    step={5}
                    totalSteps={6}
                    title={tutorialSteps[4].title}
                    description={tutorialSteps[4].description}
                    position="bottom"
                    onNext={() => setTutorialStep(6)}
                    onPrev={() => setTutorialStep(4)}
                    onSkip={() => setTutorialStep(0)}
                    onComplete={handleTutorialComplete}
                  />
                )}
                <Label htmlFor="category" className="text-foreground">Category *</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger className="bg-background border-border">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="logo">Logo</SelectItem>
                    <SelectItem value="artwork">Artwork</SelectItem>
                    <SelectItem value="pattern">Pattern</SelectItem>
                    <SelectItem value="typography">Typography</SelectItem>
                    <SelectItem value="photography">Photography</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* File Upload */}
              <div className="relative space-y-2">
                {tutorialStep === 4 && (
                  <TutorialTooltip
                    step={4}
                    totalSteps={6}
                    title={tutorialSteps[3].title}
                    description={tutorialSteps[3].description}
                    position="top"
                    onNext={() => setTutorialStep(5)}
                    onPrev={() => setTutorialStep(3)}
                    onSkip={() => setTutorialStep(0)}
                    onComplete={handleTutorialComplete}
                  />
                )}
                <Label className="text-foreground">File Upload *</Label>
                <div className="relative">
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    accept=".png,.jpg,.jpeg,.svg"
                    onChange={handleFileChange}
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-border rounded-lg cursor-pointer bg-background hover:bg-accent/50 transition-colors"
                  >
                    {preview ? (
                      <img src={preview} alt="Preview" className="h-full object-contain" />
                    ) : (
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-10 h-10 mb-3 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-muted-foreground">PNG, JPG, SVG (max 10MB)</p>
                      </div>
                    )}
                  </label>
                </div>
                {file && (
                  <p className="text-sm text-muted-foreground">Selected: {file.name}</p>
                )}
              </div>

              {/* Licensing Fee (only for public IP) */}
              {formData.isPublic && (
                <div className="space-y-3 p-4 rounded-lg border border-border bg-muted/20">
                  <div className="flex items-center gap-2">
                    <Label className="text-foreground">Licensing Fee (Per Use)</Label>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Earn this amount each time someone uses your IP in a product</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <Input
                      type="number"
                      step="0.25"
                      min="0.50"
                      value={formData.licensingFee}
                      onChange={(e) => setFormData({ ...formData, licensingFee: parseFloat(e.target.value) || 0.50 })}
                      className="pl-7 bg-background border-border"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Recommended: $1.50 - $5.00</p>
                </div>
              )}

              {/* Pricing Model */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label className="text-foreground">Pricing Model</Label>
                </div>
                <RadioGroup value={formData.pricingModel} onValueChange={(value) => setFormData({ ...formData, pricingModel: value })}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="per-use" id="per-use" />
                    <Label htmlFor="per-use" className="text-foreground cursor-pointer">
                      {formData.isPublic ? 'Per-Use Royalty' : 'Free for Own Use'}
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Submit Button */}
              <div className="relative">
                {tutorialStep === 6 && (
                  <TutorialTooltip
                    step={6}
                    totalSteps={6}
                    title={tutorialSteps[5].title}
                    description={tutorialSteps[5].description}
                    position="top"
                    onNext={() => setTutorialStep(0)}
                    onPrev={() => setTutorialStep(5)}
                    onSkip={() => setTutorialStep(0)}
                    onComplete={handleTutorialComplete}
                  />
                )}
                <Button type="submit" className="w-full bg-primary text-primary-foreground">
                  Submit for Review
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      
      {/* Initial Tutorial Tooltip */}
      {tutorialStep === 1 && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center">
          <div className="relative">
            <TutorialTooltip
              step={1}
              totalSteps={6}
              title={tutorialSteps[0].title}
              description={tutorialSteps[0].description}
              position="bottom"
              onNext={() => setTutorialStep(2)}
              onSkip={() => setTutorialStep(0)}
              onComplete={handleTutorialComplete}
            />
          </div>
        </div>
      )}
    </div>
  );
}
