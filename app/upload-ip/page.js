'use client';

import { useState, useEffect, Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Upload, Info, Globe, Lock, Plus, Trash2, ShieldCheck } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import TutorialTooltip from '@/components/onboarding/TutorialTooltip';
import { useWallet } from '@/lib/WalletContext';
import { useAuth } from '@/lib/AuthContext';
import InsufficientCreditsModal from '@/components/credits/InsufficientCreditsModal';
import { SUPER_CATEGORY_GROUPS } from '@/lib/ipCategories';
import CategoryPicker from '@/components/layout/CategoryPicker';

const bigintReplacer = (_key, value) => typeof value === 'bigint' ? value.toString() : value;

export default function UploadIPPage() {
  return (
    <Suspense fallback={null}>
      <UploadIPInner />
    </Suspense>
  );
}

function UploadIPInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isTutorial = searchParams.get('tutorial') === 'true';
  const isAuth = searchParams.get('mode') === 'auth';
  const { accountAddress, signTransactionGroup } = useWallet();
  const { getAuthHeader } = useAuth();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    pricingModel: 'per-use',
    isPublic: isAuth ? false : true,
    licensingFee: 2.50,
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreditsModal, setShowCreditsModal] = useState(false);

  const [stakeholders, setStakeholders] = useState([
    { address: '', percentage: 80, name: 'Creator' },
  ]);

  useEffect(() => { if (isTutorial) setTutorialStep(1); }, [isTutorial]);

  useEffect(() => {
    if (accountAddress) {
      setStakeholders(prev =>
        prev.map((s, i) => i === 0 ? { ...s, address: s.address || accountAddress } : s)
      );
    }
  }, [accountAddress]);

  const updateStakeholder = (i, field, value) => {
    setStakeholders(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s));
  };

  const totalAllocated = stakeholders.reduce((sum, s) => sum + (Number(s.percentage) || 0), 0);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File too large', { description: 'Maximum file size is 10MB' });
      return;
    }
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
    if (tutorialStep === 4) setTimeout(() => setTutorialStep(5), 500);
  };

  const handleDescriptionChange = (e) => {
    const text = e.target.value;
    if (text.length <= 500) {
      setFormData({ ...formData, description: text });
      setCharCount(text.length);
    }
  };

  // Auth mode: submit directly (no stakeholder step needed)
  // Token mode: advance to step 2
  const handleNextStep = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !file) {
      toast.error('Missing fields', { description: 'Please fill in name, at least one category, and upload a file.' });
      return;
    }
    if (!accountAddress) {
      toast.error('Wallet not connected', { description: 'Please connect your Pera wallet first.' });
      return;
    }
    if (isAuth) {
      // Auth mode skips Step 2 — go straight to submit
      handleSubmit(e);
    } else {
      setStakeholders(prev =>
        prev.map((s, i) => i === 0 ? { ...s, address: s.address || accountAddress } : s)
      );
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuth && totalAllocated > 80) {
      toast.error('Allocation exceeds 80%', { description: 'MetaWork keeps 20%. Your total cannot exceed 80%.' });
      return;
    }

    const validStakeholders = isAuth
      ? [{ address: accountAddress, percentage: 80, name: 'Creator' }]
      : stakeholders
          .filter(s => s.address && Number(s.percentage) > 0)
          .map(s => ({ address: s.address.trim(), percentage: Number(s.percentage), name: s.name || 'Stakeholder' }));

    setIsLoading(true);
    const authHeaders = getAuthHeader();
    const toastId = 'mint';

    try {
      toast.loading('Uploading to IPFS...', { id: toastId });
      const pinataData = new FormData();
      pinataData.append('file', file);
      const pinataRes = await fetch('/api/ipfs/upload', {
        method: 'POST',
        body: pinataData,
        headers: authHeaders,
      });
      const pinataJson = await pinataRes.json();
      if (!pinataRes.ok || !pinataJson.ipfsHash) throw new Error(pinataJson.error || 'IPFS upload failed');

      const mintPayload = {
        walletAddress: accountAddress,
        name: formData.name,
        description: formData.description,
        category: formData.category,
        assetType: isAuth ? 'auth' : 'token',          // ← FIX #1: routes to correct tab
        licensable: isAuth ? false : formData.isPublic,
        licenseFeeUsd: isAuth ? 0 : formData.licensingFee,
        isPublic: isAuth ? false : formData.isPublic,
        image: pinataJson.ipfsHash,
        stakeholders: validStakeholders,               // ← FIX #2: real stakeholders in token mode
        ...(isAuth && { authenticationType: true }),
      };

      toast.loading('Preparing NFT mint...', { id: toastId });
      const res1 = await fetch('/api/ip/mint-v2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify(mintPayload),
      });
      const data1 = await res1.json();
      if (!res1.ok) throw new Error(data1.error || 'Deployment failed');

      toast.loading('Sign NFT mint transaction...', { id: toastId });
      const signedNft = await signTransactionGroup([
        new Uint8Array(Buffer.from(data1.transaction, 'base64')),
      ]);
      if (!signedNft?.length) throw new Error('NFT signing cancelled');

      toast.loading('Confirming NFT on-chain...', { id: toastId });
      const res2 = await fetch('/api/ip/mint-v2', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          step: 'confirm_nft',
          ipAssetId: data1.ipAssetId,
          signedTxns: signedNft.map(t => Buffer.from(t).toString('base64')),
        }, bigintReplacer),
      });
      const data2 = await res2.json();
      if (!res2.ok) throw new Error(data2.error || 'NFT confirmation failed');

      toast.loading(`Sign ${data2.transactions.length} transactions to launch pool...`, { id: toastId });
      const poolTxns = data2.transactions.map(t => new Uint8Array(Buffer.from(t, 'base64')));
      const signedPool = await signTransactionGroup(poolTxns);
      if (!signedPool?.length) throw new Error('Pool signing cancelled');

      toast.loading('Finalising on-chain record...', { id: toastId });
      const res3 = await fetch('/api/ip/mint-v2', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          step: 'confirm_pool',
          ipAssetId: data1.ipAssetId,
          signedTxns: signedPool.map(t => Buffer.from(t).toString('base64')),
        }, bigintReplacer),
      });
      const final = await res3.json();
      if (!res3.ok) throw new Error(final.error);

      toast.success(isAuth ? 'Document Authenticated! 🔒' : 'IP Successfully Minted! 🎉', { id: toastId });

      if (isTutorial && typeof window !== 'undefined') {
        const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
        completed['upload-ip'] = true;
        localStorage.setItem('onboarding_completed', JSON.stringify(completed));
        localStorage.removeItem('active_tutorial');
      }
      setTimeout(() => router.push('/my-ip'), 1000);
    } catch (error) {
      console.error(error);
      toast.dismiss(toastId);
      if (error.message?.toLowerCase().includes('insufficient credits')) {
        setShowCreditsModal(true);
        return;
      }
      toast.error(
        error.message?.includes('balance')
          ? 'Insufficient ALGO balance (Need ~0.8 ALGO)'
          : error.message,
        { id: toastId }
      );
    } finally {
      setIsLoading(false);
    }
  };

  const tutorialSteps = [
    { id: 1, title: 'Welcome to IP Upload!', description: 'Let\'s upload your first IP asset. You can upload artwork, logos, patterns, and more!' },
    { id: 2, title: 'Choose Privacy Option', description: 'Decide if you want to share your IP globally for licensing (earn royalties) or keep it private for your own use.' },
    { id: 3, title: 'Enter IP Details', description: 'Give your IP a name and description. This helps others find and license your work if it\'s public.' },
    { id: 4, title: 'Upload Your File', description: 'Click here to upload your IP file. Supported formats: PNG, JPG, SVG (max 10MB).' },
    { id: 5, title: 'Set Categories & Fee', description: 'Choose categories and set your licensing fee if it\'s public.' },
    { id: 6, title: 'Submit for Review', description: 'Click submit to add your IP! Public IPs need approval (24-48 hours), private ones are ready immediately.' },
  ];

  const handleTutorialComplete = () => {
    setTutorialStep(0);
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
        if (!completed['create-product']) {
          toast('Want to learn more?', {
            description: 'Try the Product Creation tutorial',
            action: { label: 'Start Tutorial', onClick: () => router.push('/product-designer?tutorial=true') },
          });
        }
      }
    }, 2000);
  };

  // ───────────────────────────────────────────────────────────────────────────
  // STEP 1 FORM (shared layout for both auth + token modes)
  // ───────────────────────────────────────────────────────────────────────────
  const step1Form = (
    <form onSubmit={handleNextStep} className="space-y-6">

      {/* Auth: always-private notice | Token: privacy toggle */}
      {isAuth ? (
        <div className="flex items-center gap-3 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-500/5 px-4 py-3">
          <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <p className="text-sm text-emerald-700 dark:text-emerald-300">
            Authentication records are always <strong>private</strong>. Only your wallet address can access or share this document.
          </p>
        </div>
      ) : (
        <div className="relative space-y-3 p-4 rounded-lg border-2 border-border bg-muted/30">
          {tutorialStep === 2 && (
            <TutorialTooltip step={2} totalSteps={6} title={tutorialSteps[1].title} description={tutorialSteps[1].description}
              position="bottom" onNext={() => setTutorialStep(3)} onPrev={() => setTutorialStep(1)}
              onSkip={() => setTutorialStep(0)} onComplete={handleTutorialComplete} />
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Label htmlFor="isPublic" className="text-base font-semibold">
                {formData.isPublic ? 'Public IP' : 'Private IP'}
              </Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild><Info className="h-4 w-4 text-muted-foreground cursor-help" /></TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p><strong>Public:</strong> Available in IP library for others to license. You earn royalties.</p>
                    <p className="mt-1"><strong>Private:</strong> Only you can see and use it. No cost when using in your products.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="flex items-center gap-2">
              {formData.isPublic ? <Globe className="h-4 w-4 text-blue-500" /> : <Lock className="h-4 w-4 text-gray-500" />}
              <Switch id="isPublic" checked={formData.isPublic} onCheckedChange={(checked) => setFormData({ ...formData, isPublic: checked })} />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {formData.isPublic
              ? <>📢 Your IP will be available in the global library. Others can license it and you'll earn royalties per use.</>
              : <>🔒 Your IP will be private. Only you can use it, and it won't add to your product costs.</>}
          </p>
        </div>
      )}

      {/* Name */}
      <div className="relative space-y-2">
        {!isAuth && tutorialStep === 3 && (
          <TutorialTooltip step={3} totalSteps={6} title={tutorialSteps[2].title} description={tutorialSteps[2].description}
            position="bottom" onNext={() => setTutorialStep(4)} onPrev={() => setTutorialStep(2)}
            onSkip={() => setTutorialStep(0)} onComplete={handleTutorialComplete} />
        )}
        <Label htmlFor="name" className="text-foreground">
          {isAuth ? 'Document Title *' : 'IP Name *'}
        </Label>
        <Input
          id="name"
          placeholder={isAuth ? 'e.g., John Smith — Black Belt Certificate' : 'e.g., Tiger Mascot Logo'}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="bg-background border-border"
          required
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description" className="text-foreground">
          {isAuth ? 'Notes / Description' : 'Description'}
        </Label>
        <Textarea
          id="description"
          placeholder={isAuth
            ? 'e.g., Issued by Gracie Academy on May 25, 2026. Certifies completion of BJJ Black Belt curriculum.'
            : 'Describe your IP and intended use...'}
          value={formData.description}
          onChange={handleDescriptionChange}
          className="bg-background border-border min-h-[100px]"
        />
        <p className="text-xs text-muted-foreground text-right">{charCount}/500</p>
      </div>

      {/* File Upload */}
      <div className="relative space-y-2">
        {!isAuth && tutorialStep === 4 && (
          <TutorialTooltip step={4} totalSteps={6} title={tutorialSteps[3].title} description={tutorialSteps[3].description}
            position="top" onNext={() => setTutorialStep(5)} onPrev={() => setTutorialStep(3)}
            onSkip={() => setTutorialStep(0)} onComplete={handleTutorialComplete} />
        )}
        <Label className="text-foreground">
          {isAuth ? 'Upload Document *' : 'File Upload *'}
        </Label>
        {isAuth && (
          <p className="text-xs text-muted-foreground">Stored on IPFS and hashed to the blockchain — tamper-evident forever.</p>
        )}
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept={isAuth ? '.png,.jpg,.jpeg,.svg,.pdf' : '.png,.jpg,.jpeg,.svg'}
          onChange={handleFileChange}
        />
        <label
          htmlFor="file-upload"
          className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-lg cursor-pointer bg-background hover:bg-accent/50 transition-colors"
        >
          {preview ? (
            <img src={preview} alt="Preview" className="h-full object-contain" />
          ) : (
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-8 h-8 mb-3 text-muted-foreground" />
              <p className="mb-1 text-sm text-muted-foreground">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">
                {isAuth ? 'PNG, JPG, SVG, PDF (max 10MB)' : 'PNG, JPG, SVG (max 10MB)'}
              </p>
            </div>
          )}
        </label>
        {file && <p className="text-sm text-muted-foreground">Selected: {file.name}</p>}
      </div>

      {/* Categories */}
      <div className="relative" id="ip-category-field">
        {!isAuth && tutorialStep === 5 && (
          <TutorialTooltip step={5} totalSteps={6} title={tutorialSteps[4].title} description={tutorialSteps[4].description}
            position="bottom" onNext={() => setTutorialStep(6)} onPrev={() => setTutorialStep(4)}
            onSkip={() => setTutorialStep(0)} onComplete={handleTutorialComplete} />
        )}
        <CategoryPicker
          value={formData.category.join ? formData.category.join(',') : formData.category}
          onChange={v => setFormData({ ...formData, category: v })}
          superGroups={SUPER_CATEGORY_GROUPS}
        />
      </div>

      {/* Licensing Fee (token + public only) */}
      {!isAuth && formData.isPublic && (
        <div className="space-y-3 p-4 rounded-lg border border-border bg-muted/20">
          <div className="flex items-center gap-2">
            <Label className="text-foreground">Licensing Fee (Per Use)</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild><Info className="h-4 w-4 text-muted-foreground cursor-help" /></TooltipTrigger>
                <TooltipContent><p>Earn this amount each time someone uses your IP in a product</p></TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              type="number" step="0.25" min="0.50"
              value={formData.licensingFee}
              onChange={(e) => setFormData({ ...formData, licensingFee: parseFloat(e.target.value) || 0.50 })}
              className="pl-7 bg-background border-border"
            />
          </div>
          <p className="text-xs text-muted-foreground">Recommended: $1.50 - $5.00</p>
        </div>
      )}

      {/* Pricing Model (token only) */}
      {!isAuth && (
        <div className="space-y-3">
          <Label className="text-foreground">Pricing Model</Label>
          <RadioGroup value={formData.pricingModel} onValueChange={(value) => setFormData({ ...formData, pricingModel: value })}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="per-use" id="per-use" />
              <Label htmlFor="per-use" className="text-foreground cursor-pointer">
                {formData.isPublic ? 'Per-Use Royalty' : 'Free for Own Use'}
              </Label>
            </div>
          </RadioGroup>
        </div>
      )}

      {/* Submit / Next */}
      <div className="relative">
        {!isAuth && tutorialStep === 6 && (
          <TutorialTooltip step={6} totalSteps={6} title={tutorialSteps[5].title} description={tutorialSteps[5].description}
            position="top" onNext={() => setTutorialStep(0)} onPrev={() => setTutorialStep(5)}
            onSkip={() => setTutorialStep(0)} onComplete={handleTutorialComplete} />
        )}
        <Button
          type="submit"
          className={`w-full ${isAuth ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-primary text-primary-foreground'}`}
          disabled={isLoading}
        >
          {isAuth
            ? (isLoading ? 'Authenticating...' : 'Authenticate Document')
            : 'Next: Revenue Splits →'}
        </Button>
      </div>
    </form>
  );

  // ───────────────────────────────────────────────────────────────────────────
  // RENDER
  // ───────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 p-4 md:p-8 flex items-center justify-center">
        <Card className="w-full max-w-2xl border-border bg-card">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isAuth && <ShieldCheck className="h-5 w-5 text-emerald-500" />}
                <CardTitle className="text-2xl font-semibold text-foreground">
                  {isAuth
                    ? 'Authenticate a Document'
                    : (step === 1 ? 'Mint New IP' : 'Revenue Splits')}
                </CardTitle>
              </div>
              {!isAuth && (
                <span className="text-sm text-muted-foreground">Step {step} of 2</span>
              )}
            </div>
            {isAuth && (
              <CardDescription>
                Create an immutable, tamper-evident on-chain record. This document will be private — only you can access it.
              </CardDescription>
            )}
          </CardHeader>

          <CardContent>
            {/* Step 1 — shared form for both modes */}
            {step === 1 && step1Form}

            {/* Step 2 — stakeholders (token mode only) */}
            {step === 2 && !isAuth && (
              <form onSubmit={handleSubmit} className="space-y-6">

                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-foreground">MetaWork Platform Fee</p>
                    <p className="text-muted-foreground text-xs mt-0.5">Hard-coded to all mints. Cannot be removed.</p>
                  </div>
                  <Badge variant="secondary" className="text-base font-bold px-3">20%</Badge>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Your allocations</span>
                    <span className={`font-semibold ${totalAllocated > 80 ? 'text-destructive' : 'text-foreground'}`}>
                      {totalAllocated}% / 80% max
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${totalAllocated > 80 ? 'bg-destructive' : 'bg-primary'}`}
                      style={{ width: `${Math.min((totalAllocated / 80) * 100, 100)}%` }}
                    />
                  </div>
                  {totalAllocated > 80 && (
                    <p className="text-xs text-destructive">Exceeds 80% limit. Reduce allocations before minting.</p>
                  )}
                </div>

                <div className="space-y-3">
                  {stakeholders.map((s, i) => (
                    <div key={i} className="flex gap-2 items-end border border-border p-3 rounded-lg bg-card">
                      <div className="flex-1 space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          {i === 0 ? 'Creator Wallet (you)' : `Stakeholder ${i + 1}`}
                        </Label>
                        <Input
                          value={s.address}
                          onChange={(e) => updateStakeholder(i, 'address', e.target.value)}
                          placeholder="Algorand wallet address"
                          className="font-mono text-xs bg-background border-border"
                        />
                      </div>
                      <div className="w-24 space-y-1">
                        <Label className="text-xs text-muted-foreground">Share %</Label>
                        <Input
                          type="number" min="0" max="80"
                          value={s.percentage}
                          onChange={(e) => updateStakeholder(i, 'percentage', Number(e.target.value))}
                          className="bg-background border-border"
                        />
                      </div>
                      {i > 0 && (
                        <Button
                          type="button" variant="ghost" size="icon"
                          onClick={() => setStakeholders(prev => prev.filter((_, idx) => idx !== i))}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                <Button
                  type="button" variant="outline"
                  onClick={() => setStakeholders(prev => [...prev, { address: '', percentage: 0, name: 'Stakeholder' }])}
                  className="w-full border-dashed"
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Stakeholder
                </Button>

                <div className="flex gap-3">
                  <Button type="button" variant="ghost" onClick={() => setStep(1)} className="flex-1">
                    ← Back
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-primary text-primary-foreground"
                    disabled={isLoading || totalAllocated > 80}
                  >
                    {isLoading ? 'Processing...' : 'Confirm & Mint'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {tutorialStep === 1 && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center">
          <div className="relative">
            <TutorialTooltip step={1} totalSteps={6} title={tutorialSteps[0].title} description={tutorialSteps[0].description}
              position="bottom" onNext={() => setTutorialStep(2)} onSkip={() => setTutorialStep(0)} onComplete={handleTutorialComplete} />
          </div>
        </div>
      )}

      <InsufficientCreditsModal open={showCreditsModal} onClose={() => setShowCreditsModal(false)} />
    </div>
  );
}