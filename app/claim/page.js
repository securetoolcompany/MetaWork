'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useWallet } from '@/lib/WalletContext';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  Wallet,
  Coins,
  Shield,
  Lock,
  CheckCircle,
  Clock,
  Loader2,
  AlertTriangle,
  ArrowRight,
  Gift,
  TrendingUp
} from 'lucide-react';

const SECURE_METAWORK_ADDRESS = 'WNXGR6DCD4FWCK62JHWNI6OE37XMJGZFHO42FYFEGW5P3G4MYO4AJYJGTI';

export default function ClaimTokensPage() {
  const { accountAddress, isConnected, connect } = useWallet();
  const [stakeholderData, setStakeholderData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    if (isConnected && accountAddress) {
      fetchStakeholderData();
    } else {
      setStakeholderData(null);
    }
  }, [isConnected, accountAddress]);
  
  const fetchStakeholderData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/vault/stakeholder?address=${accountAddress}`);
      if (response.ok) {
        const data = await response.json();
        setStakeholderData(data);
      } else {
        setStakeholderData({ vaults: [], summary: { totalAllocated: 0, totalClaimed: 0, totalRemaining: 0 } });
      }
    } catch (error) {
      console.error('Error fetching stakeholder data:', error);
      toast.error('Failed to load your token allocations');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Coins className="w-7 h-7 text-primary" />
            Revenue Token Claims
          </h1>
          <p className="text-muted-foreground mt-1">
            View and claim your revenue token allocations from IP vaults
          </p>
        </div>
        
        {/* Not Connected State */}
        {!isConnected && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Wallet className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-bold mb-2">Connect Your Wallet</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Connect your Pera Wallet to view your revenue token allocations 
                  and claim tokens from IP vaults where you&apos;re a stakeholder.
                </p>
                <Button size="lg" onClick={connect}>
                  <Wallet className="w-5 h-5 mr-2" />
                  Connect Pera Wallet
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Loading State */}
        {isConnected && isLoading && (
          <Card>
            <CardContent className="py-12">
              <div className="flex flex-col items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Loading your allocations...</p>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Connected State */}
        {isConnected && !isLoading && stakeholderData && (
          <>
            {/* Wallet Info */}
            <Card>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <Wallet className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Connected Wallet</p>
                      <p className="font-mono text-sm">
                        {accountAddress?.substring(0, 12)}...{accountAddress?.substring(46)}
                      </p>
                    </div>
                  </div>
                  {stakeholderData.isPlatformAddress && (
                    <Badge className="bg-primary">
                      <Shield className="w-3 h-3 mr-1" />
                      Platform Wallet
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="py-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                      <Gift className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stakeholderData.summary?.totalAllocated || 0}</p>
                      <p className="text-sm text-muted-foreground">Total Allocated</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="py-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stakeholderData.summary?.totalClaimed || 0}</p>
                      <p className="text-sm text-muted-foreground">Total Claimed</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="py-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-yellow-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stakeholderData.summary?.totalRemaining || 0}</p>
                      <p className="text-sm text-muted-foreground">Available to Claim</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Vault List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Your Vault Allocations
                </CardTitle>
                <CardDescription>
                  {stakeholderData.vaultCount || 0} vault(s) where you have token allocations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {stakeholderData.vaults?.length === 0 ? (
                  <div className="text-center py-12">
                    <Coins className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-medium mb-2">No Allocations Found</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                      You don&apos;t have any token allocations yet. When someone includes 
                      your wallet address as a stakeholder in their IP vault, 
                      you&apos;ll see it here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stakeholderData.vaults?.map((vault) => (
                      <div key={vault.vaultId} className="p-4 border rounded-lg space-y-4">
                        {/* Vault Header */}
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-medium flex items-center gap-2">
                              {vault.ipAssetName}
                              {vault.stakeholder.isPlatform && (
                                <Badge variant="outline" className="text-xs">
                                  <Shield className="w-3 h-3 mr-1" />
                                  Platform
                                </Badge>
                              )}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Vault ID: {vault.vaultId.substring(0, 8)}...
                            </p>
                          </div>
                          <Badge variant={vault.finalized ? 'default' : 'secondary'}>
                            {vault.finalized ? (
                              <>
                                <Lock className="w-3 h-3 mr-1" />
                                Finalized
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3 mr-1" />
                                Pending
                              </>
                            )}
                          </Badge>
                        </div>
                        
                        {/* Allocation Details */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center p-3 bg-muted rounded-lg">
                            <p className="text-lg font-bold text-primary">
                              {vault.stakeholder.percentage.toFixed(1)}%
                            </p>
                            <p className="text-xs text-muted-foreground">Your Share</p>
                          </div>
                          <div className="text-center p-3 bg-muted rounded-lg">
                            <p className="text-lg font-bold">
                              {vault.stakeholder.tokenAmount}
                            </p>
                            <p className="text-xs text-muted-foreground">Tokens Allocated</p>
                          </div>
                          <div className="text-center p-3 bg-green-500/10 rounded-lg">
                            <p className="text-lg font-bold text-green-500">
                              {vault.stakeholder.claimed}
                            </p>
                            <p className="text-xs text-muted-foreground">Claimed</p>
                          </div>
                          <div className="text-center p-3 bg-yellow-500/10 rounded-lg">
                            <p className="text-lg font-bold text-yellow-500">
                              {vault.stakeholder.remaining}
                            </p>
                            <p className="text-xs text-muted-foreground">Remaining</p>
                          </div>
                        </div>
                        
                        {/* Progress */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Claim Progress</span>
                            <span>
                              {vault.stakeholder.claimed} / {vault.stakeholder.tokenAmount}
                            </span>
                          </div>
                          <Progress 
                            value={(vault.stakeholder.claimed / vault.stakeholder.tokenAmount) * 100} 
                            className="h-2"
                          />
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center justify-between pt-2">
                          {!vault.finalized ? (
                            <div className="flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-400">
                              <AlertTriangle className="w-4 h-4" />
                              Vault not yet finalized - claims unavailable
                            </div>
                          ) : vault.stakeholder.canClaim ? (
                            <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                              <CheckCircle className="w-4 h-4" />
                              {vault.stakeholder.remaining} tokens available to claim
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <CheckCircle className="w-4 h-4" />
                              All tokens claimed
                            </div>
                          )}
                          
                          <Link href={`/vault/${vault.ipAssetId}`}>
                            <Button variant="outline" size="sm">
                              View Vault
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Info Card */}
            <Card>
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium">How Revenue Sharing Works</h3>
                    <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                      <li>• When someone mints an IP, they configure stakeholder allocations</li>
                      <li>• SECURE MetaWork always receives a fixed 20% (hard-coded)</li>
                      <li>• Other stakeholders share the remaining 80%</li>
                      <li>• Once finalized, allocations are locked and immutable</li>
                      <li>• Stakeholders can claim their tokens from the vault</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
