'use client';

import { useState, useEffect, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useWallet } from '@/lib/WalletContext';
import { useAuth } from '@/lib/AuthContext';
import { toast } from 'sonner';
import {
  Wallet,
  Coins,
  DollarSign,
  CheckCircle,
  Loader2,
  TrendingUp,
  ExternalLink,
  RefreshCcw,
  ArrowRight,
  Gift,
  AlertCircle
} from 'lucide-react';

// BigInt-safe JSON replacer
const bigintReplacer = (_key, value) =>
  typeof value === 'bigint' ? value.toString() : value;

export default function ClaimPage() {
  const { accountAddress, isConnected, connect, signTransactionGroup } = useWallet();
  const { getAuthHeader, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('tokens');
  const [isLoading, setIsLoading] = useState(false);
  
  // Claimable Tokens State
  const [claimableTokens, setClaimableTokens] = useState([]);
  const [optingIn, setOptingIn] = useState(null);
  const [claimingTokens, setClaimingTokens] = useState(null);
  
  // Revenue Pools State
  const [revenuePools, setRevenuePools] = useState([]);
  const [claimingRevenue, setClaimingRevenue] = useState(null);
  const [claimAmounts, setClaimAmounts] = useState({});
  const [isRepairing, setIsRepairing] = useState(false);
  
  // IPs that need pool reinitialization
  const [uninitializedIPs, setUninitializedIPs] = useState([]);
  const [reinitializingIP, setReinitializingIP] = useState(null);

  // Repair tokens function - backfills missing token IDs from on-chain state
  const handleRepairTokens = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in first');
      return;
    }
    
    setIsRepairing(true);
    try {
      const authHeaders = getAuthHeader();
      const response = await fetch('/api/ip/repair-tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        credentials: 'include'
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      
      if (data.repaired > 0) {
        toast.success(`Repaired ${data.repaired} IP(s) with missing token IDs`);
        // Refresh data
        await fetchData();
      } else if (data.failed > 0) {
        toast.warning(`No IPs could be repaired. ${data.failed} had issues.`);
      } else {
        toast.info('No IPs needed repair');
      }
    } catch (error) {
      console.error('Repair error:', error);
      toast.error(error.message || 'Failed to repair tokens');
    } finally {
      setIsRepairing(false);
    }
  };

  // Reinitialize pool - for pools that were deployed but not properly initialized
  const handleReinitializePool = async (ip) => {
    if (!isConnected || !accountAddress) {
      toast.error('Please connect your wallet');
      return;
    }
    
    setReinitializingIP(ip.id);
    try {
      const authHeaders = getAuthHeader();
      
      // Step 1: Get reinit transactions
      toast.loading('Checking pool status...', { id: 'reinit-progress' });
      
      const response = await fetch('/api/ip/reinitialize-pool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        credentials: 'include',
        body: JSON.stringify({ ipAssetId: ip.id }, bigintReplacer)
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      
      // If pool was already initialized, refresh data immediately without signing
      if (data.alreadyInitialized) {
        toast.success(`Pool was already initialized! Token ID: ${data.revenueTokenId}`, { id: 'reinit-progress' });
        // Immediately refresh data to show updated state
        await fetchData();
        return;
      }
      
      // Step 2: Sign transactions
      toast.loading(`Sign ${data.transactionCount} transactions in Pera Wallet...`, { id: 'reinit-progress' });
      
      const txnBytes = data.transactions.map(txn => 
        new Uint8Array(Buffer.from(txn, 'base64'))
      );
      
      const signedTxns = await signTransactionGroup(txnBytes);
      
      if (!signedTxns || signedTxns.length === 0) {
        throw new Error('Transaction signing was cancelled');
      }
      
      // Step 3: Submit and confirm
      toast.loading('Submitting transactions...', { id: 'reinit-progress' });
      
      const confirmResponse = await fetch('/api/ip/reinitialize-pool', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        credentials: 'include',
        body: JSON.stringify({
          ipAssetId: ip.id,
          signedTxns: signedTxns.map(txn => Buffer.from(txn).toString('base64'))
        }, bigintReplacer)
      });
      
      const result = await confirmResponse.json();
      if (!confirmResponse.ok) throw new Error(result.error);
      
      toast.success(`Pool reinitialized! Token ID: ${result.revenueTokenId}`, { id: 'reinit-progress' });
      await fetchData();
      
    } catch (error) {
      console.error('Reinit error:', error);
      if (error.message?.includes('cancelled')) {
        toast.error('Transaction cancelled', { id: 'reinit-progress' });
      } else {
        toast.error(error.message || 'Failed to reinitialize pool', { id: 'reinit-progress' });
      }
    } finally {
      setReinitializingIP(null);
    }
  };

  const fetchClaimableTokens = useCallback(async () => {
    if (!accountAddress) return;
    try {
      const response = await fetch(`/api/revenue-tokens/claimable?userAddress=${accountAddress}`);
      if (response.ok) {
        const data = await response.json();
        setClaimableTokens(data.claimableTokens || []);
      }
    } catch (error) {
      console.error('Error fetching claimable tokens:', error);
    }
  }, [accountAddress]);

  const fetchRevenuePools = useCallback(async () => {
    if (!accountAddress) return;
    try {
      const authHeaders = getAuthHeader();
      const ipResponse = await fetch('/api/ip', {
        credentials: 'include',
        headers: authHeaders
      });
      if (!ipResponse.ok) {
        console.log('IP fetch failed:', ipResponse.status);
        return;
      }
      
      const ipResult = await ipResponse.json();
      // API returns { ipAssets: [...] } or direct array
      let ipData = [];
      if (ipResult.ipAssets) {
        ipData = ipResult.ipAssets;
      } else if (Array.isArray(ipResult)) {
        ipData = ipResult;
      }
      
      const ipsWithPools = ipData.filter(ip => ip.revenuePoolAppId);
      
      // Find IPs that have pools but no valid token ID (need reinitialization)
      const needsReinit = ipsWithPools.filter(ip => {
        const tokenId = ip.revenueTokenAssetId ?? ip.revenueTokenId;
        return !tokenId || tokenId === 0;
      });
      setUninitializedIPs(needsReinit);
      console.log('[claim] IPs needing reinitialization:', needsReinit.length);

      const poolsWithClaimInfo = await Promise.all(
        ipsWithPools.map(async (ip) => {
          try {
            const claimResponse = await fetch(
              `/api/revenue-pool/claim?appId=${Number(ip.revenuePoolAppId)}&userAddress=${accountAddress}`
            );
            if (claimResponse.ok) {
              const claimData = await claimResponse.json();
              return { ...ip, claimInfo: claimData };
            }
          } catch (err) {
            console.error('Error fetching claim info:', err);
          }
          return { ...ip, claimInfo: null };
        })
      );

      const userPools = poolsWithClaimInfo.filter(
        pool => pool.claimInfo?.user?.tokenBalance > 0 || pool.claimInfo?.pool?.balance > 0
      );
      setRevenuePools(userPools);
    } catch (error) {
      console.error('Error fetching revenue pools:', error);
    }
  }, [accountAddress, getAuthHeader]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([fetchClaimableTokens(), fetchRevenuePools()]);
    setIsLoading(false);
  }, [fetchClaimableTokens, fetchRevenuePools]);

  useEffect(() => {
    if (isConnected && accountAddress) {
      fetchData();
    } else {
      setClaimableTokens([]);
      setRevenuePools([]);
    }
  }, [isConnected, accountAddress, fetchData]);

  // Opt-in to a revenue token using signTransactionGroup
  const handleOptIn = async (token) => {
    if (!isConnected || !accountAddress) {
      toast.error('Please connect your wallet');
      return;
    }

    setOptingIn(token.revenueTokenId);
    try {
      const response = await fetch('/api/revenue-tokens/claimable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userAddress: accountAddress,
          revenueTokenId: Number(token.revenueTokenId)
        }, bigintReplacer)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      // Sign with signTransactionGroup helper (handles BigInt properly)
      const txnBytes = new Uint8Array(Buffer.from(data.transaction, 'base64'));
      const signedTxns = await signTransactionGroup([txnBytes]);
      
      if (!signedTxns || signedTxns.length === 0) {
        throw new Error('Transaction signing was cancelled');
      }

      // Submit transaction
      const algosdk = (await import('algosdk')).default;
      const algodClient = new algosdk.Algodv2('', 'https://testnet-api.algonode.cloud', '');
      await algodClient.sendRawTransaction(signedTxns[0]).do();

      toast.success(`Opted in to ${token.ipName} revenue token!`);
      
      // Auto-refresh data after successful opt-in
      await fetchData();

    } catch (error) {
      console.error('Opt-in error:', error);
      toast.error(error.message || 'Failed to opt-in');
    } finally {
      setOptingIn(null);
    }
  };

  // Claim revenue tokens (after opt-in) using signTransactionGroup
  const handleClaimTokens = async (token) => {
    if (!isConnected || !accountAddress) {
      toast.error('Please connect your wallet');
      return;
    }

    setClaimingTokens(token.ipId);
    try {
      const response = await fetch('/api/revenue-tokens/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userAddress: accountAddress,
          ipId: token.ipId
        }, bigintReplacer)
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.needsOptIn) {
          toast.error('Please opt-in to the token first');
          return;
        }
        throw new Error(data.error);
      }

      // Sign the claim transaction using signTransactionGroup
      const txnBytes = new Uint8Array(Buffer.from(data.transaction, 'base64'));
      const signedTxns = await signTransactionGroup([txnBytes]);
      
      if (!signedTxns || signedTxns.length === 0) {
        throw new Error('Transaction signing was cancelled');
      }

      // Submit the signed claim transaction
      const submitResponse = await fetch('/api/revenue-tokens/claim', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signedTxn: Buffer.from(signedTxns[0]).toString('base64')
        }, bigintReplacer)
      });

      const submitResult = await submitResponse.json();
      if (!submitResponse.ok) {
        throw new Error(submitResult.error);
      }

      toast.success(`Claimed ${data.claimInfo.tokensToTransfer} revenue tokens from ${token.ipName}!`);
      
      // Auto-refresh data after successful claim
      await fetchData();
      
    } catch (error) {
      console.error('Claim tokens error:', error);
      toast.error(error.message || 'Failed to claim tokens');
    } finally {
      setClaimingTokens(null);
    }
  };

  // Claim USDC from revenue pool using signTransactionGroup
  const handleClaimRevenue = async (pool) => {
    if (!isConnected || !accountAddress) {
      toast.error('Please connect your wallet');
      return;
    }

    const amount = claimAmounts[pool.id] || pool.claimInfo?.user?.claimableAmount;
    if (!amount || amount <= 0) {
      toast.error('No revenue to claim');
      return;
    }

    setClaimingRevenue(pool.id);
    try {
      const response = await fetch('/api/revenue-pool/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claimerAddress: accountAddress,
          appId: Number(pool.revenuePoolAppId),
          amount: parseInt(amount),
          userTokenBalance: Number(pool.claimInfo?.user?.tokenBalance || 0)
        }, bigintReplacer)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      // Sign with signTransactionGroup helper
      const txnBytes = new Uint8Array(Buffer.from(data.transaction, 'base64'));
      const signedTxns = await signTransactionGroup([txnBytes]);
      
      if (!signedTxns || signedTxns.length === 0) {
        throw new Error('Transaction signing was cancelled');
      }

      const submitResponse = await fetch('/api/revenue-pool/claim', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signedTxn: Buffer.from(signedTxns[0]).toString('base64')
        }, bigintReplacer)
      });

      const submitData = await submitResponse.json();
      if (!submitResponse.ok) throw new Error(submitData.error);

      toast.success(`Claimed ${(amount / 1000000).toFixed(2)} USDC!`);
      
      // Auto-refresh data after successful claim
      await fetchData();
      setClaimAmounts({ ...claimAmounts, [pool.id]: '' });

    } catch (error) {
      console.error('Claim revenue error:', error);
      toast.error(error.message || 'Failed to claim revenue');
    } finally {
      setClaimingRevenue(null);
    }
  };

  // Summary calculations
  const totalClaimableTokens = claimableTokens.reduce((sum, t) => sum + t.claimableAmount, 0);
  const totalOwnedTokens = claimableTokens.reduce((sum, t) => sum + t.existingBalance, 0);
  const totalClaimableUSDC = revenuePools.reduce(
    (sum, p) => sum + (p.claimInfo?.user?.claimableAmount || 0), 0
  );

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <Coins className="w-7 h-7 text-primary" />
              Revenue & Tokens
            </h1>
            <p className="text-muted-foreground mt-1">
              Claim your revenue tokens and USDC from IP revenue pools
            </p>
          </div>
          {isConnected && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleRepairTokens} disabled={isRepairing || isLoading}>
                {isRepairing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <AlertCircle className="w-4 h-4 mr-2" />
                )}
                {isRepairing ? 'Repairing...' : 'Repair Tokens'}
              </Button>
              <Button variant="outline" size="sm" onClick={fetchData} disabled={isLoading}>
                <RefreshCcw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          )}
        </div>

        {/* Not Connected */}
        {!isConnected && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Wallet className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-bold mb-2">Connect Your Wallet</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Connect your Pera Wallet to view and claim your revenue tokens and USDC.
                </p>
                <Button size="lg" onClick={connect}>
                  <Wallet className="w-5 h-5 mr-2" />
                  Connect Pera Wallet
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Loading */}
        {isConnected && isLoading && (
          <Card>
            <CardContent className="py-12">
              <div className="flex flex-col items-center">
                <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Loading your tokens and pools...</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Connected Content */}
        {isConnected && !isLoading && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                      <Coins className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">{totalOwnedTokens}</p>
                      <p className="text-xs text-muted-foreground">Tokens Owned</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                      <Gift className="w-5 h-5 text-yellow-500" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">{totalClaimableTokens}</p>
                      <p className="text-xs text-muted-foreground">Tokens Claimable</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">${(totalClaimableUSDC / 1000000).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">USDC Claimable</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">{revenuePools.length}</p>
                      <p className="text-xs text-muted-foreground">Revenue Pools</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Uninitialized Pools Alert */}
            {uninitializedIPs.length > 0 && (
              <Card className="border-yellow-500/50 bg-yellow-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-yellow-500">
                    <AlertCircle className="w-5 h-5" />
                    Pools Need Initialization ({uninitializedIPs.length})
                  </CardTitle>
                  <CardDescription>
                    These IPs have pools deployed but tokens were not created. Click reinitialize to fix.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {uninitializedIPs.map((ip) => (
                      <div key={ip.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {ip.imageUrl && (
                            <img 
                              src={ip.imageUrl} 
                              alt={ip.name}
                              className="w-10 h-10 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <p className="font-medium">{ip.name}</p>
                            <p className="text-xs text-muted-foreground">
                              Pool: {ip.revenuePoolAppId} | Status: {ip.status}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleReinitializePool(ip)}
                          disabled={reinitializingIP === ip.id}
                          className="bg-yellow-600 hover:bg-yellow-700"
                        >
                          {reinitializingIP === ip.id ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Reinitializing...
                            </>
                          ) : (
                            <>
                              <RefreshCcw className="w-4 h-4 mr-2" />
                              Reinitialize
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="tokens" className="flex items-center gap-2">
                  <Coins className="w-4 h-4" />
                  Revenue Tokens ({claimableTokens.length})
                </TabsTrigger>
                <TabsTrigger value="pools" className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Revenue Pools ({revenuePools.length})
                </TabsTrigger>
              </TabsList>

              {/* Revenue Tokens Tab */}
              <TabsContent value="tokens">
                <Card>
                  <CardHeader>
                    <CardTitle>Your Revenue Tokens</CardTitle>
                    <CardDescription>
                      Claim your allocated revenue tokens from IP assets
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {claimableTokens.length === 0 ? (
                      <div className="text-center py-12">
                        <Coins className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-medium mb-2">No Claimable Tokens</h3>
                        <p className="text-sm text-muted-foreground">
                          You don&apos;t have any revenue tokens to claim yet.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {claimableTokens.map((token) => (
                          <div key={token.ipId} className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                {token.ipImage && (
                                  <img 
                                    src={token.ipImage} 
                                    alt={token.ipName}
                                    className="w-12 h-12 rounded-lg object-cover"
                                  />
                                )}
                                <div>
                                  <h3 className="font-medium">{token.ipName}</h3>
                                  <p className="text-sm text-muted-foreground">
                                    {token.stakeholderPercentage}% allocation
                                  </p>
                                </div>
                              </div>
                              <Badge variant="outline">
                                Token ID: {token.revenueTokenId}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-3 gap-4 text-center">
                              <div className="p-2 bg-muted rounded">
                                <p className="text-lg font-bold">{token.allocatedTokens}</p>
                                <p className="text-xs text-muted-foreground">Allocated</p>
                              </div>
                              <div className="p-2 bg-muted rounded">
                                <p className="text-lg font-bold">{token.existingBalance}</p>
                                <p className="text-xs text-muted-foreground">Owned</p>
                              </div>
                              <div className="p-2 bg-green-500/10 rounded">
                                <p className="text-lg font-bold text-green-500">{token.claimableAmount}</p>
                                <p className="text-xs text-muted-foreground">Claimable</p>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              {token.needsOptIn ? (
                                <Button
                                  onClick={() => handleOptIn(token)}
                                  disabled={optingIn === token.revenueTokenId}
                                  className="flex-1"
                                >
                                  {optingIn === token.revenueTokenId ? (
                                    <>
                                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                      Opting In...
                                    </>
                                  ) : (
                                    <>
                                      <ArrowRight className="w-4 h-4 mr-2" />
                                      Opt-In to Token
                                    </>
                                  )}
                                </Button>
                              ) : token.claimableAmount > 0 ? (
                                <Button
                                  onClick={() => handleClaimTokens(token)}
                                  disabled={claimingTokens === token.ipId}
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                  {claimingTokens === token.ipId ? (
                                    <>
                                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                      Claiming...
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle className="w-4 h-4 mr-2" />
                                      Claim {token.claimableAmount} Tokens
                                    </>
                                  )}
                                </Button>
                              ) : (
                                <Button disabled className="flex-1">
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  All Tokens Claimed
                                </Button>
                              )}
                              
                              <a
                                href={`https://testnet.explorer.perawallet.app/asset/${token.revenueTokenId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Button variant="outline" size="icon">
                                  <ExternalLink className="w-4 h-4" />
                                </Button>
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Revenue Pools Tab */}
              <TabsContent value="pools">
                <Card>
                  <CardHeader>
                    <CardTitle>Your Revenue Pools</CardTitle>
                    <CardDescription>
                      Claim USDC from IP revenue pools where you hold tokens
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {revenuePools.length === 0 ? (
                      <div className="text-center py-12">
                        <DollarSign className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-medium mb-2">No Revenue Pools</h3>
                        <p className="text-sm text-muted-foreground">
                          You don&apos;t have revenue tokens in any pools yet.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {revenuePools.map((pool) => (
                          <div key={pool.id} className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-medium">{pool.name}</h3>
                                <p className="text-sm text-muted-foreground">
                                  Pool Balance: ${pool.claimInfo?.pool?.balanceFormatted || '0.00'} USDC
                                </p>
                              </div>
                              <Badge variant="outline">
                                {pool.claimInfo?.user?.tokenBalance || 0} tokens
                              </Badge>
                            </div>

                            <div className="grid grid-cols-4 gap-2 text-center text-sm">
                              <div className="p-2 bg-muted rounded">
                                <p className="font-bold">{pool.claimInfo?.user?.sharePercentage || 0}%</p>
                                <p className="text-xs text-muted-foreground">Your Share</p>
                              </div>
                              <div className="p-2 bg-muted rounded">
                                <p className="font-bold">${pool.claimInfo?.pool?.totalDepositedFormatted || '0.00'}</p>
                                <p className="text-xs text-muted-foreground">Total Revenue</p>
                              </div>
                              <div className="p-2 bg-green-500/10 rounded">
                                <p className="font-bold text-green-500">${pool.claimInfo?.user?.claimableFormatted || '0.00'}</p>
                                <p className="text-xs text-muted-foreground">Claimable</p>
                              </div>
                              <div className="p-2 bg-muted rounded">
                                <p className="font-bold">${pool.claimInfo?.pool?.totalClaimedFormatted || '0.00'}</p>
                                <p className="text-xs text-muted-foreground">Claimed</p>
                              </div>
                            </div>

                            {(pool.claimInfo?.user?.claimableAmount || 0) > 0 ? (
                              <div className="flex gap-2">
                                <Input
                                  type="number"
                                  placeholder={`Max: ${pool.claimInfo?.user?.claimableFormatted} USDC`}
                                  value={claimAmounts[pool.id] ? claimAmounts[pool.id] / 1000000 : ''}
                                  onChange={(e) => setClaimAmounts({
                                    ...claimAmounts,
                                    [pool.id]: e.target.value ? Math.floor(parseFloat(e.target.value) * 1000000) : ''
                                  })}
                                  className="flex-1"
                                />
                                <Button
                                  onClick={() => handleClaimRevenue(pool)}
                                  disabled={claimingRevenue === pool.id}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  {claimingRevenue === pool.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    'Claim USDC'
                                  )}
                                </Button>
                                <a
                                  href={`https://testnet.explorer.perawallet.app/application/${pool.revenuePoolAppId}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <Button variant="outline" size="icon">
                                    <ExternalLink className="w-4 h-4" />
                                  </Button>
                                </a>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-2 p-2 text-sm text-muted-foreground">
                                <AlertCircle className="w-4 h-4" />
                                No revenue to claim yet
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}
