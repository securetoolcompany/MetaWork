'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { GraduationCap, Upload, Palette, Edit2, Package, FolderOpen, Layout, DollarSign, Wallet, Shield, Loader2, CheckCircle } from 'lucide-react';
import Header from '@/components/layout/Header';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import algosdk from 'algosdk';

export default function Settings() {
  const router = useRouter();
  const [tutorialStatus, setTutorialStatus] = useState({ 
    'upload-ip': false, 
    'create-product': false,
    'edit-ip': false,
    'edit-product': false,
    'aisle-theme': false,
    'aisle-collections': false,
    'aisle-layout': false,
    'aisle-revenue': false
  });
  
  // Platform Settings State
  const [platformWallet, setPlatformWallet] = useState('');
  const [platformPercentage, setPlatformPercentage] = useState(20);
  const [isLoadingPlatform, setIsLoadingPlatform] = useState(true);
  const [isSavingPlatform, setIsSavingPlatform] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const completed = JSON.parse(localStorage.getItem('onboarding_completed') || '{}');
      setTutorialStatus(completed);
    }
    fetchPlatformSettings();
  }, []);
  
  const fetchPlatformSettings = async () => {
    try {
      const response = await fetch('/api/admin/platform-settings');
      if (response.ok) {
        const data = await response.json();
        setPlatformWallet(data.platformWallet || '');
        setPlatformPercentage(data.platformPercentage || 20);
      }
    } catch (error) {
      console.error('Error fetching platform settings:', error);
    } finally {
      setIsLoadingPlatform(false);
    }
  };
  
  const savePlatformSettings = async () => {
    // Validate wallet address
    if (platformWallet && !algosdk.isValidAddress(platformWallet)) {
      toast.error('Invalid Algorand wallet address');
      return;
    }
    
    setIsSavingPlatform(true);
    try {
      const response = await fetch('/api/admin/platform-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platformWallet,
          platformPercentage
        })
      });
      
      if (response.ok) {
        toast.success('Platform settings saved!');
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to save settings');
      }
    } catch (error) {
      toast.error('Failed to save platform settings');
    } finally {
      setIsSavingPlatform(false);
    }
  };

  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  const startTutorial = (path) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('active_tutorial', path);
    }
    
    const tutorialNames = {
      'upload-ip': 'uploading IP',
      'create-product': 'creating products',
      'edit-ip': 'editing IP assets',
      'edit-product': 'editing products',
      'aisle-theme': 'Aisle theme & branding',
      'aisle-collections': 'collections management',
      'aisle-layout': 'layout customization',
      'aisle-revenue': 'revenue settings'
    };
    
    toast.success('Starting tutorial!', {
      description: `Let's walk you through ${tutorialNames[path]}`
    });
    
    const routes = {
      'upload-ip': '/upload-ip?tutorial=true',
      'create-product': '/product-designer?tutorial=true',
      'edit-ip': '/my-ip?tutorial=true',
      'edit-product': '/my-products?tutorial=true',
      'aisle-theme': '/aisle-settings?tab=theme&tutorial=true',
      'aisle-collections': '/aisle-settings?tab=collections&tutorial=true',
      'aisle-layout': '/aisle-settings?tab=layout&tutorial=true',
      'aisle-revenue': '/aisle-settings?tab=revenue&tutorial=true'
    };
    
    router.push(routes[path]);
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Settings" />
      
      <div className="flex-1 p-4 md:p-8 space-y-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Tutorials Section */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-foreground flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Tutorials
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">Learn how to use MetaWork with our interactive tutorials.</p>
              
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Upload IP Tutorial */}
                <div className="p-4 rounded-lg border border-border bg-background space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-blue-500 p-2">
                      <Upload className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Upload IP Tutorial</h4>
                      {tutorialStatus['upload-ip'] && (
                        <span className="text-xs text-green-500">✓ Completed</span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Learn how to upload and manage your intellectual property assets.
                  </p>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => startTutorial('upload-ip')}
                  >
                    {tutorialStatus['upload-ip'] ? 'Restart Tutorial' : 'Start Tutorial'}
                  </Button>
                </div>

                {/* Create Product Tutorial */}
                <div className="p-4 rounded-lg border border-border bg-background space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-purple-500 p-2">
                      <Palette className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Product Creation Tutorial</h4>
                      {tutorialStatus['create-product'] && (
                        <span className="text-xs text-green-500">✓ Completed</span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Learn how to design and create custom products.
                  </p>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => startTutorial('create-product')}
                  >
                    {tutorialStatus['create-product'] ? 'Restart Tutorial' : 'Start Tutorial'}
                  </Button>
                </div>

                {/* Edit IP Tutorial */}
                <div className="p-4 rounded-lg border border-border bg-background space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-green-500 p-2">
                      <Edit2 className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Edit IP Tutorial</h4>
                      {tutorialStatus['edit-ip'] && (
                        <span className="text-xs text-green-500">✓ Completed</span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Learn how to edit IP details, adjust licensing fees, and manage visibility.
                  </p>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => startTutorial('edit-ip')}
                  >
                    {tutorialStatus['edit-ip'] ? 'Restart Tutorial' : 'Start Tutorial'}
                  </Button>
                </div>

                {/* Edit Product Tutorial */}
                <div className="p-4 rounded-lg border border-border bg-background space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-orange-500 p-2">
                      <Package className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Edit Product Tutorial</h4>
                      {tutorialStatus['edit-product'] && (
                        <span className="text-xs text-green-500">✓ Completed</span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Learn how to edit product details, set pricing, and manage Aisle visibility.
                  </p>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => startTutorial('edit-product')}
                  >
                    {tutorialStatus['edit-product'] ? 'Restart Tutorial' : 'Start Tutorial'}
                  </Button>
                </div>
              </div>

              <Separator className="my-6" />
              
              {/* Aisle Settings Tutorials Section */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">Aisle Settings Tutorials</h3>
                  <p className="text-sm text-muted-foreground">Master your Aisle customization and monetization</p>
                </div>
                
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Theme & Branding Tutorial */}
                  <div className="p-4 rounded-lg border border-border bg-background space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-cyan-500 p-2">
                        <Palette className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Theme & Branding</h4>
                        {tutorialStatus['aisle-theme'] && (
                          <span className="text-xs text-green-500">✓ Completed</span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Learn to customize your Aisle's look with themes, colors, and branding.
                    </p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={() => startTutorial('aisle-theme')}
                    >
                      {tutorialStatus['aisle-theme'] ? 'Restart Tutorial' : 'Start Tutorial'}
                    </Button>
                  </div>

                  {/* Collections Tutorial */}
                  <div className="p-4 rounded-lg border border-border bg-background space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-indigo-500 p-2">
                        <FolderOpen className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Collections Management</h4>
                        {tutorialStatus['aisle-collections'] && (
                          <span className="text-xs text-green-500">✓ Completed</span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Organize products into collections for better customer browsing.
                    </p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={() => startTutorial('aisle-collections')}
                    >
                      {tutorialStatus['aisle-collections'] ? 'Restart Tutorial' : 'Start Tutorial'}
                    </Button>
                  </div>

                  {/* Layout & Display Tutorial */}
                  <div className="p-4 rounded-lg border border-border bg-background space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-pink-500 p-2">
                        <Layout className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Layout & Display</h4>
                        {tutorialStatus['aisle-layout'] && (
                          <span className="text-xs text-green-500">✓ Completed</span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Control card styles, header layouts, and visibility options.
                    </p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={() => startTutorial('aisle-layout')}
                    >
                      {tutorialStatus['aisle-layout'] ? 'Restart Tutorial' : 'Start Tutorial'}
                    </Button>
                  </div>

                  {/* Revenue Settings Tutorial */}
                  <div className="p-4 rounded-lg border border-border bg-background space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-emerald-500 p-2">
                        <DollarSign className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Revenue Settings</h4>
                        {tutorialStatus['aisle-revenue'] && (
                          <span className="text-xs text-green-500">✓ Completed</span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Set up ads and tip jar to maximize your earnings beyond sales.
                    </p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={() => startTutorial('aisle-revenue')}
                    >
                      {tutorialStatus['aisle-revenue'] ? 'Restart Tutorial' : 'Start Tutorial'}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Settings */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-foreground">Profile Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="Enter username"
                  defaultValue="creator123"
                  className="bg-background border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter email"
                  defaultValue="creator@metawork.com"
                  className="bg-background border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Input
                  id="bio"
                  placeholder="Tell us about yourself"
                  defaultValue="Digital creator and designer"
                  className="bg-background border-border"
                />
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-foreground">Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive email updates about your products</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator className="bg-border" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Sales Alerts</p>
                  <p className="text-sm text-muted-foreground">Get notified when someone buys your product</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator className="bg-border" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">IP Review Updates</p>
                  <p className="text-sm text-muted-foreground">Updates on your IP approval status</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* Blockchain Settings */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-foreground">Blockchain Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Connected Wallet</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value="0x742d...3f8a (Algorand)"
                    disabled
                    className="bg-background border-border"
                  />
                  <Button variant="outline">Change</Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Network</Label>
                <Input
                  value="Algorand Mainnet"
                  disabled
                  className="bg-background border-border"
                />
              </div>
            </CardContent>
          </Card>

          {/* Platform Admin Settings */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-foreground flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Platform Admin Settings
              </CardTitle>
              <CardDescription>
                Configure the MetaWork platform wallet and revenue share settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingPlatform ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="platformWallet">Platform Wallet Address</Label>
                    <p className="text-xs text-muted-foreground mb-2">
                      This wallet receives the platform&apos;s share of revenue tokens from all IP mints
                    </p>
                    <Input
                      id="platformWallet"
                      placeholder="Enter Algorand wallet address"
                      value={platformWallet}
                      onChange={(e) => setPlatformWallet(e.target.value)}
                      className="bg-background border-border font-mono text-sm"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="platformPercentage">Platform Revenue Share (%)</Label>
                    <p className="text-xs text-muted-foreground mb-2">
                      Percentage of revenue tokens allocated to the platform (default: 20%)
                    </p>
                    <div className="flex items-center gap-2">
                      <Input
                        id="platformPercentage"
                        type="number"
                        min="0"
                        max="100"
                        value={platformPercentage}
                        onChange={(e) => setPlatformPercentage(parseInt(e.target.value) || 0)}
                        className="bg-background border-border w-24"
                      />
                      <span className="text-muted-foreground">%</span>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <Button 
                      onClick={savePlatformSettings} 
                      disabled={isSavingPlatform}
                      className="bg-primary"
                    >
                      {isSavingPlatform ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Save Platform Settings
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={handleSave} className="bg-primary">
              Save Settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
