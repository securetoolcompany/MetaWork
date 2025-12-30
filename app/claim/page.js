'use client';

import { useState, useEffect, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useWallet } from '@/lib/WalletContext'; // RESTORED: Uses WalletContext for connection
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
  // RESTORED: useWallet hook for wallet connection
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

  // --- REPAIR & REINIT LOGIC (Kept from your original file) ---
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

  const handleReinitializePool = async (ip) => {
    if (!isConnected || !accountAddress) {
      toast.error('Please connect your wallet');
      return;
    }
    setReinitializingIP(ip.id);
    try {
      const authHeaders = getAuthHeader();
      toast.loading('Checking pool status...', { id: 'reinit-progress' });

      const response = await fetch('/api/ip/reinitialize-pool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        credentials: 'include',
        body: JSON.stringify({ ipAssetId: ip.id }, bigintReplacer)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      if (data.alreadyInitialized) {
        toast.success(`Pool was already initialized!`, { id: 'reinit-progress' });
        await fetchData();
        return;
      }

      toast.loading(`Sign ${data.transactionCount} transactions...`, { id: 'reinit-progress' });
      const txnBytes = data.transactions.map(txn => new Uint8Array(Buffer.from(txn, 'base64')));
      const signedTxns = await signTransactionGroup(txnBytes);

      if (!signedTxns || signedTxns.length === 0) throw new Error('Cancelled');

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

      if (!confirmResponse.ok) throw new Error('Confirmation failed');

      toast.success(`Pool reinitialized!`, { id: 'reinit-progress' });
      await fetchData();

    } catch (error) {
      console.error('Reinit error:', error);
      toast.error(error.message || 'Failed', { id: 'reinit-progress' });
    } finally {
      setReinitializingIP(null);
    }
  };

  // --- DATA FETCHING ---

  const fetchClaimableTokens = useCallback(async () => {
    if (!accountAddress) return;
    try {
      const response = await fetch(`/api/revenue-tokens/claimable?address=${accountAddress}&userAddress=${accountAddress}`);
      if (response.ok) {
        const data = await response.json();
        // FIX: Support both 'items' (my API fix) and 'claimableTokens' (original)
        setClaimableTokens(data.items || data.claimableTokens || []);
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
      if (!ipResponse.ok) return;

      const ipResult = await ipResponse.json();
      let ipData = ipResult.ipAssets || (Array.isArray(ipResult) ? ipResult : []);

      const ipsWithPools = ipData.filter(ip => ip.revenuePoolAppId);

      // Find IPs needing reinit
      const needsReinit = ipsWithPools.filter(ip => {
        const tokenId = ip.revenueTokenAssetId ?? ip.revenueTokenId;
        return !tokenId || tokenId === 0;
      });
      setUninitializedIPs(needsReinit);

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
          } catch (err) { /* ignore */ }
          return { ...ip, claimInfo: null };
        })
      );

      // FIX: REMOVED STRICT FILTERING
      // Show ALL pools where user is a stakeholder, even if balance is currently 0
      // This helps debug why you can't see "where to claim"
      const userPools = poolsWithClaimInfo.filter(
        pool => pool.claimInfo && pool.claimInfo.user // Ensure we at least got user data
      );

      setRevenuePools(userPools);
    } catch (error) {
      console.error('Error fetching pools:', error);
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

  // --- ACTIONS (Opt-In, Claim) ---

  const handleOptIn = async (token) => {
    if (!isConnected) return toast.error('Connect wallet');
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

      const txnBytes = new Uint8Array(Buffer.from(data.transaction, 'base64'));
      const signedTxns = await signTransactionGroup([txnBytes]);
      if (!signedTxns?.length) throw new Error('Cancelled');

      // Submit raw transaction
      const algosdk = (await import('algosdk')).default;
      const algodClient = new algosdk.Algodv2('', 'https://testnet-api.algonode.cloud', '');
      await algodClient.sendRawTransaction(signedTxns[0]).do();

      toast.success('Opted in!');
      await fetchData();
    } catch (error) {
      toast.error(error.message || 'Opt-in failed');
    } finally {
      setOptingIn(null);
    }
  };

  const handleClaimTokens = async (token) => {
    if (!isConnected) return toast.error('Connect wallet');
    setClaimingTokens(token.ipId);
    try {
      const response = await fetch('/api/revenue-tokens/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userAddress: accountAddress, ipId: token.ipId }, bigintReplacer)
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.needsOptIn) return toast.error('Opt-in required');
        throw new Error(data.error);
      }

      const txnBytes = new Uint8Array(Buffer.from(data.transaction, 'base64'));
      const signedTxns = await signTransactionGroup([txnBytes]);
      if (!signedTxns?.length) throw new Error('Cancelled');

      const submitResponse = await fetch('/api/revenue-tokens/claim', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signedTxn: Buffer.from(signedTxns[0]).toString('base64') }, bigintReplacer)
      });

      if (!submitResponse.ok) throw new Error('Claim failed');

      toast.success(`Claimed ${data.claimInfo?.tokensToTransfer || 'tokens'}!`);
      await fetchData();
    } catch (error) {
      toast.error(error.message || 'Claim failed');
    } finally {
      setClaimingTokens(null);
    }
  };

  const handleClaimRevenue = async (pool) => {
    if (!isConnected) return toast.error('Connect wallet');
    const amount = claimAmounts[pool.id] || pool.claimInfo?.user?.claimableAmount;
    if (!amount || amount <= 0) return toast.error('No revenue to claim');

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

      const txnBytes = new Uint8Array(Buffer.from(data.transaction, 'base64'));
      const signedTxns = await signTransactionGroup([txnBytes]);
      if (!signedTxns?.length) throw new Error('Cancelled');

      const submitRes = await fetch('/api/revenue-pool/claim', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signedTxn: Buffer.from(signedTxns[0]).toString('base64') }, bigintReplacer)
      });

      if (!submitRes.ok) throw new Error('Claim failed');

      toast.success('USDC Claimed!');
      await fetchData();
      setClaimAmounts(prev => ({ ...prev, [pool.id]: '' }));
    } catch (error) {
      toast.error(error.message || 'Claim failed');
    } finally {
      setClaimingRevenue(null);
    }
  };

  // --- RENDER ---

  const totalClaimableTokens = claimableTokens.reduce((sum, t) => sum + (t.claimableAmount || t.amount || 0), 0);
  const totalOwnedTokens = claimableTokens.reduce((sum, t) => sum + (t.existingBalance || t.walletBalance || 0), 0);
  const totalClaimableUSDC = revenuePools.reduce((sum, p) => sum + (p.claimInfo?.user?.claimableAmount || 0), 0);

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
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
                {isRepairing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <AlertCircle className="w-4 h-4 mr-2" />}
                {isRepairing ? 'Repairing...' : 'Repair Tokens'}
              </Button>
              <Button variant="outline" size="sm" onClick={fetchData} disabled={isLoading}>
                <RefreshCcw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          )}
        </div>

        {/* RESTORED CONNECT BUTTON */}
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

        {isConnected && !isLoading && (
          <>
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

            {uninitializedIPs.length > 0 && (
              <Card className="border-yellow-500/50 bg-yellow-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-yellow-500">
                    <AlertCircle className="w-5 h-5" />
                    Pools Need Initialization ({uninitializedIPs.length})
                  </CardTitle>
                  <CardDescription>These IPs have pools deployed but tokens were not created.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {uninitializedIPs.map((ip) => (
                      <div key={ip.id} className="flex items-center justify-between p-3 border rounded-lg bg-background">
                        <div className="flex items-center gap-3">
                           <p className="font-medium">{ip.name}</p>
                           <p className="text-xs text-muted-foreground">ID: {ip.revenuePoolAppId}</p>
                        </div>
                        <Button size="sm" onClick={() => handleReinitializePool(ip)} disabled={reinitializingIP === ip.id} className="bg-yellow-600 hover:bg-yellow-700">
                          {reinitializingIP === ip.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4 mr-2" />}
                          Reinitialize
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="tokens">Revenue Tokens ({claimableTokens.length})</TabsTrigger>
                <TabsTrigger value="pools">Revenue Pools ({revenuePools.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="tokens">
                <Card>
                  <CardContent className="pt-6">
                    {claimableTokens.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">
                        No tokens found. Ensure you are a stakeholder in an active IP.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {claimableTokens.map((token) => (
                          <div key={token.ipId} className="p-4 border rounded-lg">
                            <div className="flex justify-between items-center mb-4">
                              <div>
                                <h3 className="font-bold">{token.ipName}</h3>
                                <p className="text-xs text-muted-foreground">Token ID: {token.revenueTokenId}</p>
                              </div>
                              <Badge variant={token.claimableAmount > 0 ? "default" : "secondary"}>
                                {token.claimableAmount > 0 ? "Available" : "Claimed/Empty"}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-3 gap-4 mb-4 text-center text-sm">
                              <div className="bg-muted p-2 rounded">
                                <p className="font-bold">{token.totalAllocated || token.allocatedTokens || 0}</p>
                                <p className="text-xs">Allocated</p>
                              </div>
                              <div className="bg-muted p-2 rounded">
                                <p className="font-bold">{token.alreadyClaimed || 0}</p>
                                <p className="text-xs">Already Claimed</p>
                              </div>
                              <div className="bg-muted p-2 rounded">
                                <p className="font-bold">{token.walletBalance || token.existingBalance || 0}</p>
                                <p className="text-xs">In Wallet</p>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              {token.needsOptIn ? (
                                <Button onClick={() => handleOptIn(token)} disabled={optingIn === token.revenueTokenId} className="w-full">
                                  {optingIn === token.revenueTokenId ? "Opting In..." : "Opt-In"}
                                </Button>
                              ) : (
                                <Button 
                                  onClick={() => handleClaimTokens(token)} 
                                  disabled={claimingTokens === token.ipId || (token.claimableAmount || 0) <= 0}
                                  className="w-full"
                                  variant={(token.claimableAmount || 0) > 0 ? "default" : "secondary"}
                                >
                                  {claimingTokens === token.ipId ? "Claiming..." : `Claim ${token.claimableAmount || 0} Tokens`}
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="pools">
                <Card>
                  <CardContent className="pt-6">
                    {revenuePools.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">No revenue pools found.</div>
                    ) : (
                      <div className="space-y-4">
                        {revenuePools.map((pool) => (
                          <div key={pool.id} className="p-4 border rounded-lg">
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h3 className="font-bold">{pool.name}</h3>
                                <p className="text-xs text-muted-foreground">Pool Balance: ${pool.claimInfo?.pool?.balanceFormatted || '0.00'}</p>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Input
                                type="number"
                                placeholder={`Max: ${pool.claimInfo?.user?.claimableFormatted || 0}`}
                                value={claimAmounts[pool.id] ? claimAmounts[pool.id] / 1000000 : ''}
                                onChange={(e) => setClaimAmounts({...claimAmounts, [pool.id]: Math.floor(e.target.value * 1000000)})}
                              />
                              <Button 
                                onClick={() => handleClaimRevenue(pool)}
                                disabled={claimingRevenue === pool.id || (pool.claimInfo?.user?.claimableAmount || 0) <= 0}
                              >
                                {claimingRevenue === pool.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Claim USDC"}
                              </Button>
                            </div>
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