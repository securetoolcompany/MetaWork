'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { useWallet } from '@/lib/WalletContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, CheckCircle, Clock, Globe, Lock, BarChart3, ArrowLeft, Loader2, Trash2, Image as ImageIcon } from 'lucide-react';
import Header from '@/components/layout/Header';

// --- BigInt Handling Pattern (Matches lib/utils.js) ---
const bigintReplacer = (key, value) =>
  typeof value === 'bigint' ? value.toString() : value;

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

export default function MyIPPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, getAuthHeader } = useAuth();
  const { accountAddress, isConnected, signTransactionGroup } = useWallet();

  const [ipAssets, setIpAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedIP, setSelectedIP] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [mintStep, setMintStep] = useState(1);
  const [walletBalance, setWalletBalance] = useState(null);

  const [formData, setFormData] = useState({
    name: '', description: '', category: '', 
    licensable: true, licenseFeeUsd: 2.50, isPublic: true, image: null
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [stakeholders, setStakeholders] = useState([
    { address: '', allocationType: 2, allocationValue: 80 }
  ]);
  const [editData, setEditData] = useState(null);

  // Fetch Assets
  const fetchIPAssets = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const response = await fetch('/api/ip', { headers: getAuthHeader() });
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

  useEffect(() => { fetchIPAssets(); }, [fetchIPAssets]);

  // Balance Check
  useEffect(() => {
    if (isConnected && accountAddress && showCreateDialog) {
      fetch(`/api/wallet/check-balance?address=${accountAddress}&operation=mint`)
        .then(res => res.json())
        .then(setWalletBalance)
        .catch(console.error);
    }
  }, [isConnected, accountAddress, showCreateDialog]);

  // Handle Selection for Edit
  useEffect(() => {
    if (selectedIP) {
      setEditData({
        name: selectedIP.name || '',
        description: selectedIP.description || '',
        category: selectedIP.category || '',
        licensable: selectedIP.licensable !== false,
        licenseFeeUsd: selectedIP.licenseFeeUsd || 2.50,
        isPublic: selectedIP.isPublic !== false
      });
    }
  }, [selectedIP]);

  // --- MINTING LOGIC ---
  const handleCreateIP = async (e) => {
    e.preventDefault();
    if (!isConnected) return toast.error('Please connect your wallet');

    if (mintStep === 1) {
      if (!formData.image || !formData.name || !formData.category) return toast.error('Missing required fields');
      if (stakeholders[0] && !stakeholders[0].address) {
        setStakeholders([{ address: accountAddress, allocationType: 2, allocationValue: 80 }, ...stakeholders.slice(1)]);
      }
      return setMintStep(2);
    }

    const validStakeholders = stakeholders.filter(s => s.address && s.allocationValue > 0).map(s => ({
      address: s.address, percentage: s.allocationValue, name: 'Stakeholder'
    }));

    setIsCreating(true);
    const authHeaders = getAuthHeader();

    try {
      // 1. Upload & Prepare NFT
      toast.loading('Step 1/2: Preparing NFT...', { id: 'mint' });
      const form = new FormData();
      Object.entries(formData).forEach(([k, v]) => form.append(k, v));
      form.append('stakeholders', JSON.stringify(validStakeholders));
      form.append('walletAddress', accountAddress);

      const res1 = await fetch('/api/ip/mint-v2', { method: 'POST', body: form, headers: authHeaders });
      if (!res1.ok) throw new Error((await res1.json()).error);
      const data1 = await res1.json();

      // 2. Sign NFT Mint
      toast.loading('Sign NFT Transaction...', { id: 'mint' });
      const signedNft = await signTransactionGroup([new Uint8Array(Buffer.from(data1.transaction, 'base64'))]);
      if (!signedNft?.length) throw new Error('NFT signing cancelled');

      // 3. Confirm NFT & Get Pool Txns
      toast.loading('Creating Revenue Pool...', { id: 'mint' });
      const res2 = await fetch('/api/ip/mint-v2', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        // CRITICAL FIX: Use bigintReplacer here
        body: JSON.stringify({ 
          step: 'confirm_nft', 
          ipAssetId: data1.ipAssetId, 
          signedTxn: Buffer.from(signedNft[0]).toString('base64') 
        }, bigintReplacer)
      });
      if (!res2.ok) throw new Error((await res2.json()).error);
      const data2 = await res2.json();

      // 4. Sign Pool Txns
      toast.loading(`Sign ${data2.transactions.length} Pool Transactions...`, { id: 'mint' });
      const poolTxns = data2.transactions.map(t => new Uint8Array(Buffer.from(t, 'base64')));
      const signedPool = await signTransactionGroup(poolTxns);
      if (!signedPool?.length) throw new Error('Pool signing cancelled');

      // 5. Finalize
      toast.loading('Finalizing...', { id: 'mint' });
      const res3 = await fetch('/api/ip/mint-v2', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        // CRITICAL FIX: Use bigintReplacer here
        body: JSON.stringify({ 
          step: 'confirm_pool', 
          ipAssetId: data1.ipAssetId, 
          signedTxns: signedPool.map(t => Buffer.from(t).toString('base64')) 
        }, bigintReplacer)
      });
      if (!res3.ok) throw new Error((await res3.json()).error);

      toast.success('Minted Successfully! 🎉', { id: 'mint' });
      resetCreateForm();
      setShowCreateDialog(false);
      fetchIPAssets();

    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Mint failed', { id: 'mint' });
    } finally {
      setIsCreating(false);
    }
  };

  // Helper Functions
  const resetCreateForm = () => {
    setFormData({ name: '', description: '', category: '', licensable: true, licenseFeeUsd: 2.50, isPublic: true, image: null });
    setImagePreview(null);
    setMintStep(1);
    setStakeholders([{ address: accountAddress || '', allocationType: 2, allocationValue: 80 }]);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const updateStakeholder = (i, f, v) => {
    const newStk = [...stakeholders];
    newStk[i] = { ...newStk[i], [f]: v };
    setStakeholders(newStk);
  };

  const canEditIP = (ip) => ip.ownerWallet === accountAddress && isConnected;

  const handleSaveEdit = async () => {
    if (!selectedIP || !editData || !canEditIP(selectedIP)) return;
    setIsSaving(true);
    try {
      const response = await fetch(`/api/ip/${selectedIP.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData)
      });
      if (!response.ok) throw new Error((await response.json()).error);
      const result = await response.json();
      toast.success('Updated');
      setSelectedIP(result.ipAsset);
      setIpAssets(prev => prev.map(ip => ip.id === result.ipAsset.id ? result.ipAsset : ip));
    } catch (error) { toast.error(error.message); } finally { setIsSaving(false); }
  };

  const handleDeleteIP = async () => {
    if (!selectedIP || !canEditIP(selectedIP)) return;
    try {
      const response = await fetch(`/api/ip/${selectedIP.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error((await response.json()).error);
      toast.success('Deleted');
      setIpAssets(prev => prev.filter(ip => ip.id !== selectedIP.id));
      setSelectedIP(null);
      setShowDeleteDialog(false);
    } catch (error) { toast.error(error.message); }
  };

  const getStatusBadge = (ip) => {
    if (ip.status === 'active') return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1"/> Active</Badge>;
    return <Badge variant="outline"><Clock className="w-3 h-3 mr-1"/> {ip.status}</Badge>;
  };

  if (!isAuthenticated) return <div className="flex h-screen items-center justify-center"><Button onClick={() => router.push('/login')}>Sign In</Button></div>;

  return (
    <div className="flex flex-col h-full">
      <Header title="My IP" />
      <div className="flex-1 p-8 space-y-6 overflow-auto">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Intellectual Property</h1>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2"/> Mint IP</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{mintStep === 1 ? 'Details' : 'Stakeholders'}</DialogTitle></DialogHeader>

              {walletBalance && !walletBalance.isEnough && (
                <div className="p-3 bg-yellow-100 text-yellow-800 rounded text-sm mb-4">
                  ⚠️ Low Balance: You have {walletBalance.availableFormatted} ALGO. Need ~0.5.
                </div>
              )}

              <form onSubmit={handleCreateIP} className="space-y-6">
                {mintStep === 1 ? (
                  <div className="space-y-4">
                    <div className="border-2 border-dashed rounded-lg p-6 text-center">
                      {imagePreview ? <img src={imagePreview} className="max-h-48 mx-auto" /> : <Input type="file" accept="image/*" onChange={handleImageChange} />}
                    </div>
                    <Input placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    <Textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                    <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                      <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                      <SelectContent>{IP_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-muted rounded-lg flex justify-between items-center">
                      <span>MetaWork Platform</span><Badge>20%</Badge>
                    </div>
                    {stakeholders.map((s, i) => (
                      <div key={i} className="flex gap-2 items-end border p-3 rounded">
                        <div className="flex-1 space-y-1">
                          <Label>Address</Label>
                          <Input value={s.address} onChange={e => updateStakeholder(i, 'address', e.target.value)} placeholder="Addr" />
                        </div>
                        <div className="w-24 space-y-1">
                          <Label>%</Label>
                          <Input type="number" value={s.allocationValue} onChange={e => updateStakeholder(i, 'allocationValue', Number(e.target.value))} />
                        </div>
                        {i > 0 && <Button type="button" variant="destructive" size="icon" onClick={() => setStakeholders(stakeholders.filter((_, idx) => idx !== i))}><Trash2 className="w-4 h-4" /></Button>}
                      </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => setStakeholders([...stakeholders, { address: '', allocationValue: 0 }])} className="w-full"><Plus className="w-4 h-4 mr-2"/> Add</Button>
                  </div>
                )}
                <DialogFooter>
                  {mintStep === 2 && <Button type="button" variant="outline" onClick={() => setMintStep(1)}>Back</Button>}
                  <Button type="submit" disabled={isCreating}>{isCreating ? <Loader2 className="w-4 h-4 animate-spin"/> : (mintStep === 1 ? 'Next' : 'Mint')}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {ipAssets.map(ip => (
            <Card key={ip.id} onClick={() => setSelectedIP(ip)} className="cursor-pointer hover:border-primary">
              <div className="aspect-square relative bg-muted">
                <img src={ip.imageUrl} className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2">{getStatusBadge(ip)}</div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold truncate">{ip.name}</h3>
                <p className="text-sm text-muted-foreground capitalize">{ip.category}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Edit IP Dialog */}
      {selectedIP && editData && (
        <Dialog open={!!selectedIP} onOpenChange={(open) => !open && setSelectedIP(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Edit IP</DialogTitle></DialogHeader>
            <div className="grid md:grid-cols-2 gap-6">
               <div className="aspect-square bg-muted rounded"><img src={selectedIP.imageUrl} className="w-full h-full object-cover"/></div>
               <div className="space-y-4">
                  <Input value={editData.name} onChange={e => setEditData({...editData, name: e.target.value})} disabled={!canEditIP(selectedIP)} />
                  <Textarea value={editData.description} onChange={e => setEditData({...editData, description: e.target.value})} disabled={!canEditIP(selectedIP)} />
                  <div className="flex justify-between">
                     <Button variant="destructive" onClick={() => setShowDeleteDialog(true)} disabled={!canEditIP(selectedIP)}>Delete</Button>
                     <Button onClick={handleSaveEdit} disabled={isSaving || !canEditIP(selectedIP)}>Save</Button>
                  </div>
               </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
           <AlertDialogHeader><AlertDialogTitle>Delete?</AlertDialogTitle></AlertDialogHeader>
           <AlertDialogFooter>
             <AlertDialogCancel>Cancel</AlertDialogCancel>
             <AlertDialogAction onClick={handleDeleteIP}>Delete</AlertDialogAction>
           </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}