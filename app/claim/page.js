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

const bigintReplacer = (_key, value) =>
  typeof value === 'bigint' ? value.toString() : value;

export default function ClaimPage() {
  const { accountAddress, isConnected, connect, signTransactionGroup } = useWallet();
  const { getAuthHeader, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState('tokens');
  const [isLoading, setIsLoading] = useState(false);

  const [claimableTokens, setClaimableTokens] = useState([]);
  const [revenuePools, setRevenuePools] = useState([]);

  const [optingIn, setOptingIn] = useState(null);
  const [claimingTokens, setClaimingTokens] = useState(null);
  const [claimingRevenue, setClaimingRevenue] = useState(null);
  const [claimAmounts, setClaimAmounts] = useState({});

  const [isRepairing, setIsRepairing] = useState(false);
  const [uninitializedIPs, setUninitializedIPs] = useState([]);
  const [reinitializingIP, setReinitializingIP] = useState(null);

  // --- ACTIONS ---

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
        toast.success(`Success! Repaired ${data.repaired} IPs.`);
        await fetchData();
      } else if (data.failed > 0) {
        toast.warning(`Found ${data.failed} issues. Try "Sync/Initialize" on the cards below.`);
      } else {
        toast.info('All synced. No repairs needed.');
      }
    } catch (error) {
      console.error(error);
      toast.error('Repair check failed');
    } finally {
      setIsRepairing(false);
    }
  };

  const handleReinitializePool = async (ip) => {
    if (!isConnected) {
      toast.error('Please connect your wallet');
      return;
    }

    setReinitializingIP(ip.id);
    try {
      const authHeaders = getAuthHeader();
      const response = await fetch('/api/ip/reinitialize-pool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        credentials: 'include',
        body: JSON.stringify({ ipAssetId: ip.id }, bigintReplacer)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      if (data.alreadyInitialized) {
        toast.success(`Synced! Found Token ID: ${data.revenueTokenId}`);
        await fetchData();
        return;
      }

      toast.loading(`Please sign ${data.transactionCount} transactions...`, { id: 'reinit' });
      const txnBytes = data.transactions.map(txn => new Uint8Array(Buffer.from(txn, 'base64')));
      const signedTxns = await signTransactionGroup(txnBytes);

      if (!signedTxns?.length) throw new Error('Signing cancelled');

      toast.loading('Initializing pool...', { id: 'reinit' });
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

      toast.success('Pool Initialized!', { id: 'reinit' });
      await fetchData();

    } catch (error) {
      console.error(error);
      const msg = error.message || 'Failed';
      if (msg.includes('below min') || msg.includes('balance')) {
        toast.error('Insufficient ALGO Balance', { id: 'reinit' });
      } else {
        toast.error(msg, { id: 'reinit' });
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
        setClaimableTokens(data.items || data.claimableTokens || []);
      }
    } catch (error) {
      console.error('Error fetching tokens:', error);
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

      const needsReinit = ipsWithPools.filter(ip => {
        const tokenId = ip.revenueTokenAssetId ?? ip.revenueTokenId;
        return !tokenId || tokenId === 0;
      });
      setUninitializedIPs(needsReinit);

      const poolsWithClaimInfo = await Promise.all(
        ipsWithPools.map(async (ip) => {
          try {
            const res = await fetch(
              `/api/revenue-pool/claim?appId=${Number(ip.revenuePoolAppId)}&userAddress=${accountAddress}`
            );
            if (res.ok) {
              const claimData = await res.json();
              return { ...ip, claimInfo: claimData };
            }
          } catch (err) {}
          return { ...ip, claimInfo: null };
        })
      );

      const visiblePools = poolsWithClaimInfo.filter(pool => pool.claimInfo);
      setRevenuePools(visiblePools);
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
    }
  }, [isConnected, accountAddress, fetchData]);

  // --- CRITICAL FIX: OPT-IN WAIT ---
  const handleOptIn = async (token) => {
    if (!isConnected) return toast.error('Connect wallet');
    setOptingIn(token.revenueTokenId);
    try {
      const res = await fetch('/api/revenue-tokens/claimable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userAddress: accountAddress, revenueTokenId: token.revenueTokenId }, bigintReplacer)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const signed = await signTransactionGroup([new Uint8Array(Buffer.from(data.transaction, 'base64'))]);
      if (!signed?.length) throw new Error('Cancelled');

      const algosdk = (await import('algosdk')).default;
      const client = new algosdk.Algodv2('', 'https://testnet-api.algonode.cloud', '');

      const { txId } = await client.sendRawTransaction(signed[0]).do();

      // FIX: Wait for confirmation!
      toast.loading('Confirming Opt-In (this takes ~30s)...', { id: 'optin' });
      await algosdk.waitForConfirmation(client, txId, 12);

      toast.success('Opted In!', { id: 'optin' });
      await fetchData();
    } catch (e) {
      // Even if timeout happens, it might have succeeded.
      if (e.message?.includes('rounds')) {
         toast.success('Opt-in likely succeeded. Refreshing...', { id: 'optin' });
         await fetchData();
      } else {
         toast.error(e.message, { id: 'optin' });
      }
    } finally {
      setOptingIn(null);
    }
  };

  const handleClaimTokens = async (token) => {
    if (!isConnected) return toast.error('Connect wallet');
    setClaimingTokens(token.ipId);
    try {
      const res = await fetch('/api/revenue-tokens/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userAddress: accountAddress, ipId: token.ipId }, bigintReplacer)
      });
      const data = await res.json();
      if (!res.ok) {
        if(data.needsOptIn) {
          toast.error('Please Opt-In first. Refreshing...');
          await fetchData(); // Force refresh to show Opt-In button
          return;
        }
        throw new Error(data.error);
      }

      const signed = await signTransactionGroup([new Uint8Array(Buffer.from(data.transaction, 'base64'))]);
      if (!signed?.length) throw new Error('Cancelled');

      const submit = await fetch('/api/revenue-tokens/claim', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signedTxn: Buffer.from(signed[0]).toString('base64') })
      });
      if (!submit.ok) throw new Error('Claim failed');

      toast.success(`Claimed ${data.claimInfo?.tokensToTransfer || ''} tokens!`);
      await fetchData();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setClaimingTokens(null);
    }
  };

  const handleClaimRevenue = async (pool) => {
    if (!isConnected) return toast.error('Connect wallet');
    const amount = claimAmounts[pool.id] || pool.claimInfo?.user?.claimableAmount;
    if (!amount) return toast.error('Nothing to claim');

    setClaimingRevenue(pool.id);
    try {
      const res = await fetch('/api/revenue-pool/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claimerAddress: accountAddress,
          appId: Number(pool.revenuePoolAppId),
          amount: parseInt(amount),
          userTokenBalance: Number(pool.claimInfo?.user?.tokenBalance || 0)
        }, bigintReplacer)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const signed = await signTransactionGroup([new Uint8Array(Buffer.from(data.transaction, 'base64'))]);
      if (!signed?.length) throw new Error('Cancelled');

      const subRes = await fetch('/api/revenue-pool/claim', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signedTxn: Buffer.from(signed[0]).toString('base64') })
      });
      if (!subRes.ok) throw new Error('Claim failed');

      toast.success('USDC Claimed!');
      await fetchData();
      setClaimAmounts({ ...claimAmounts, [pool.id]: '' });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setClaimingRevenue(null);
    }
  };

  // Render Stats
  const totalClaimableTokens = claimableTokens.reduce((sum, t) => sum + (t.claimableAmount || 0), 0);
  const totalOwnedTokens = claimableTokens.reduce((sum, t) => sum + (t.existingBalance || 0), 0);
  const totalClaimableUSDC = revenuePools.reduce((sum, p) => sum + (p.claimInfo?.user?.claimableAmount || 0), 0);

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <Coins className="w-7 h-7 text-primary" />
              Revenue & Tokens
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your IP equity and claim revenue
            </p>
          </div>
          {isConnected && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleRepairTokens} disabled={isRepairing || isLoading}>
                {isRepairing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCcw className="w-4 h-4 mr-2" />}
                Repair Tokens
              </Button>
              <Button variant="outline" size="sm" onClick={fetchData} disabled={isLoading}>
                Refresh
              </Button>
            </div>
          )}
        </div>

        {/* Auth State */}
        {!isConnected ? (
          <Card className="py-12 text-center">
            <CardContent>
              <Wallet className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-bold mb-4">Connect Wallet to View Revenue</h2>
              <Button size="lg" onClick={connect}>Connect Pera Wallet</Button>
            </CardContent>
          </Card>
        ) : isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin" /></div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="p-3 bg-blue-100 rounded-full"><Coins className="w-6 h-6 text-blue-600" /></div>
                  <div><p className="text-2xl font-bold">{totalOwnedTokens}</p><p className="text-sm text-muted-foreground">Tokens Owned</p></div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="p-3 bg-yellow-100 rounded-full"><Gift className="w-6 h-6 text-yellow-600" /></div>
                  <div><p className="text-2xl font-bold">{totalClaimableTokens}</p><p className="text-sm text-muted-foreground">Tokens Claimable</p></div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="p-3 bg-green-100 rounded-full"><DollarSign className="w-6 h-6 text-green-600" /></div>
                  <div><p className="text-2xl font-bold">${(totalClaimableUSDC / 1000000).toFixed(2)}</p><p className="text-sm text-muted-foreground">USDC Claimable</p></div>
                </CardContent>
              </Card>
            </div>

            {/* Uninitialized Pools */}
            {uninitializedIPs.length > 0 && (
              <Card className="border-yellow-500/50 bg-yellow-50/50 dark:bg-yellow-900/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-yellow-600">
                    <AlertCircle className="w-5 h-5" /> Pending Pools ({uninitializedIPs.length})
                  </CardTitle>
                  <CardDescription>These pools are deployed but need initialization or syncing.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {uninitializedIPs.map(ip => (
                    <div key={ip.id} className="flex justify-between items-center bg-background p-3 rounded border">
                      <div className="flex items-center gap-3">
                        {ip.imageUrl && <img src={ip.imageUrl} alt={ip.name} className="w-10 h-10 rounded object-cover" />}
                        <div>
                          <p className="font-medium">{ip.name}</p>
                          <p className="text-xs text-muted-foreground">ID: {ip.revenuePoolAppId}</p>
                        </div>
                      </div>
                      <Button size="sm" onClick={() => handleReinitializePool(ip)} disabled={reinitializingIP === ip.id}>
                        {reinitializingIP === ip.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sync / Initialize'}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Main Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="tokens">Revenue Tokens</TabsTrigger>
                <TabsTrigger value="pools">Revenue Pools</TabsTrigger>
              </TabsList>

              <TabsContent value="tokens" className="space-y-4">
                {claimableTokens.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No claimable revenue tokens found.</p>
                ) : (
                  claimableTokens.map(t => (
                    <Card key={t.ipId}>
                      <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-4 w-full md:w-auto">
                          {t.imageUrl && <img src={t.imageUrl} alt={t.ipName} className="w-16 h-16 rounded-lg object-cover" />}
                          <div>
                            <h3 className="font-bold">{t.ipName}</h3>
                            <p className="text-sm text-muted-foreground">Token ID: {t.revenueTokenId}</p>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="secondary">Share: {t.stakeholderPercentage || 0}%</Badge>
                              <Badge variant="outline">Allocated: {t.allocatedTokens}</Badge>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
                          <div className="text-right mr-4">
                            <p className="text-xs text-muted-foreground">Available</p>
                            <p className="text-xl font-bold text-green-600">{t.claimableAmount}</p>
                          </div>
                          {t.needsOptIn ? (
                            <Button onClick={() => handleOptIn(t)} disabled={optingIn === t.revenueTokenId}>
                              {optingIn === t.revenueTokenId ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Opt-In'}
                            </Button>
                          ) : (
                            <Button 
                              onClick={() => handleClaimTokens(t)} 
                              disabled={claimingTokens === t.ipId || t.claimableAmount <= 0}
                              variant={t.claimableAmount > 0 ? "default" : "secondary"}
                            >
                              {claimingTokens === t.ipId ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Claim'}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="pools" className="space-y-4">
                {revenuePools.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No active revenue pools found.</p>
                ) : (
                  revenuePools.map(pool => (
                    <Card key={pool.id}>
                      <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-4 w-full md:w-auto">
                          {pool.imageUrl && (
                            <img src={pool.imageUrl} alt={pool.name} className="w-16 h-16 rounded-lg object-cover" />
                          )}
                          <div>
                            <h3 className="font-bold">{pool.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              Pool Balance: <span className="font-mono text-foreground">${pool.claimInfo?.pool?.balanceFormatted || '0.00'}</span>
                            </p>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="outline">Your Tokens: {pool.claimInfo?.user?.tokenBalance || 0}</Badge>
                              <Badge variant="secondary">Earned: ${pool.claimInfo?.user?.claimableFormatted || '0.00'}</Badge>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full md:w-auto">
                          <Input 
                            type="number" 
                            placeholder="Amount" 
                            className="w-32"
                            value={claimAmounts[pool.id] ? claimAmounts[pool.id] / 1000000 : ''}
                            onChange={e => setClaimAmounts({...claimAmounts, [pool.id]: Math.floor(parseFloat(e.target.value || 0) * 1000000)})}
                          />
                          <Button 
                            onClick={() => handleClaimRevenue(pool)} 
                            disabled={claimingRevenue === pool.id || (pool.claimInfo?.user?.claimableAmount || 0) <= 0}
                          >
                            {claimingRevenue === pool.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Claim USDC'}
                          </Button>
                          <a href={`https://testnet.explorer.perawallet.app/application/${pool.revenuePoolAppId}`} target="_blank" rel="noreferrer">
                            <Button variant="ghost" size="icon"><ExternalLink className="w-4 h-4" /></Button>
                          </a>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}