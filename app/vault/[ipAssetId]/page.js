'use client';

import { use, useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/AuthContext';
import { useWallet } from '@/lib/WalletContext';
import { toast } from 'sonner';
import IPDetailsConsumerView from '@/components/product-creator/IPDetailsView';

import {
  ArrowLeft,
  Shield,
  Lock,
  Wallet,
  Users,
  Coins,
  Loader2,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  Copy,
  Share2
} from 'lucide-react';
import Link from 'next/link';

import {
  StakeholderConfigForm,
  VaultReviewModal,
  StakeholderClaimDashboard,
  VaultStatusDisplay
} from '@/components/vault';

export default function VaultPage({ params }) {
  const { activeAddress } = useWallet();
  const unwrappedParams = use(params);
  const ipAssetId = unwrappedParams.ipAssetId;
  const [asset, setAsset] = useState(null);
  
  const { user, isAuthenticated } = useAuth();
  const { accountAddress, isConnected, connect, signTransactionGroup } = useWallet();
  
  const [ipAsset, setIpAsset] = useState(null);
  const [vault, setVault] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProposing, setIsProposing] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewMode, setReviewMode] = useState('propose');
  const [pendingStakeholders, setPendingStakeholders] = useState([]);
  const [shareUrl, setShareUrl] = useState('');
  
  // Set share URL on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShareUrl(window.location.href);
    }
  }, []);
  
  // Fetch IP asset and vault data
  useEffect(() => {
    if (ipAssetId) {
      fetchData();
    }
  }, [ipAssetId]);
  
  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch IP asset
      const ipResponse = await fetch(`/api/ip/${ipAssetId}`);
      const ipData = await ipResponse.json();
      if (ipData.success) {
        setIpAsset(ipData.ipAsset);
      }

      // Fetch vault separately so a 404 doesn't crash the page
      const vaultResponse = await fetch(`/api/vault?ipAssetId=${ipAssetId}`);
      if (vaultResponse.ok) {
        const vaultData = await vaultResponse.json();
        setVault(vaultData.vault);
      } else {
        setVault(null);
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setIsLoading(false); // Ensure loading stops no matter what
    }
  };
  
  // Copy share link
  const copyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success('Link copied!', {
      description: 'Share this link with stakeholders so they can view and claim tokens.'
    });
  };
  
  // Handle proposing stakeholder configuration
  const handlePropose = async (stakeholders) => {
    setPendingStakeholders(stakeholders);
    setReviewMode('propose');
    setShowReviewModal(true);
  };
  
  // Confirm and save proposed configuration
  const handleConfirmPropose = async () => {
    setIsProposing(true);
    try {
      const response = await fetch('/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ipAssetId,
          totalSupply: ipAsset.revenueTokens?.total || 100,
          assetId: ipAsset.revenueTokenAssetId,
          stakeholders: pendingStakeholders
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to propose configuration');
      }
      
      setVault(data.vault);
      setShowReviewModal(false);
      toast.success('Configuration Proposed', {
        description: 'Review and finalize to lock the allocations.'
      });
      
    } catch (error) {
      console.error('Propose error:', error);
      toast.error('Failed to propose configuration', {
        description: error.message
      });
    } finally {
      setIsProposing(false);
    }
  };
  
  // Handle finalization
  const handleFinalize = () => {
    setReviewMode('finalize');
    setShowReviewModal(true);
  };
  
  // Confirm and execute finalization
  const handleConfirmFinalize = async () => {
    setIsFinalizing(true);
    try {
      const response = await fetch('/api/vault/finalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vaultId: vault.id
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to finalize vault');
      }
      
      setVault(data.vault);
      setShowReviewModal(false);
      toast.success('Vault Finalized! 🎉', {
        description: 'Allocations are now locked. Stakeholders can claim their tokens.',
        duration: 10000
      });
      
    } catch (error) {
      console.error('Finalize error:', error);
      toast.error('Failed to finalize vault', {
        description: error.message
      });
    } finally {
      setIsFinalizing(false);
    }
  };
  
  // Handle token claim
  const handleClaim = async (amount) => {
    if (!isConnected || !accountAddress) {
      toast.error('Please connect your wallet');
      return;
    }
    
    // Record the claim in our database
    // Note: In a full implementation, this would also involve signing
    // an on-chain transaction through the smart contract
    const response = await fetch('/api/vault/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vaultId: vault.id,
        claimerAddress: accountAddress,
        amount,
        txId: 'simulated-' + Date.now() // In production, this would be the actual tx ID
      })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to record claim');
    }
    
    // Refresh vault data
    fetchData();
  };
  
  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // IP not found
  if (!ipAsset) {
    return (
      <div className="p-4 md:p-8">
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <AlertTriangle className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
              <h2 className="text-xl font-bold">IP Asset Not Found</h2>
              <p className="text-muted-foreground mt-2">
                The requested IP asset could not be found.
              </p>
              <Link href="/my-ip">
                <Button className="mt-4">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to My IP
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Check if IP is minted
const isMinted = (ipAsset.status === 'active' || ipAsset.status === 'minted') && ipAsset.revenueTokenAssetId;  
const isOwner = isConnected && (accountAddress === ipAsset.ownerWallet || user?.id === ipAsset.ownerId);
if (!isOwner) {
    return (
      <div className="min-h-screen bg-background">
        {/* Renders the Consumer 'Design with this' Card from GitHub */}
        <IPDetailsConsumerView ip={ipAsset} onBack={() => window.history.back()} />
      </div>
    );
  }

return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <Link href="/my-ip" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 mb-2">
              <ArrowLeft className="w-4 h-4" />
              Back to My IP
            </Link>
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <Shield className="w-7 h-7 text-primary" />
              Revenue Vault
            </h1>
            <p className="text-muted-foreground">
              Token distribution for &quot;{ipAsset.name}&quot;
            </p>
          </div>
          
          <div className="flex flex-col items-end gap-2">
                {/* Wallet Connection */}
                {isConnected ? (
                  <Badge variant="outline" className="font-mono">
                    {accountAddress?.substring(0, 8)}...{accountAddress?.substring(50)}
                  </Badge>
                ) : (
                  <Button onClick={connect} size="sm">
                    <Wallet className="w-4 h-4 mr-2" />
                    Connect Wallet
                  </Button>
                )}
                
                {/* Share Link */}
                {vault && (
                  <Button variant="outline" size="sm" onClick={copyShareLink}>
                    <Share2 className="w-4 h-4 mr-2" />
                    Share with Stakeholders
                  </Button>
                )}
              </div>
            </div>
            
            {/* Share Info for Stakeholders */}
            {vault && vault.finalized && (
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <Share2 className="w-5 h-5 text-primary" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Share this vault with stakeholders</p>
                      <p className="text-xs text-muted-foreground">
                        They can connect their wallet to view allocations and claim tokens
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input 
                        value={shareUrl} 
                        readOnly 
                        className="w-64 text-xs font-mono"
                      />
                      <Button variant="outline" size="icon" onClick={copyShareLink}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Not Minted Warning */}
            {!isMinted && (
              <Card>
                <CardContent className="py-8">
                  <div className="text-center">
                    <AlertTriangle className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
                    <h2 className="text-xl font-bold">IP Not Minted</h2>
                    <p className="text-muted-foreground mt-2">
                      This IP must be minted before you can configure the revenue vault.
                    </p>
                    <Link href="/my-ip">
                      <Button className="mt-4">
                      <Coins className="w-4 h-4 mr-2" />
                      Go Mint This IP
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Main Content - Only show if minted */}
          {isMinted && (
            <Tabs defaultValue={vault?.finalized ? 'status' : 'configure'}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="configure" disabled={vault?.finalized}>
                  <Users className="w-4 h-4 mr-2" />
                  Configure
                </TabsTrigger>
                <TabsTrigger value="status">
                  <Shield className="w-4 h-4 mr-2" />
                  Status
                </TabsTrigger>
                <TabsTrigger value="claim">
                  <Coins className="w-4 h-4 mr-2" />
                  Claim
                </TabsTrigger>
              </TabsList>
              
              {/* Configure Tab */}
              <TabsContent value="configure" className="mt-6">
                {vault?.finalized ? (
                  <Card>
                    <CardContent className="py-12">
                      <div className="text-center">
                        <Lock className="w-12 h-12 mx-auto text-primary mb-4" />
                        <h2 className="text-xl font-bold">Vault Finalized</h2>
                        <p className="text-muted-foreground mt-2">
                          The configuration has been locked and cannot be modified.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <StakeholderConfigForm
                    ipAssetId={ipAssetId}
                    ipAssetName={ipAsset.name}
                    totalSupply={ipAsset.revenueTokens?.total || 100}
                    assetId={ipAsset.revenueTokenAssetId}
                    existingStakeholders={
                      vault?.stakeholders
                        ?.filter(s => !s.isPlatform)
                        ?.map(s => ({
                          address: s.address,
                          allocationType: s.allocationType,
                          allocationValue: s.allocationValue
                        })) || []
                    }
                    onPropose={handlePropose}
                    isLoading={isProposing}
                  />
                )}
              </TabsContent>
              
              {/* Status Tab */}
              <TabsContent value="status" className="mt-6">
                {vault ? (
                  <VaultStatusDisplay
                    vault={vault}
                    onFinalize={handleFinalize}
                    canFinalize={!vault.finalized && ipAsset.ownerId === user?.id}
                  />
                ) : (
                  <Card>
                    <CardContent className="py-12">
                      <div className="text-center">
                        <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h2 className="text-xl font-bold">No Configuration Yet</h2>
                        <p className="text-muted-foreground mt-2">
                          Use the Configure tab to set up stakeholder allocations.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
              
              {/* Claim Tab */}
              <TabsContent value="claim" className="mt-6">
                {vault ? (
                  <StakeholderClaimDashboard
                    vaultId={vault.id}
                    onClaim={handleClaim}
                  />
                ) : (
                  <Card>
                    <CardContent className="py-12">
                      <div className="text-center">
                        <Coins className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h2 className="text-xl font-bold">No Vault Configured</h2>
                        <p className="text-muted-foreground mt-2">
                          Configure and finalize a vault before claims can be made.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          )}
          
          {/* Review Modal */}
          <VaultReviewModal
            vault={reviewMode === 'propose' ? {
              ...vault,
              ipAssetName: ipAsset?.name,
              totalSupply: ipAsset?.revenueTokens?.total || 100,
              stakeholders: [
                {
                  address: 'WNXGR6DCD4FWCK62JHWNI6OE37XMJGZFHO42FYFEGW5P3G4MYO4AJYJGTI',
                  isPlatform: true,
                  tokenAmount: Math.floor((ipAsset?.revenueTokens?.total || 100) * 0.2),
                  percentage: 20
                },
                ...pendingStakeholders.map(s => ({
                  ...s,
                  tokenAmount: s.allocationType === 1 
                    ? s.allocationValue 
                    : Math.floor((s.allocationValue / 100) * (ipAsset?.revenueTokens?.total || 100)),
                  percentage: s.allocationType === 1
                    ? (s.allocationValue / (ipAsset?.revenueTokens?.total || 100)) * 100
                    : s.allocationValue
                }))
              ],
              platformAllocation: Math.floor((ipAsset?.revenueTokens?.total || 100) * 0.2),
              unallocated: 0
            } : vault}
            mode={reviewMode}
            isOpen={showReviewModal}
            onClose={() => setShowReviewModal(false)}
            onConfirm={reviewMode === 'propose' ? handleConfirmPropose : handleConfirmFinalize}
            isLoading={isProposing || isFinalizing}
          />
      </div>
    </div>
  );
}
