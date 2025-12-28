'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// BigInt-safe JSON replacer for serialization
const bigintReplacer = (_key, value) =>
  typeof value === 'bigint' ? value.toString() : value;

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import Header from '@/components/layout/Header';
import TutorialTooltip from '@/components/onboarding/TutorialTooltip';
import { useAuth } from '@/lib/AuthContext';
import { useWallet } from '@/lib/WalletContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { 
  Plus, 
  Upload, 
  Loader2, 
  ExternalLink, 
  Image as ImageIcon,
  DollarSign,
  Tag,
  CheckCircle,
  Clock,
  Wallet,
  FileCheck,
  X,
  Edit3,
  Trash2,
  Globe,
  Lock,
  Info,
  BarChart3,
  Package,
  TrendingUp,
  Eye,
  Copy,
  ArrowLeft,
  AlertTriangle,
  Coins,
  Zap,
  Shield,
  RefreshCcw
} from 'lucide-react';
import Link from 'next/link';

const IP_CATEGORIES = [
  { value: 'logo', label: 'Logo' },
  { value: 'mascot', label: 'Mascot' },
  { value: 'pattern', label: 'Pattern' },
  { value: 'illustration', label: 'Illustration' },
  { value: 'character', label: 'Character' },
  { value: 'typography', label: 'Typography' },
  { value: 'photography', label: 'Photography' },
  { value: 'artwork', label: 'Artwork' },
  { value: 'other', label: 'Other' }
];

// Tutorial steps for Edit IP flow
const editTutorialSteps = [
  { id: 1, title: 'Welcome to IP Management!', description: 'Here you can view and edit all your intellectual property assets. Click on any IP card to see details and make changes.' },
  { id: 2, title: 'Edit IP Details', description: 'Update your IP name, description, and category. Keep descriptions clear and compelling for potential licensees.' },
  { id: 3, title: 'Manage Licensing', description: 'Toggle licensing on/off and set your fee. Public IP earns royalties when others use it. Private IP is free for your own products.' },
  { id: 4, title: 'Track Performance', description: 'Monitor usage count and total revenue earned from your IP. See which products are using your assets.' },
  { id: 5, title: 'Save Your Changes', description: 'Click "Save Changes" to update your IP. Your edits take effect immediately!' }
];

export default function MyIPPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, getAuthHeader } = useAuth();
  const isTutorial = searchParams.get('tutorial') === 'true';
  
  const { accountAddress, isConnected, signTransactionGroup, signTransaction, connect } = useWallet();
  
  const [ipAssets, setIpAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);  // New: for sync/resume operations
  const [isSaving, setIsSaving] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedIP, setSelectedIP] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [platformTransferStatus, setPlatformTransferStatus] = useState(null);
  const [mintStep, setMintStep] = useState(1); // 1 = IP details, 2 = stakeholders
  const [walletBalance, setWalletBalance] = useState(null);
  const [isCheckingBalance, setIsCheckingBalance] = useState(false);
  
  // Form state for creating new IP
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    tags: '',
    licensable: true,
    licenseFeeUsd: 2.50,
    isPublic: true,
    image: null
  });
  const [imagePreview, setImagePreview] = useState(null);
  
  // Stakeholder configuration for minting
  const [stakeholders, setStakeholders] = useState([
    { address: '', allocationType: 2, allocationValue: 80 } // Creator gets 80% by default
  ]);
  
  // Edit form state
  const [editData, setEditData] = useState(null);

  // Initialize tutorial
  useEffect(() => {
    if (isTutorial) {
      setTutorialStep(1);
    }
  }, [isTutorial]);

  // Fetch IP assets
  const fetchIPAssets = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await fetch('/api/ip', {
        credentials: 'include',
        headers: getAuthHeader()
      });
      if (response.ok) {
        const data = await response.json();
        setIpAssets(data.ipAssets || []);
      }
    } catch (error) {
      console.error('Failed to fetch IP assets:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, getAuthHeader]);

  useEffect(() => {
    fetchIPAssets();
  }, [fetchIPAssets]);

  // When an IP is selected, populate edit form and check platform transfer status
  useEffect(() => {
    if (selectedIP) {
      setEditData({
        name: selectedIP.name || '',
        description: selectedIP.description || '',
        category: selectedIP.category || '',
        tags: (selectedIP.tags || []).join(', '),
        licensable: selectedIP.licensable !== false,
        licenseFeeUsd: selectedIP.licenseFeeUsd || 2.50,
        isPublic: selectedIP.isPublic !== false
      });
      
      // Check platform transfer status if minted
      if (selectedIP.revenueTokenAssetId && !selectedIP.revenueTokens?.platformTransferComplete) {
        checkPlatformTransferStatus(selectedIP);
      } else {
        setPlatformTransferStatus(null);
      }
      
      // Advance tutorial if active
      if (tutorialStep === 1) {
        setTimeout(() => setTutorialStep(2), 500);
      }
    } else {
      setPlatformTransferStatus(null);
    }
  }, [selectedIP]);

  // Check wallet balance for minting
  const checkWalletBalance = useCallback(async (operation = 'mint') => {
    if (!accountAddress) return null;
    
    console.log('=== Balance Check Debug ===');
    console.log('Checking balance for address:', accountAddress);
    console.log('Connected wallet address from context:', accountAddress);
    
    setIsCheckingBalance(true);
    try {
      const response = await fetch(`/api/wallet/check-balance?address=${accountAddress}&operation=${operation}`);
      if (response.ok) {
        const data = await response.json();
        console.log('Balance API response:', data);
        console.log('Balance (ALGO):', data.balanceFormatted);
        setWalletBalance(data);
        return data;
      }
    } catch (error) {
      console.error('Error checking wallet balance:', error);
    } finally {
      setIsCheckingBalance(false);
    }
    return null;
  }, [accountAddress]);

  // Check balance when wallet connects or dialog opens
  useEffect(() => {
    if (isConnected && accountAddress && showCreateDialog) {
      checkWalletBalance('mint');
    }
  }, [isConnected, accountAddress, showCreateDialog, checkWalletBalance]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleCreateIP = async (e) => {
    e.preventDefault();
    
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }
    
    // Step 1: Validate IP details and move to stakeholder config
    if (mintStep === 1) {
      if (!formData.image) {
        toast.error('Please upload an image');
        return;
      }
      if (!formData.name || !formData.description || !formData.category) {
        toast.error('Please fill in all required fields');
        return;
      }
      
      // Set creator's wallet as default stakeholder if empty
      if (stakeholders[0] && !stakeholders[0].address) {
        setStakeholders([
          { address: accountAddress, allocationType: 2, allocationValue: 80 },
          ...stakeholders.slice(1)
        ]);
      }
      
      setMintStep(2);
      return;
    }
    
    // Step 2: Validate stakeholders and proceed with minting
    if (!stakeholderValidation.valid) {
      toast.error('Please fix stakeholder configuration errors');
      return;
    }
    
    // Ensure all stakeholders have valid addresses
    const validStakeholders = stakeholders.filter(
      stk => stk.address && stk.address.length === 58 && stk.allocationValue > 0
    ).map(stk => ({
      address: stk.address,
      percentage: stk.allocationValue,
      name: stk.name || 'Stakeholder'
    }));
    
    if (validStakeholders.length === 0) {
      toast.error('At least one stakeholder with allocation is required');
      return;
    }
    
    // ========================================
    // CHECK WALLET BALANCE BEFORE MINTING
    // ========================================
    toast.loading('Checking wallet balance...', { id: 'mint-progress' });
    
    const balanceCheck = await checkWalletBalance('mint');
    
    if (!balanceCheck) {
      toast.error('Unable to check wallet balance. Please try again.', { id: 'mint-progress' });
      return;
    }
    
    if (!balanceCheck.isEnough) {
      toast.error('Insufficient ALGO Balance', { 
        id: 'mint-progress',
        description: `You need ${balanceCheck.shortfallFormatted} more ALGO to mint. Available: ${balanceCheck.availableFormatted} ALGO`,
        duration: 15000
      });
      return;
    }
    
    setIsCreating(true);
    const authHeaders = getAuthHeader();
    
    try {
      // ========================================
      // V2 FLOW: Pool creates tokens directly
      // ========================================
      
      // STEP 1: Upload to IPFS and get pool deploy transaction
      toast.loading('Step 1/3: Uploading to IPFS...', { id: 'mint-progress' });
      
      const form = new FormData();
      form.append('name', formData.name);
      form.append('description', formData.description);
      form.append('category', formData.category);
      form.append('tags', formData.tags);
      form.append('licensable', formData.licensable.toString());
      form.append('licenseFeeUsd', formData.licenseFeeUsd.toString());
      form.append('isPublic', formData.isPublic.toString());
      form.append('image', formData.image);
      form.append('stakeholders', JSON.stringify(validStakeholders));
      
      const response = await fetch('/api/ip/mint-v2', {
        method: 'POST',
        body: form,
        credentials: 'include',
        headers: authHeaders
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to start minting');
      }
      
      const data = await response.json();
      const ipAssetId = data.ipAssetId;
      
      console.log('V2 Mint - Step 1 complete:', data);
      
      // STEP 2: Sign pool deploy transaction
      toast.loading('Step 1/3: Sign to deploy Revenue Pool...', { id: 'mint-progress' });
      
      console.log('=== Attempting to sign deploy transaction ===');
      console.log('Transaction base64 length:', data.transaction?.length);
      console.log('Wallet connected:', isConnected);
      console.log('Account address:', accountAddress);
      
      const deployTxnBytes = new Uint8Array(Buffer.from(data.transaction, 'base64'));
      console.log('Deploy txn bytes length:', deployTxnBytes.length);
      
      // Use signTransactionGroup even for single transaction (it properly decodes for Pera)
      let signedDeployTxns;
      try {
        signedDeployTxns = await signTransactionGroup([deployTxnBytes]);
        console.log('Signed deploy txns result:', signedDeployTxns);
      } catch (signError) {
        console.error('Sign error details:', signError);
        console.error('Sign error message:', signError.message);
        console.error('Sign error data:', signError.data);
        throw signError;
      }
      
      if (!signedDeployTxns || signedDeployTxns.length === 0) {
        throw new Error('Pool deploy signing was cancelled');
      }
      
      const signedDeployTxn = signedDeployTxns[0];
      
      // Submit deploy and get init transactions
      toast.loading('Deploying Revenue Pool contract...', { id: 'mint-progress' });
      
      const deployConfirmResponse = await fetch('/api/ip/mint-v2', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        credentials: 'include',
        body: JSON.stringify(
          {
            step: 'confirm_deploy',
            ipAssetId,
            signedTxn: Buffer.from(signedDeployTxn).toString('base64'),
          },
          bigintReplacer
        ),
      });
      
      if (!deployConfirmResponse.ok) {
        const error = await deployConfirmResponse.json();
        throw new Error(error.error || 'Failed to deploy pool');
      }
      
      const initData = await deployConfirmResponse.json();
      console.log('V2 Mint - Pool deployed:', initData);
      
      // STEP 3: Sign init transactions (fund, init, create tokens, set stakeholders)
      toast.loading(`Step 2/3: Sign ${initData.transactionCount} transactions to initialize pool...`, { id: 'mint-progress' });
      
      const initTxnBytes = initData.transactions.map(txn => 
        new Uint8Array(Buffer.from(txn, 'base64'))
      );
      
      const signedInitTxns = await signTransactionGroup(initTxnBytes);
      
      if (!signedInitTxns || signedInitTxns.length === 0) {
        throw new Error('Pool init signing was cancelled');
      }
      
      // Submit init and get NFT transaction
      toast.loading('Creating tokens in Revenue Pool...', { id: 'mint-progress' });
      
      const initConfirmResponse = await fetch('/api/ip/mint-v2', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        credentials: 'include',
        body: JSON.stringify(
          {
            step: 'confirm_init',
            ipAssetId,
            signedTxns: signedInitTxns.map((txn) =>
              Buffer.from(txn).toString('base64')
            ),
          },
          bigintReplacer
        ),
      });
      
      if (!initConfirmResponse.ok) {
        const error = await initConfirmResponse.json();
        throw new Error(error.error || 'Failed to initialize pool');
      }
      
      const nftData = await initConfirmResponse.json();
      console.log('V2 Mint - Pool initialized, token created:', nftData);
      
      // STEP 4: Sign NFT mint transaction
      toast.loading('Step 3/3: Sign to mint your IP NFT...', { id: 'mint-progress' });
      
      const nftTxnBytes = new Uint8Array(Buffer.from(nftData.transaction, 'base64'));
      // Use signTransactionGroup even for single transaction
      const signedNftTxns = await signTransactionGroup([nftTxnBytes]);
      
      if (!signedNftTxns || signedNftTxns.length === 0) {
        throw new Error('NFT mint signing was cancelled');
      }
      
      const signedNftTxn = signedNftTxns[0];
      
      // Submit NFT mint
      toast.loading('Minting IP NFT...', { id: 'mint-progress' });
      
      const nftConfirmResponse = await fetch('/api/ip/mint-v2', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        credentials: 'include',
        body: JSON.stringify(
          {
            step: 'confirm_nft',
            ipAssetId,
            signedTxn: Buffer.from(signedNftTxn).toString('base64'),
          },
          bigintReplacer
        ),
      });
      
      if (!nftConfirmResponse.ok) {
        const error = await nftConfirmResponse.json();
        throw new Error(error.error || 'Failed to mint NFT');
      }
      
      const finalResult = await nftConfirmResponse.json();
      console.log('V2 Mint - Complete:', finalResult);
      
      // SUCCESS!
      toast.success('IP Minted Successfully! 🎉', {
        id: 'mint-progress',
        description: `NFT: ${finalResult.nftAssetId} | Pool: ${finalResult.revenuePoolAppId} | 100 tokens in pool`,
        duration: 15000
      });
      
      // Reset form and refresh
      resetCreateForm();
      setShowCreateDialog(false);
      setIpAssets(prev => {
        const existing = prev.find(ip => ip.id === ipAssetId);
        if (existing) {
          return prev.map(ip => ip.id === ipAssetId ? finalResult.ipAsset : ip);
        }
        return [finalResult.ipAsset, ...prev];
      });
      
    } catch (error) {
      console.error('V2 Mint error:', error);
      
      const errorMessage = error.message || 'Failed to mint IP';
      
      // Provide actionable error messages
      if (errorMessage.includes('cancelled') || errorMessage.includes('rejected')) {
        toast.error('Transaction Cancelled', {
          id: 'mint-progress',
          description: 'You cancelled the transaction in Pera Wallet. Try again when ready.'
        });
      } else if (errorMessage.includes('balance') || errorMessage.includes('below min') || errorMessage.includes('overspend')) {
        toast.error('Insufficient ALGO Balance', {
          id: 'mint-progress',
          description: 'Your wallet doesn\'t have enough ALGO. Please add at least 1 ALGO to your wallet and try again.',
          duration: 15000
        });
        // Refresh balance check
        checkWalletBalance('mint');
      } else if (errorMessage.includes('pool app ID') || errorMessage.includes('Failed to get pool')) {
        toast.error('Pool Deployment Issue', {
          id: 'mint-progress',
          description: 'The revenue pool failed to deploy. This may be due to network issues. Please wait a moment and try again.',
          duration: 10000
        });
      } else if (errorMessage.includes('network') || errorMessage.includes('timeout') || errorMessage.includes('ECONNREFUSED')) {
        toast.error('Network Error', {
          id: 'mint-progress',
          description: 'Unable to connect to the Algorand network. Please check your internet connection and try again.',
          duration: 10000
        });
      } else if (errorMessage.includes('IPFS') || errorMessage.includes('upload')) {
        toast.error('Upload Failed', {
          id: 'mint-progress',
          description: 'Failed to upload your image to IPFS. Please try again or use a smaller image file.',
          duration: 10000
        });
      } else if (errorMessage.includes('session') || errorMessage.includes('expired') || errorMessage.includes('reconnect')) {
        toast.error('Wallet Session Expired', {
          id: 'mint-progress',
          description: 'Please disconnect and reconnect your Pera Wallet, then try again.',
          duration: 10000
        });
      } else {
        toast.error('Minting Failed', {
          id: 'mint-progress',
          description: errorMessage,
          duration: 10000
        });
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleSignAndMint = async (ipAssetId, txnsBase64, mintingStakeholders = null) => {
    setIsMinting(true);
    
    // Dismiss any previous toasts
    toast.dismiss();
    
    try {
      console.log('=== handleSignAndMint Debug ===');
      console.log('ipAssetId:', ipAssetId);
      console.log('Number of base64 transactions:', txnsBase64.length);
      console.log('Stakeholders:', mintingStakeholders);
      
      // Decode the transaction bytes
      const txnBytesArray = txnsBase64.map((base64, index) => {
        console.log(`Decoding transaction ${index}, base64 length:`, base64.length);
        const decoded = Buffer.from(base64, 'base64');
        console.log(`Transaction ${index} decoded buffer length:`, decoded.length);
        const uint8Array = new Uint8Array(decoded);
        console.log(`Transaction ${index} Uint8Array:`, {
          isUint8Array: uint8Array instanceof Uint8Array,
          length: uint8Array.length,
          firstBytes: Array.from(uint8Array.slice(0, 10))
        });
        return uint8Array;
      });
      
      console.log('Preparing to sign', txnBytesArray.length, 'transactions');
      
      // Single toast for wallet approval
      const signingToast = toast.loading('Waiting for Pera Wallet approval...', {
        description: 'Minting 1 IP NFT + 100 Revenue Tokens'
      });
      
      const signedTxns = await signTransactionGroup(txnBytesArray);
      
      // Dismiss the loading toast
      toast.dismiss(signingToast);
      
      if (!signedTxns || signedTxns.length === 0) {
        throw new Error('Transaction signing was cancelled');
      }
      
      console.log('Transactions signed, submitting to blockchain...');
      
      // Show submitting toast
      const submittingToast = toast.loading('Submitting to Algorand blockchain...');
      
      // Convert signed transactions to base64
      const signedTxnsBase64 = signedTxns.map(txn => 
        Buffer.from(txn).toString('base64')
      );
      
      // Submit to blockchain via confirm endpoint (loading toast already showing)
      const authHeaders = getAuthHeader();
      const confirmResponse = await fetch('/api/ip/confirm', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...authHeaders
        },
        credentials: 'include',
        body: JSON.stringify({
          ipAssetId,
          signedTransactions: signedTxnsBase64
        })
      });
      
      // Dismiss the submitting toast
      toast.dismiss(submittingToast);
      
      const result = await confirmResponse.json();
      
      // Handle different response statuses
      if (confirmResponse.status === 202) {
        // Transaction pending
        toast.warning('Transaction Pending', {
          description: result.error || 'Your transaction is still processing. Please wait and refresh the page.',
          duration: 10000
        });
        fetchIPAssets();
        return;
      }
      
      if (!confirmResponse.ok) {
        throw new Error(result.error || 'Failed to confirm minting');
      }
      
      // Create vault with stakeholder configuration if provided
      if (mintingStakeholders && mintingStakeholders.length > 0 && result.revenueTokenAssetId) {
        try {
          const vaultToast = toast.loading('Creating revenue vault...');
          
          const vaultResponse = await fetch('/api/vault', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              ...authHeaders
            },
            credentials: 'include',
            body: JSON.stringify({
              ipAssetId,
              totalSupply: 100,
              assetId: result.revenueTokenAssetId,
              stakeholders: mintingStakeholders
            })
          });
          
          toast.dismiss(vaultToast);
          
          if (vaultResponse.ok) {
            const vaultData = await vaultResponse.json();
            
            // Auto-finalize the vault
            const finalizeResponse = await fetch('/api/vault/finalize', {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                ...authHeaders
              },
              credentials: 'include',
              body: JSON.stringify({ vaultId: vaultData.vault.id })
            });
            
            if (finalizeResponse.ok) {
              toast.success('Revenue vault configured & finalized!', { duration: 8000 });
            }
          }
        } catch (vaultError) {
          console.error('Vault creation error:', vaultError);
          // Don't fail the whole minting process for vault error
          toast.warning('Vault creation pending', {
            description: 'You can configure the vault later from the IP details page.'
          });
        }
      }
      
      toast.success('IP Minted Successfully! 🎉', {
        description: result.nftAssetId 
          ? `NFT ID: ${result.nftAssetId}${result.revenueTokenAssetId ? `, Revenue Tokens: ${result.revenueTokenAssetId}` : ''}`
          : result.message || 'Check Pera Wallet for your new assets',
        duration: 10000
      });
      
      // Reset form and refresh
      resetCreateForm();
      setShowCreateDialog(false);
      
      // Update the IP list with the minted asset
      setIpAssets(prev => prev.map(ip => 
        ip.id === ipAssetId ? result.ipAsset : ip
      ));
      
      // If not in list, add it
      if (!ipAssets.find(ip => ip.id === ipAssetId)) {
        setIpAssets(prev => [result.ipAsset, ...prev]);
      }
      
    } catch (error) {
      console.error('Minting error:', error);
      
      // Dismiss any loading toasts
      toast.dismiss();
      
      const errorMessage = error.message || 'Failed to mint NFT';
      
      // User-friendly error messages
      if (errorMessage.includes('cancelled') || errorMessage.includes('rejected')) {
        toast.error('Transaction Cancelled', {
          description: 'You cancelled the transaction in Pera Wallet.'
        });
      } else if (errorMessage.includes('Minimum balance requirement') || errorMessage.includes('below min')) {
        toast.error('Minimum Balance Requirement', {
          description: errorMessage,
          duration: 15000
        });
      } else if (errorMessage.includes('Insufficient') || errorMessage.includes('overspend')) {
        toast.error('Insufficient Funds', {
          description: 'Please add more ALGO to your wallet to cover transaction fees.',
          duration: 10000
        });
      } else if (errorMessage.includes('pending') || errorMessage.includes('processing')) {
        toast.warning('Transaction Processing', {
          description: 'Your transaction may still be processing. Please wait and check Pera Wallet.',
          duration: 10000
        });
      } else if (errorMessage.includes('session') || errorMessage.includes('expired') || errorMessage.includes('reconnect')) {
        toast.error('Wallet Session Issue', {
          description: 'Please disconnect and reconnect your Pera Wallet, then try again.',
          duration: 10000
        });
      } else {
        toast.error('Minting Failed', {
          description: errorMessage,
          duration: 10000
        });
      }
      
      // Refresh to show current state
      fetchIPAssets();
    } finally {
      setIsMinting(false);
    }
  };

  // Handle minting an existing unminted IP
  const handleMintExistingIP = async (ip) => {
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }
    
    if (ip.status === 'minted' || ip.nftAssetId) {
      toast.info('This IP is already minted');
      return;
    }
    
    setIsMinting(true);
    
    // Dismiss any previous toasts
    toast.dismiss();
    
    try {
      const preparingToast = toast.loading('Preparing minting transactions...');
      
      // Call the mint endpoint to get transactions for this IP
      const response = await fetch(`/api/ip/${ip.id}/mint`, {
        method: 'POST'
      });
      
      // Dismiss preparing toast
      toast.dismiss(preparingToast);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to prepare minting transactions');
      }
      
      const data = await response.json();
      
      if (data.minting && data.minting.transactions) {
        // handleSignAndMint will show its own toasts
        await handleSignAndMint(ip.id, data.minting.transactions);
      } else {
        throw new Error('No minting transactions received');
      }
      
    } catch (error) {
      console.error('Mint existing IP error:', error);
      toast.error('Minting Failed', {
        description: error.message || 'Failed to mint IP'
      });
    } finally {
      setIsMinting(false);
    }
  };

  // Handle syncing a pending IP with on-chain state
  const handleSyncIP = async (ip) => {
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }
    
    // Only sync IPs that have a pool but aren't fully minted
    if (!ip.revenuePoolAppId) {
      toast.info('No pool deployed for this IP. Starting fresh mint...');
      return handleMintExistingIP(ip);
    }
    
    if (ip.status === 'minted' && ip.nftAssetId && ip.revenueTokenAssetId > 0) {
      toast.info('This IP is already fully minted');
      return;
    }
    
    setIsSyncing(true);
    toast.dismiss();
    
    try {
      const authHeaders = getAuthHeader();
      toast.loading('Syncing with on-chain state...', { id: 'sync-progress' });
      
      // Call sync step to check on-chain state
      const response = await fetch('/api/ip/mint-v2', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        credentials: 'include',
        body: JSON.stringify({ step: 'sync', ipAssetId: ip.id }, bigintReplacer)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Sync failed');
      }
      
      console.log('[Sync] Response:', data);
      
      // Handle sync_complete - already fully minted
      if (data.step === 'sync_complete' && data.synced) {
        toast.success('Sync Complete!', { 
          id: 'sync-progress',
          description: data.message || 'IP is now synced with on-chain state'
        });
        fetchIPAssets();
        if (selectedIP?.id === ip.id) {
          setSelectedIP(null);
        }
        return;
      }
      
      // Handle mint_nft - pool initialized, just need NFT
      if (data.step === 'mint_nft') {
        toast.loading('Pool synced! Sign to mint your IP NFT...', { id: 'sync-progress' });
        
        const nftTxnBytes = new Uint8Array(Buffer.from(data.transaction, 'base64'));
        const signedNftTxns = await signTransactionGroup([nftTxnBytes]);
        
        if (!signedNftTxns || signedNftTxns.length === 0) {
          throw new Error('NFT mint signing was cancelled');
        }
        
        // Confirm NFT mint
        toast.loading('Minting NFT...', { id: 'sync-progress' });
        
        const nftConfirmResponse = await fetch('/api/ip/mint-v2', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          credentials: 'include',
          body: JSON.stringify({
            step: 'confirm_nft',
            ipAssetId: ip.id,
            signedTxn: Buffer.from(signedNftTxns[0]).toString('base64')
          }, bigintReplacer)
        });
        
        const nftResult = await nftConfirmResponse.json();
        if (!nftConfirmResponse.ok) {
          throw new Error(nftResult.error || 'NFT minting failed');
        }
        
        toast.success('IP Minted Successfully! 🎉', {
          id: 'sync-progress',
          description: `NFT: ${nftResult.nftAssetId} | Token: ${nftResult.revenueTokenId}`,
          duration: 10000
        });
        
        fetchIPAssets();
        if (selectedIP?.id === ip.id) {
          setSelectedIP(null);
        }
        return;
      }
      
      // Handle init_pool - need to sign init transactions
      if (data.step === 'init_pool') {
        toast.loading(`Sign ${data.transactionCount} transactions to initialize pool...`, { id: 'sync-progress' });
        
        const initTxnBytes = data.transactions.map(txn => 
          new Uint8Array(Buffer.from(txn, 'base64'))
        );
        
        const signedInitTxns = await signTransactionGroup(initTxnBytes);
        
        if (!signedInitTxns || signedInitTxns.length === 0) {
          throw new Error('Pool init signing was cancelled');
        }
        
        // Confirm init
        toast.loading('Initializing pool and creating tokens...', { id: 'sync-progress' });
        
        const initConfirmResponse = await fetch('/api/ip/mint-v2', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          credentials: 'include',
          body: JSON.stringify({
            step: 'confirm_init',
            ipAssetId: ip.id,
            signedTxns: signedInitTxns.map(txn => Buffer.from(txn).toString('base64'))
          }, bigintReplacer)
        });
        
        const initResult = await initConfirmResponse.json();
        if (!initConfirmResponse.ok) {
          throw new Error(initResult.error || 'Pool initialization failed');
        }
        
        // Now mint NFT
        toast.loading('Pool initialized! Sign to mint NFT...', { id: 'sync-progress' });
        
        const nftTxnBytes = new Uint8Array(Buffer.from(initResult.transaction, 'base64'));
        const signedNftTxns = await signTransactionGroup([nftTxnBytes]);
        
        if (!signedNftTxns || signedNftTxns.length === 0) {
          throw new Error('NFT mint signing was cancelled');
        }
        
        // Confirm NFT
        toast.loading('Minting NFT...', { id: 'sync-progress' });
        
        const nftConfirmResponse = await fetch('/api/ip/mint-v2', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          credentials: 'include',
          body: JSON.stringify({
            step: 'confirm_nft',
            ipAssetId: ip.id,
            signedTxn: Buffer.from(signedNftTxns[0]).toString('base64')
          }, bigintReplacer)
        });
        
        const nftResult = await nftConfirmResponse.json();
        if (!nftConfirmResponse.ok) {
          throw new Error(nftResult.error || 'NFT minting failed');
        }
        
        toast.success('IP Minted Successfully! 🎉', {
          id: 'sync-progress',
          description: `NFT: ${nftResult.nftAssetId} | Token: ${nftResult.revenueTokenId}`,
          duration: 10000
        });
        
        fetchIPAssets();
        if (selectedIP?.id === ip.id) {
          setSelectedIP(null);
        }
        return;
      }
      
      // Handle needs_deploy - no pool yet
      if (data.step === 'needs_deploy') {
        toast.info('Pool not deployed yet. Starting fresh mint...', { id: 'sync-progress' });
        setIsSyncing(false);
        return handleMintExistingIP(ip);
      }
      
      // Unknown step
      toast.warning('Unknown sync state', { 
        id: 'sync-progress',
        description: `Step: ${data.step}. Try minting again.`
      });
      
    } catch (error) {
      console.error('Sync IP error:', error);
      
      if (error.message?.includes('cancelled')) {
        toast.error('Transaction Cancelled', {
          id: 'sync-progress',
          description: 'You cancelled the transaction in Pera Wallet.'
        });
      } else {
        toast.error('Sync Failed', {
          id: 'sync-progress',
          description: error.message || 'Failed to sync IP'
        });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Check platform transfer status
  const checkPlatformTransferStatus = async (ip) => {
    if (!ip.revenueTokenAssetId) return;
    
    try {
      const response = await fetch(`/api/ip/transfer-platform?ipAssetId=${ip.id}`);
      const data = await response.json();
      setPlatformTransferStatus(data);
      return data;
    } catch (error) {
      console.error('Error checking platform transfer status:', error);
      return null;
    }
  };

  // Handle platform token transfer
  const handlePlatformTransfer = async (ip) => {
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }
    
    setIsTransferring(true);
    toast.dismiss();
    
    try {
      // First check if ready
      const statusResponse = await fetch(`/api/ip/transfer-platform?ipAssetId=${ip.id}`);
      const status = await statusResponse.json();
      
      if (status.status === 'completed') {
        toast.success('Platform transfer already completed!');
        setPlatformTransferStatus(status);
        fetchIPAssets();
        return;
      }
      
      if (status.status === 'pending_opt_in') {
        toast.warning('Platform Wallet Not Ready', {
          description: 'The platform wallet has not opted-in to this asset yet. Please try again later.',
          duration: 10000
        });
        setPlatformTransferStatus(status);
        return;
      }
      
      if (status.status !== 'ready' || !status.transaction) {
        toast.error('Unable to prepare transfer', {
          description: status.error || 'Please try again later'
        });
        return;
      }
      
      // Sign the transfer transaction
      const signingToast = toast.loading('Please sign the transfer in Pera Wallet...', {
        description: `Transferring ${status.transferAmount} tokens to platform`
      });
      
      // Decode and sign the transaction
      const txnBytes = new Uint8Array(Buffer.from(status.transaction, 'base64'));
      const signedTxns = await signTransactionGroup([txnBytes]);
      
      toast.dismiss(signingToast);
      
      if (!signedTxns || signedTxns.length === 0) {
        throw new Error('Transaction signing was cancelled');
      }
      
      // Submit the signed transaction
      const submittingToast = toast.loading('Submitting transfer to blockchain...');
      
      const signedTxnBase64 = Buffer.from(signedTxns[0]).toString('base64');
      
      const confirmResponse = await fetch('/api/ip/transfer-platform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ipAssetId: ip.id,
          signedTransaction: signedTxnBase64
        })
      });
      
      toast.dismiss(submittingToast);
      
      const result = await confirmResponse.json();
      
      if (!confirmResponse.ok) {
        throw new Error(result.error || 'Transfer failed');
      }
      
      toast.success('Platform Transfer Complete! 🎉', {
        description: `20 revenue tokens sent to MetaWork platform`,
        duration: 10000
      });
      
      // Refresh data
      setPlatformTransferStatus({ status: 'completed', txId: result.txId });
      fetchIPAssets();
      
    } catch (error) {
      console.error('Platform transfer error:', error);
      toast.dismiss();
      
      const errorMessage = error.message || 'Failed to transfer tokens';
      
      if (errorMessage.includes('cancelled') || errorMessage.includes('rejected')) {
        toast.error('Transfer Cancelled', {
          description: 'You cancelled the transaction in Pera Wallet.'
        });
      } else if (errorMessage.includes('not opted')) {
        toast.warning('Platform Not Ready', {
          description: 'Platform wallet has not opted-in yet. Please try again later.',
          duration: 10000
        });
      } else {
        toast.error('Transfer Failed', {
          description: errorMessage,
          duration: 10000
        });
      }
    } finally {
      setIsTransferring(false);
    }
  };

  const resetCreateForm = () => {
    setFormData({
      name: '',
      description: '',
      category: '',
      tags: '',
      licensable: true,
      licenseFeeUsd: 2.50,
      isPublic: true,
      image: null
    });
    setImagePreview(null);
    setMintStep(1);
    // Reset stakeholders with creator getting 80% by default
    setStakeholders([
      { address: accountAddress || '', allocationType: 2, allocationValue: 80 }
    ]);
  };

  // Stakeholder management
  const addStakeholder = () => {
    setStakeholders([
      ...stakeholders,
      { address: '', allocationType: 2, allocationValue: 0 }
    ]);
  };

  const removeStakeholder = (index) => {
    if (stakeholders.length > 1) {
      setStakeholders(stakeholders.filter((_, i) => i !== index));
    }
  };

  const updateStakeholder = (index, field, value) => {
    const updated = [...stakeholders];
    updated[index] = { ...updated[index], [field]: value };
    setStakeholders(updated);
  };

  // Calculate stakeholder validation
  const calculateStakeholderValidation = () => {
    const totalSupply = 100;
    const platformAllocation = 20; // Fixed 20%
    const maxOther = 80;
    
    let totalOther = 0;
    const errors = [];
    const addresses = new Set();
    
    for (const stk of stakeholders) {
      if (stk.address && addresses.has(stk.address.toLowerCase())) {
        errors.push('Duplicate address');
      }
      if (stk.address) addresses.add(stk.address.toLowerCase());
      
      if (stk.allocationType === 1) { // Fixed
        totalOther += Number(stk.allocationValue) || 0;
      } else { // Percentage
        totalOther += Number(stk.allocationValue) || 0;
      }
    }
    
    if (totalOther > maxOther) {
      errors.push(`Allocations exceed 80% (${totalOther}%)`);
    }
    
    return {
      valid: errors.length === 0 && totalOther > 0,
      errors,
      totalOther,
      unallocated: maxOther - totalOther
    };
  };

  const stakeholderValidation = calculateStakeholderValidation();

  // Check if user can edit this IP (must own the NFT)
  const canEditIP = (ip) => {
    // If unminted, only the original creator can edit
    if (ip.status === 'unminted') {
      return ip.ownerWallet === accountAddress;
    }
    // If minted, must have NFT in wallet (would need blockchain check)
    // For now, check if connected wallet matches owner
    return ip.ownerWallet === accountAddress && isConnected;
  };

  const handleSaveEdit = async () => {
    if (!selectedIP || !editData) return;
    
    if (!canEditIP(selectedIP)) {
      toast.error('You must own the NFT to edit this IP');
      return;
    }
    
    setIsSaving(true);
    
    try {
      const response = await fetch(`/api/ip/${selectedIP.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editData.name,
          description: editData.description,
          category: editData.category,
          tags: editData.tags.split(',').map(t => t.trim()).filter(t => t),
          licensable: editData.licensable,
          licenseFeeUsd: editData.licenseFeeUsd,
          isPublic: editData.isPublic
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update IP');
      }
      
      const result = await response.json();
      
      toast.success('IP updated successfully!');
      
      // Update selected IP and list immediately
      setSelectedIP(result.ipAsset);
      setIpAssets(prev => prev.map(ip => ip.id === result.ipAsset.id ? result.ipAsset : ip));
      
      // Complete tutorial if active
      if (tutorialStep === 5) {
        handleTutorialComplete();
      }
      
    } catch (error) {
      console.error('Update IP error:', error);
      toast.error(error.message || 'Failed to update IP');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteIP = async () => {
    if (!selectedIP) return;
    
    if (!canEditIP(selectedIP)) {
      toast.error('You must own the NFT to delete this IP');
      return;
    }
    
    try {
      const response = await fetch(`/api/ip/${selectedIP.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete IP');
      }
      
      toast.success('IP deleted successfully');
      
      // Update list immediately
      setIpAssets(prev => prev.filter(ip => ip.id !== selectedIP.id));
      setSelectedIP(null);
      setShowDeleteDialog(false);
      
    } catch (error) {
      console.error('Delete IP error:', error);
      toast.error(error.message || 'Failed to delete IP');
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

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  // Setup Revenue Pool for an IP
  const [isSettingUpPool, setIsSettingUpPool] = useState(false);
  
  const handleSetupRevenuePool = async (ip) => {
    if (!accountAddress || !isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!ip.revenueTokenAssetId) {
      toast.error('IP has no revenue token. Please mint first.');
      return;
    }

    if (ip.revenuePoolAppId) {
      toast.info('Revenue Pool already exists for this IP');
      return;
    }

    setIsSettingUpPool(true);
    const authHeaders = getAuthHeader();

    try {
      // Step 1: Get deploy transaction
      toast.loading('Preparing Revenue Pool deployment...', { id: 'pool-setup' });
      
      const deployResponse = await fetch('/api/revenue-pool/setup', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...authHeaders
        },
        credentials: 'include',
        body: JSON.stringify({
          ipAssetId: ip.id,
          creatorAddress: accountAddress
        })
      });

      const deployData = await deployResponse.json();
      if (!deployResponse.ok) throw new Error(deployData.error);

      toast.loading('Please sign the deploy transaction in Pera Wallet...', { id: 'pool-setup' });

      // Sign deploy transaction
      const algosdk = (await import('algosdk')).default;
      const deployTxnBytes = new Uint8Array(Buffer.from(deployData.transaction, 'base64'));
      const signedDeployTxns = await signTransaction(deployTxnBytes);
      
      if (!signedDeployTxns) {
        throw new Error('Deploy transaction signing was cancelled');
      }

      // Step 2: Submit deploy and get finalization transactions
      toast.loading('Deploying Revenue Pool contract...', { id: 'pool-setup' });

      const finalizeResponse = await fetch('/api/revenue-pool/setup', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          ...authHeaders
        },
        credentials: 'include',
        body: JSON.stringify({
          ipAssetId: ip.id,
          creatorAddress: accountAddress,
          signedDeployTxn: Buffer.from(signedDeployTxns).toString('base64'),
          step: 'deploy'
        })
      });

      const finalizeData = await finalizeResponse.json();
      if (!finalizeResponse.ok) throw new Error(finalizeData.error);

      toast.loading(`Please sign ${finalizeData.transactionCount} transactions to finalize...`, { id: 'pool-setup' });

      // Sign finalization transactions
      const finalizeTxnBytes = finalizeData.transactions.map(txn => 
        new Uint8Array(Buffer.from(txn, 'base64'))
      );
      
      const signedFinalizeTxns = await signTransactionGroup(finalizeTxnBytes);
      
      if (!signedFinalizeTxns || signedFinalizeTxns.length === 0) {
        throw new Error('Finalization transaction signing was cancelled');
      }

      // Step 3: Submit finalization
      toast.loading('Transferring tokens to Revenue Pool...', { id: 'pool-setup' });

      const completeResponse = await fetch('/api/revenue-pool/setup', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          ...authHeaders
        },
        credentials: 'include',
        body: JSON.stringify({
          ipAssetId: ip.id,
          creatorAddress: accountAddress,
          signedTxns: signedFinalizeTxns.map(txn => Buffer.from(txn).toString('base64')),
          appId: finalizeData.appId,
          step: 'finalize'
        })
      });

      const completeData = await completeResponse.json();
      if (!completeResponse.ok) throw new Error(completeData.error);

      toast.success('Revenue Pool setup complete! 🎉', { 
        id: 'pool-setup',
        description: `Pool App ID: ${finalizeData.appId}. All 100 tokens transferred to pool.`,
        duration: 10000
      });

      // Refresh IP list
      fetchIPAssets();

    } catch (error) {
      console.error('Revenue Pool setup error:', error);
      toast.error(error.message || 'Failed to setup Revenue Pool', { id: 'pool-setup' });
    } finally {
      setIsSettingUpPool(false);
    }
  };

  const getStatusBadge = (ip) => {
    if (ip.status === 'minted' || ip.nftAssetId) {
      return (
        <Badge className="bg-green-500">
          <CheckCircle className="w-3 h-3 mr-1" /> Minted
        </Badge>
      );
    }
    
    // Show specific pending states
    if (ip.status === 'pending_pool_deploy') {
      return (
        <Badge variant="outline" className="text-orange-500 border-orange-500">
          <Clock className="w-3 h-3 mr-1" /> Pending Deploy
        </Badge>
      );
    }
    
    if (ip.status === 'pending_pool_init' || ip.status === 'pending_reinit') {
      return (
        <Badge variant="outline" className="text-orange-500 border-orange-500">
          <Clock className="w-3 h-3 mr-1" /> Pending Init
        </Badge>
      );
    }
    
    if (ip.status === 'pending_nft_mint') {
      return (
        <Badge variant="outline" className="text-blue-500 border-blue-500">
          <Clock className="w-3 h-3 mr-1" /> Pending NFT
        </Badge>
      );
    }
    
    return (
      <Badge variant="outline" className="text-yellow-500 border-yellow-500">
        <Clock className="w-3 h-3 mr-1" /> Unminted
      </Badge>
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col h-full">
        <Header title="My IP" />
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md">
            <CardHeader>
              <CardTitle>Sign In Required</CardTitle>
              <CardDescription>Please sign in to manage your intellectual property.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.push('/login')}>
                Sign In
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Detail View when IP is selected
  if (selectedIP && editData) {
    const isMinted = selectedIP.status === 'minted' || selectedIP.nftAssetId;
    const canEdit = canEditIP(selectedIP);
    
    return (
      <div className="flex flex-col h-full">
        <Header title="My IP" />
        
        <div className="flex-1 p-4 md:p-8 overflow-auto">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            className="mb-4"
            onClick={() => setSelectedIP(null)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to All IP
          </Button>
          
          {/* Wallet Required Warning */}
          {!canEdit && (
            <Card className="border-yellow-500/50 bg-yellow-500/10 mb-6">
              <CardContent className="flex items-center gap-4 p-4">
                <AlertTriangle className="w-8 h-8 text-yellow-500" />
                <div className="flex-1">
                  <p className="font-medium">Cannot Edit</p>
                  <p className="text-sm text-muted-foreground">
                    {!isConnected 
                      ? 'Connect your wallet to edit IP properties.'
                      : 'You must own the NFT in your wallet to edit this IP.'}
                  </p>
                </div>
                {!isConnected && <Button onClick={connect}>Connect Wallet</Button>}
              </CardContent>
            </Card>
          )}
          
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Column - Image & Stats */}
            <div className="space-y-6">
              {/* IP Image Card */}
              <Card>
                <CardContent className="p-4">
                  <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-4">
                    <img
                      src={selectedIP.imageUrl}
                      alt={selectedIP.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusBadge(selectedIP)}
                      {editData.isPublic ? (
                        <Badge variant="outline" className="text-blue-500 border-blue-500">
                          <Globe className="w-3 h-3 mr-1" /> Public
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-gray-500 border-gray-500">
                          <Lock className="w-3 h-3 mr-1" /> Private
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  {/* Blockchain Info */}
                  {isMinted && (
                    <div className="mt-3 p-3 bg-muted rounded-lg space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">NFT Asset ID:</span>
                        <div className="flex items-center gap-2">
                          <code className="text-xs bg-background px-2 py-1 rounded">{selectedIP.nftAssetId}</code>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 w-6 p-0"
                            onClick={() => copyToClipboard(selectedIP.nftAssetId?.toString())}
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      {selectedIP.revenueTokenAssetId && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Revenue Token ID:</span>
                          <div className="flex items-center gap-2">
                            <code className="text-xs bg-background px-2 py-1 rounded">{selectedIP.revenueTokenAssetId}</code>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-6 w-6 p-0"
                              onClick={() => copyToClipboard(selectedIP.revenueTokenAssetId?.toString())}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      )}
                      {selectedIP.nftAssetId && (
                        <a
                          href={`https://testnet.explorer.perawallet.app/asset/${selectedIP.nftAssetId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline text-sm flex items-center gap-1 mt-2"
                        >
                          View on Pera Explorer
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {selectedIP.txId && !selectedIP.nftAssetId && (
                        <a
                          href={`https://testnet.explorer.perawallet.app/tx/${selectedIP.txId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline text-sm flex items-center gap-1 mt-2"
                        >
                          View Transaction on Pera Explorer
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                  
                  {/* Not Minted Warning with Mint/Resume Button */}
                  {!isMinted && (
                    <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
                            {selectedIP.revenuePoolAppId ? 'Mint Incomplete' : 'Not Minted'}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {selectedIP.revenuePoolAppId 
                              ? 'Pool deployed but minting was not completed. Click Resume to continue.'
                              : 'This IP is publicly visible but cannot be licensed until minted to the blockchain.'}
                          </p>
                          {selectedIP.revenuePoolAppId && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Pool: {selectedIP.revenuePoolAppId} | Status: {selectedIP.status}
                            </p>
                          )}
                        </div>
                      </div>
                      {isConnected && (
                        selectedIP.revenuePoolAppId ? (
                          <Button 
                            className="w-full mt-3 bg-orange-500 hover:bg-orange-600"
                            onClick={() => handleSyncIP(selectedIP)}
                            disabled={isSyncing || isMinting}
                          >
                            {isSyncing ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Syncing...
                              </>
                            ) : (
                              <>
                                <RefreshCcw className="w-4 h-4 mr-2" />
                                Resume Mint
                              </>
                            )}
                          </Button>
                        ) : (
                          <Button 
                            className="w-full mt-3 bg-primary hover:bg-primary/90"
                            onClick={() => handleMintExistingIP(selectedIP)}
                            disabled={isMinting}
                          >
                            {isMinting ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Minting...
                              </>
                            ) : (
                              <>
                                <Zap className="w-4 h-4 mr-2" />
                                Mint Now
                              </>
                            )}
                          </Button>
                        )
                      )}
                      {!isConnected && (
                        <Button 
                          className="w-full mt-3"
                          variant="outline"
                          onClick={connect}
                        >
                          <Wallet className="w-4 h-4 mr-2" />
                          Connect Wallet to Mint
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Revenue Tokens Card */}
              {isMinted && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Coins className="w-4 h-4" />
                      Revenue Tokens
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Show stakeholder allocations */}
                    {selectedIP.stakeholders && selectedIP.stakeholders.length > 0 ? (
                      <div className="space-y-2">
                        {selectedIP.stakeholders.map((stk, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full ${idx === 0 ? 'bg-primary' : 'bg-blue-500'}`} />
                              <span className="text-sm">{stk.name || (idx === 0 ? 'Creator' : 'Stakeholder')}</span>
                            </div>
                            <div className="text-sm font-bold">{stk.percentage}%</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <div className="text-2xl font-bold text-primary">80</div>
                          <div className="text-xs text-muted-foreground">Creator</div>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <div className="text-2xl font-bold text-blue-500">20</div>
                          <div className="text-xs text-muted-foreground">Platform</div>
                        </div>
                      </div>
                    )}
                    
                    <p className="text-xs text-muted-foreground text-center">
                      100 total tokens • Holders can claim proportional USDC revenue
                    </p>
                    
                    {/* Revenue Pool Status */}
                    {selectedIP.revenuePoolAppId ? (
                      <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg space-y-2">
                        <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                          <CheckCircle className="w-4 h-4" />
                          <span>Revenue Pool Active</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          All 100 tokens are held in the pool. Stakeholders can opt-in and claim their allocation.
                        </p>
                        <div className="flex flex-col gap-1 text-xs">
                          <a
                            href={`https://testnet.explorer.perawallet.app/application/${selectedIP.revenuePoolAppId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline flex items-center gap-1"
                          >
                            Pool App ID: {selectedIP.revenuePoolAppId}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          {selectedIP.revenueTokenAssetId && (
                            <a
                              href={`https://testnet.explorer.perawallet.app/asset/${selectedIP.revenueTokenAssetId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline flex items-center gap-1"
                            >
                              Token ID: {selectedIP.revenueTokenAssetId}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    ) : selectedIP.revenueTokenAssetId ? (
                      <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg space-y-3">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
                              Legacy Mint - Pool Not Created
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              This IP was minted before the new pool system. Please contact support or re-mint.
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : null}
                    
                    {/* Link to Claim Page */}
                    {selectedIP.revenuePoolAppId && (
                      <Link href="/claim">
                        <Button variant="outline" className="w-full mt-3">
                          <DollarSign className="w-4 h-4 mr-2" />
                          View Claims & Revenue
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              )}
              
              {/* Stats Card */}
              <Card className="relative">
                {tutorialStep === 4 && (
                  <TutorialTooltip
                    step={4}
                    totalSteps={5}
                    title={editTutorialSteps[3].title}
                    description={editTutorialSteps[3].description}
                    position="right"
                    onNext={() => setTutorialStep(5)}
                    onPrev={() => setTutorialStep(3)}
                    onSkip={() => setTutorialStep(0)}
                    onComplete={handleTutorialComplete}
                  />
                )}
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Performance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="text-2xl font-bold text-primary">{selectedIP.usageCount || 0}</div>
                      <div className="text-xs text-muted-foreground">Total Uses</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="text-2xl font-bold text-green-500">${(selectedIP.totalRevenue || 0).toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">Total Revenue</div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Created</span>
                      <span>{new Date(selectedIP.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Updated</span>
                      <span>{new Date(selectedIP.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Right Column - Edit Form */}
            <div className="lg:col-span-2 space-y-6">
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="details">IP Details</TabsTrigger>
                  <TabsTrigger value="licensing">Licensing</TabsTrigger>
                </TabsList>
                
                <TabsContent value="details" className="space-y-6 mt-6">
                  <Card className="relative">
                    {tutorialStep === 2 && (
                      <TutorialTooltip
                        step={2}
                        totalSteps={5}
                        title={editTutorialSteps[1].title}
                        description={editTutorialSteps[1].description}
                        position="bottom"
                        onNext={() => setTutorialStep(3)}
                        onPrev={() => setTutorialStep(1)}
                        onSkip={() => setTutorialStep(0)}
                        onComplete={handleTutorialComplete}
                      />
                    )}
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Edit3 className="w-4 h-4" />
                        Edit Details
                      </CardTitle>
                      <CardDescription>Update your IP information</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Name */}
                      <div className="space-y-2">
                        <Label htmlFor="edit-name">IP Name *</Label>
                        <Input
                          id="edit-name"
                          value={editData.name}
                          onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="e.g., Dragon Mascot Logo"
                          disabled={!canEdit}
                        />
                      </div>
                      
                      {/* Description */}
                      <div className="space-y-2">
                        <Label htmlFor="edit-description">Description</Label>
                        <Textarea
                          id="edit-description"
                          value={editData.description}
                          onChange={(e) => setEditData(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Describe your intellectual property..."
                          rows={4}
                          disabled={!canEdit}
                        />
                        <p className="text-xs text-muted-foreground text-right">
                          {editData.description.length}/500
                        </p>
                      </div>
                      
                      {/* Category */}
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Select
                          value={editData.category}
                          onValueChange={(value) => setEditData(prev => ({ ...prev, category: value }))}
                          disabled={!canEdit}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {IP_CATEGORIES.map(cat => (
                              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {/* Tags */}
                      <div className="space-y-2">
                        <Label htmlFor="edit-tags">Tags</Label>
                        <Input
                          id="edit-tags"
                          value={editData.tags}
                          onChange={(e) => setEditData(prev => ({ ...prev, tags: e.target.value }))}
                          placeholder="gaming, esports, mascot (comma separated)"
                          disabled={!canEdit}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="licensing" className="space-y-6 mt-6">
                  <Card className="relative">
                    {tutorialStep === 3 && (
                      <TutorialTooltip
                        step={3}
                        totalSteps={5}
                        title={editTutorialSteps[2].title}
                        description={editTutorialSteps[2].description}
                        position="bottom"
                        onNext={() => setTutorialStep(4)}
                        onPrev={() => setTutorialStep(2)}
                        onSkip={() => setTutorialStep(0)}
                        onComplete={handleTutorialComplete}
                      />
                    )}
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        Licensing Settings
                      </CardTitle>
                      <CardDescription>Control how others can use your IP</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Minting Required Notice */}
                      {!isMinted && (
                        <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                          <div className="flex items-start gap-3">
                            <Zap className="w-5 h-5 text-yellow-500 mt-0.5" />
                            <div>
                              <p className="font-medium text-yellow-700 dark:text-yellow-400">Minting Required</p>
                              <p className="text-sm text-muted-foreground mt-1">
                                To enable licensing and earn revenue, you must mint this IP to the blockchain. 
                                This creates your Ownership NFT and Revenue Tokens.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Public/Private Toggle */}
                      <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          {editData.isPublic ? (
                            <Globe className="w-5 h-5 text-blue-500" />
                          ) : (
                            <Lock className="w-5 h-5 text-gray-500" />
                          )}
                          <div>
                            <Label className="text-base font-semibold">
                              {editData.isPublic ? 'Public IP' : 'Private IP'}
                            </Label>
                            <p className="text-sm text-muted-foreground">
                              {editData.isPublic 
                                ? 'Visible in global library'
                                : 'Only you can see this IP'
                              }
                            </p>
                          </div>
                        </div>
                        <Switch
                          checked={editData.isPublic}
                          onCheckedChange={(checked) => setEditData(prev => ({ ...prev, isPublic: checked }))}
                          disabled={!canEdit}
                        />
                      </div>
                      
                      {/* Licensing Toggle */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <Label className="text-base font-semibold">Allow Licensing</Label>
                          <p className="text-sm text-muted-foreground">
                            {isMinted 
                              ? 'Let others use this IP in their products for a fee'
                              : 'Mint first to enable licensing'}
                          </p>
                        </div>
                        <Switch
                          checked={editData.licensable}
                          onCheckedChange={(checked) => setEditData(prev => ({ ...prev, licensable: checked }))}
                          disabled={!canEdit || !isMinted}
                        />
                      </div>
                      
                      {/* Licensing Fee */}
                      {editData.licensable && isMinted && (
                        <div className="space-y-2 p-4 border rounded-lg">
                          <div className="flex items-center gap-2">
                            <Label>License Fee (Per Use)</Label>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Earn this amount each time someone uses your IP</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              type="number"
                              min="0.50"
                              step="0.25"
                              value={editData.licenseFeeUsd}
                              onChange={(e) => setEditData(prev => ({ ...prev, licenseFeeUsd: parseFloat(e.target.value) || 0.50 }))}
                              className="pl-9"
                              disabled={!canEdit}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground">Recommended: $1.50 - $5.00</p>
                        </div>
                      )}
                      
                      {/* Revenue Info */}
                      {editData.licensable && isMinted && (
                        <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                          <div className="flex items-start gap-3">
                            <TrendingUp className="w-5 h-5 text-green-500 mt-0.5" />
                            <div>
                              <p className="font-medium text-green-700 dark:text-green-400">Earning Potential</p>
                              <p className="text-sm text-muted-foreground">
                                You&apos;ll earn ${editData.licenseFeeUsd?.toFixed(2) || '0.00'} × 80% = ${((editData.licenseFeeUsd || 0) * 0.8).toFixed(2)} per use.
                                Revenue is distributed to your 80 revenue tokens.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
              
              {/* Action Buttons */}
              <div className="relative flex items-center justify-between">
                {tutorialStep === 5 && (
                  <TutorialTooltip
                    step={5}
                    totalSteps={5}
                    title={editTutorialSteps[4].title}
                    description={editTutorialSteps[4].description}
                    position="top"
                    onNext={handleTutorialComplete}
                    onPrev={() => setTutorialStep(4)}
                    onSkip={() => setTutorialStep(0)}
                    onComplete={handleTutorialComplete}
                  />
                )}
                <Button 
                  variant="destructive" 
                  onClick={() => setShowDeleteDialog(true)}
                  disabled={!canEdit}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete IP
                </Button>
                
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setSelectedIP(null)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveEdit} disabled={isSaving || !canEdit}>
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Delete Confirmation Dialog */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete IP Asset?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. The IP will be removed from your library.
                Note: You cannot delete IP that is currently used in products.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteIP} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  // Main Grid View
  return (
    <div className="flex flex-col h-full">
      <Header title="My IP" />
      
      <div className="flex-1 p-4 md:p-8 space-y-6 overflow-auto">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Intellectual Property</h1>
            <p className="text-muted-foreground">
              Mint and manage your IP as NFTs on Algorand
            </p>
          </div>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button disabled={!isConnected}>
                <Plus className="w-4 h-4 mr-2" />
                Mint IP NFT
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {mintStep === 1 ? 'Step 1: IP Details' : 'Step 2: Configure Stakeholders'}
                </DialogTitle>
                <DialogDescription>
                  {mintStep === 1 
                    ? 'Upload your artwork and set IP details.'
                    : 'Define how revenue tokens will be distributed. SECURE MetaWork gets 20% automatically.'}
                </DialogDescription>
              </DialogHeader>
              
              {/* Wallet Balance Warning */}
              {walletBalance && !walletBalance.isEnough && (
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-yellow-700 dark:text-yellow-400">Insufficient ALGO Balance</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        You need approximately <strong>0.8 ALGO</strong> to mint. 
                        Your available balance: <strong>{walletBalance.availableFormatted} ALGO</strong>.
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Please add <strong>{walletBalance.shortfallFormatted} ALGO</strong> to your wallet.
                      </p>
                      <div className="mt-3 space-y-2">
                        <p className="text-xs text-muted-foreground">
                          <strong>For Testnet:</strong> Use the{' '}
                          <a 
                            href="https://bank.testnet.algorand.network/" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            Algorand Testnet Dispenser
                          </a>
                          {' '}to get free test ALGO.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Balance OK indicator */}
              {walletBalance && walletBalance.isEnough && (
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg space-y-2">
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">Wallet balance OK ({walletBalance.availableFormatted} ALGO available)</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Connected: <code className="bg-muted px-1 py-0.5 rounded text-[10px]">{accountAddress?.substring(0, 8)}...{accountAddress?.substring(accountAddress.length - 6)}</code>
                    {' • '}
                    <span className="text-yellow-600 font-medium">TestNet</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    💡 Make sure your Pera Wallet is set to <strong>TestNet</strong> (Settings → Network) to see matching balance.
                  </p>
                </div>
              )}
              
              {/* Loading balance */}
              {isCheckingBalance && (
                <div className="p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Checking wallet balance...</span>
                  </div>
                </div>
              )}
              
              <form onSubmit={handleCreateIP} className="space-y-6">
                {/* Step Indicator */}
                <div className="flex items-center gap-2">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full ${mintStep === 1 ? 'bg-primary text-primary-foreground' : 'bg-green-500 text-white'}`}>
                    {mintStep > 1 ? <CheckCircle className="w-4 h-4" /> : '1'}
                  </div>
                  <div className={`flex-1 h-1 ${mintStep > 1 ? 'bg-green-500' : 'bg-muted'}`} />
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full ${mintStep === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                    2
                  </div>
                </div>
                
                {/* Step 1: IP Details */}
                {mintStep === 1 && (
                  <>
                    {/* Minting Info */}
                    <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Coins className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">What You&apos;ll Receive</p>
                          <ul className="text-sm text-muted-foreground mt-1 space-y-1">
                            <li>• 1 IP Ownership NFT (proves ownership)</li>
                            <li>• 100 Revenue Tokens (distributed per your config)</li>
                            <li>• 20 tokens (20%) always go to SECURE MetaWork</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    
                    {/* Public/Private Toggle */}
                    <div className="space-y-3 p-4 rounded-lg border-2 border-border bg-muted/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Label className="text-base font-semibold">
                            {formData.isPublic ? 'Public IP' : 'Private IP'}
                          </Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                <p><strong>Public:</strong> Visible in global library for licensing.</p>
                                <p className="mt-1"><strong>Private:</strong> Only you can see and use it.</p>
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
                            checked={formData.isPublic}
                            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPublic: checked }))}
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* Image Upload */}
                    <div className="space-y-2">
                      <Label>Artwork Image *</Label>
                      <div className="border-2 border-dashed rounded-lg p-6 text-center">
                        {imagePreview ? (
                          <div className="space-y-4">
                            <img 
                              src={imagePreview} 
                              alt="Preview" 
                              className="max-h-48 mx-auto rounded-lg"
                            />
                            <Button 
                              type="button" 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setImagePreview(null);
                                setFormData(prev => ({ ...prev, image: null }));
                              }}
                            >
                              Remove
                            </Button>
                          </div>
                        ) : (
                          <label className="cursor-pointer">
                            <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">
                              Click to upload or drag & drop
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              PNG, JPG, GIF up to 10MB
                            </p>
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              onChange={handleImageChange}
                            />
                          </label>
                        )}
                      </div>
                    </div>
                    
                    {/* Basic Info */}
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name *</Label>
                        <Input
                          id="name"
                          placeholder="My Awesome Artwork"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="description">Description *</Label>
                        <Textarea
                          id="description"
                          placeholder="Describe your IP..."
                          rows={3}
                          value={formData.description}
                          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="category">Category *</Label>
                          <Select
                            value={formData.category}
                            onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {IP_CATEGORIES.map(cat => (
                                <SelectItem key={cat.value} value={cat.value}>
                                  {cat.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="tags">Tags</Label>
                          <Input
                            id="tags"
                            placeholder="art, digital, character"
                            value={formData.tags}
                            onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* Licensing Settings */}
                    {formData.isPublic && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-base">Allow Licensing</Label>
                            <p className="text-xs text-muted-foreground">
                              Let others use your IP for a fee
                            </p>
                          </div>
                          <Switch
                            checked={formData.licensable}
                            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, licensable: checked }))}
                          />
                        </div>
                        
                        {formData.licensable && (
                          <div className="space-y-2">
                            <Label htmlFor="licenseFee">License Fee (USD)</Label>
                            <div className="relative">
                              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                id="licenseFee"
                                type="number"
                                min="0.50"
                                step="0.25"
                                placeholder="2.50"
                                className="pl-9"
                                value={formData.licenseFeeUsd}
                                onChange={(e) => setFormData(prev => ({ ...prev, licenseFeeUsd: parseFloat(e.target.value) || 0.50 }))}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
                
                {/* Step 2: Stakeholder Configuration */}
                {mintStep === 2 && (
                  <>
                    {/* Platform Allocation - Read Only */}
                    <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Shield className="w-5 h-5 text-primary" />
                          <div>
                            <p className="font-medium">SECURE MetaWork Platform</p>
                            <p className="text-xs text-muted-foreground font-mono">
                              WNXGR6...JYJGTI
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="secondary" className="bg-primary/20 text-primary">
                            <Lock className="w-3 h-3 mr-1" />
                            Fixed 20%
                          </Badge>
                          <p className="text-sm text-muted-foreground mt-1">
                            20 tokens
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                        <Info className="w-3 h-3" />
                        This allocation is hard-coded and cannot be modified.
                      </p>
                    </div>
                    
                    {/* Stakeholder List */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-base">Revenue Stakeholders</Label>
                        <p className="text-sm text-muted-foreground">
                          Max: 80 tokens (80%)
                        </p>
                      </div>
                      
                      {stakeholders.map((stk, index) => (
                        <div key={index} className="p-4 border rounded-lg space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              {index === 0 ? 'Creator (You)' : `Stakeholder ${index + 1}`}
                            </span>
                            {index > 0 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeStakeholder(index)}
                                className="h-8 w-8 p-0 text-destructive"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <Label>Wallet Address</Label>
                            <Input
                              placeholder="ALGO address (58 characters)"
                              value={stk.address}
                              onChange={(e) => updateStakeholder(index, 'address', e.target.value)}
                              className="font-mono text-sm"
                            />
                            {index === 0 && !stk.address && accountAddress && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => updateStakeholder(0, 'address', accountAddress)}
                              >
                                Use My Wallet
                              </Button>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Type</Label>
                              <Select
                                value={String(stk.allocationType)}
                                onValueChange={(value) => updateStakeholder(index, 'allocationType', Number(value))}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="2">Percentage</SelectItem>
                                  <SelectItem value="1">Fixed Amount</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            
                            <div className="space-y-2">
                              <Label>
                                {stk.allocationType === 1 ? 'Tokens' : 'Percentage'}
                              </Label>
                              <div className="relative">
                                <Input
                                  type="number"
                                  min="0"
                                  max={stk.allocationType === 1 ? 80 : 80}
                                  value={stk.allocationValue}
                                  onChange={(e) => updateStakeholder(index, 'allocationValue', Number(e.target.value))}
                                />
                                {stk.allocationType === 2 && (
                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addStakeholder}
                        className="w-full"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Stakeholder
                      </Button>
                    </div>
                    
                    {/* Summary */}
                    <div className="p-4 bg-muted rounded-lg">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-lg font-bold text-primary">
                            {20 + stakeholderValidation.totalOther}
                          </div>
                          <div className="text-xs text-muted-foreground">Allocated</div>
                        </div>
                        <div>
                          <div className={`text-lg font-bold ${stakeholderValidation.unallocated > 0 ? 'text-yellow-500' : 'text-green-500'}`}>
                            {stakeholderValidation.unallocated}
                          </div>
                          <div className="text-xs text-muted-foreground">Unallocated</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold">100</div>
                          <div className="text-xs text-muted-foreground">Total</div>
                        </div>
                      </div>
                      
                      {/* Progress bar */}
                      <div className="w-full h-3 bg-background rounded-full mt-4 overflow-hidden">
                        <div className="h-full flex">
                          <div className="bg-primary h-full" style={{ width: '20%' }} title="Platform" />
                          <div className="bg-green-500 h-full" style={{ width: `${stakeholderValidation.totalOther}%` }} title="Stakeholders" />
                        </div>
                      </div>
                    </div>
                    
                    {/* Validation Errors */}
                    {stakeholderValidation.errors.length > 0 && (
                      <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-destructive mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-destructive">Configuration Errors</p>
                            <ul className="text-xs text-muted-foreground mt-1">
                              {stakeholderValidation.errors.map((err, i) => (
                                <li key={i}>• {err}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
                
                <DialogFooter className="gap-2">
                  {mintStep === 2 && (
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setMintStep(1)}
                      disabled={isCreating || isMinting}
                    >
                      Back
                    </Button>
                  )}
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => {
                      resetCreateForm();
                      setShowCreateDialog(false);
                    }}
                    disabled={isCreating || isMinting}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={
                      isCreating || 
                      isMinting || 
                      (mintStep === 1 && (!formData.name || !formData.description || !formData.image || !formData.category)) ||
                      (mintStep === 2 && !stakeholderValidation.valid)
                    }
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading to IPFS...
                      </>
                    ) : isMinting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Minting...
                      </>
                    ) : mintStep === 1 ? (
                      'Next: Configure Stakeholders'
                    ) : (
                      <>
                        <Zap className="w-4 h-4 mr-2" />
                        Mint IP NFT
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        {/* Wallet Warning */}
        {!isConnected && (
          <Card className="border-yellow-500/50 bg-yellow-500/10">
            <CardContent className="flex items-center gap-4 p-4">
              <Wallet className="w-8 h-8 text-yellow-500" />
              <div className="flex-1">
                <p className="font-medium">Connect Your Wallet</p>
                <p className="text-sm text-muted-foreground">
                  Connect your Pera Wallet to mint IP NFTs on Algorand.
                </p>
              </div>
              <Button onClick={connect}>Connect Wallet</Button>
            </CardContent>
          </Card>
        )}
        
        {/* IP Assets Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : ipAssets.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <ImageIcon className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No IP Assets Yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Mint your first IP NFT to start building your creative portfolio.
              </p>
              <Button onClick={() => setShowCreateDialog(true)} disabled={!isConnected}>
                <Plus className="w-4 h-4 mr-2" />
                Mint Your First IP
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ipAssets.map((ip) => {
              const isUnminted = ip.status === 'unminted' && !ip.nftAssetId;
              const isPending = ip.revenuePoolAppId && 
                (ip.status === 'pending_pool_init' || ip.status === 'pending_pool_deploy' || 
                 ip.status === 'pending_nft_mint' || ip.status === 'pending_reinit' ||
                 (!ip.nftAssetId && ip.status !== 'unminted'));
              
              return (
                <Card 
                  key={ip.id} 
                  className="overflow-hidden hover:shadow-lg transition-all cursor-pointer hover:border-primary/50"
                  onClick={() => setSelectedIP(ip)}
                >
                  <div className="aspect-square bg-muted relative">
                    <img
                      src={ip.imageUrl}
                      alt={ip.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      {ip.isPublic !== false ? (
                        <Badge variant="secondary" className="bg-blue-500/80 text-white">
                          <Globe className="w-3 h-3" />
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-gray-500/80 text-white">
                          <Lock className="w-3 h-3" />
                        </Badge>
                      )}
                    </div>
                    
                    {/* Resume/Sync Overlay for Pending IPs */}
                    {isPending && isConnected && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Button 
                          size="sm"
                          className="bg-orange-500 hover:bg-orange-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSyncIP(ip);
                          }}
                          disabled={isSyncing || isMinting}
                        >
                          {isSyncing ? (
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                          ) : (
                            <RefreshCcw className="w-4 h-4 mr-1" />
                          )}
                          Resume Mint
                        </Button>
                      </div>
                    )}
                    
                    {/* Mint Overlay for Unminted IPs */}
                    {isUnminted && !isPending && isConnected && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Button 
                          size="sm"
                          className="bg-primary hover:bg-primary/90"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMintExistingIP(ip);
                          }}
                          disabled={isMinting}
                        >
                          {isMinting ? (
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                          ) : (
                            <Zap className="w-4 h-4 mr-1" />
                          )}
                          Mint Now
                        </Button>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{ip.name}</h3>
                        {ip.category && (
                          <p className="text-sm text-muted-foreground capitalize">{ip.category}</p>
                        )}
                      </div>
                      {getStatusBadge(ip)}
                    </div>
                    
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {ip.description}
                    </p>
                    
                    {ip.tags && ip.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {ip.tags.slice(0, 3).map((tag, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between pt-2 border-t">
                      {ip.licensable !== false && (ip.status === 'minted' || ip.nftAssetId) ? (
                        <div className="flex items-center gap-1 text-green-500 text-sm">
                          <DollarSign className="w-4 h-4" />
                          ${ip.licenseFeeUsd || '2.50'}
                        </div>
                      ) : ip.status === 'minted' || ip.nftAssetId ? (
                        <span className="text-sm text-muted-foreground">Not licensable</span>
                      ) : isConnected ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-xs text-yellow-600 border-yellow-600 hover:bg-yellow-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMintExistingIP(ip);
                          }}
                          disabled={isMinting}
                        >
                          <Zap className="w-3 h-3 mr-1" />
                          Mint to License
                        </Button>
                      ) : (
                        <span className="text-sm text-yellow-500">Connect wallet to mint</span>
                      )}
                      
                      <Button variant="ghost" size="sm" className="text-xs">
                        <Eye className="w-3 h-3 mr-1" />
                        Details
                      </Button>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Uses: {ip.usageCount || 0}</span>
                      <span>Revenue: ${ip.totalRevenue?.toFixed(2) || '0.00'}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Initial Tutorial Tooltip */}
      {tutorialStep === 1 && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center">
          <div className="relative">
            <TutorialTooltip
              step={1}
              totalSteps={5}
              title={editTutorialSteps[0].title}
              description={editTutorialSteps[0].description}
              position="bottom"
              onNext={() => {
                // If there are IP assets, select the first one
                if (ipAssets.length > 0) {
                  setSelectedIP(ipAssets[0]);
                } else {
                  setTutorialStep(0);
                  toast.info('Mint an IP asset first to continue the tutorial');
                }
              }}
              onSkip={() => setTutorialStep(0)}
              onComplete={handleTutorialComplete}
            />
          </div>
        </div>
      )}
    </div>
  );
}
