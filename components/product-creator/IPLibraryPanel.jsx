'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  Image as ImageIcon, 
  Globe, 
  User, 
  DollarSign,
  Loader2,
  Plus,
  ChevronRight,
  Tag,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * IP Library Panel Component
 * Shows global IP library and user's own IP for selection in Product Creator
 */
export default function IPLibraryPanel({ 
  onSelectIP, 
  selectedIPs = [],
  isConnected = false 
}) {
  const [activeTab, setActiveTab] = useState('global');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Global library state
  const [globalIPs, setGlobalIPs] = useState([]);
  const [globalLoading, setGlobalLoading] = useState(true);
  const [globalCategories, setGlobalCategories] = useState([]);
  const [globalTags, setGlobalTags] = useState([]);
  
  // My IP state
  const [myIPs, setMyIPs] = useState([]);
  const [myIPsLoading, setMyIPsLoading] = useState(false);
  const [myIPCounts, setMyIPCounts] = useState({ listed: 0, unlisted: 0 });

  // Fetch global IP library
  const fetchGlobalLibrary = useCallback(async () => {
    try {
      setGlobalLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
      params.set('excludeOwner', 'true'); // Don't show own IP in global tab
      
      const response = await fetch(`/api/ip/library?${params.toString()}`);
      const data = await response.json();
      
      if (data.success) {
        setGlobalIPs(data.ipAssets || []);
        setGlobalCategories(data.filters?.categories || []);
        setGlobalTags(data.filters?.popularTags || []);
      }
    } catch (error) {
      console.error('Failed to fetch IP library:', error);
    } finally {
      setGlobalLoading(false);
    }
  }, [searchQuery, selectedCategory]);

  // Fetch user's own IP
  const fetchMyLibrary = useCallback(async () => {
    if (!isConnected) return;
    
    try {
      setMyIPsLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      
      const response = await fetch(`/api/ip/my-library?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${document.cookie.split('auth_token=')[1]?.split(';')[0] || ''}`
        }
      });
      const data = await response.json();
      
      if (data.success) {
        setMyIPs(data.ipAssets || []);
        setMyIPCounts(data.counts || { listed: 0, unlisted: 0 });
      }
    } catch (error) {
      console.error('Failed to fetch my IP library:', error);
    } finally {
      setMyIPsLoading(false);
    }
  }, [isConnected, searchQuery]);

  // Load data on mount and when filters change
  useEffect(() => {
    fetchGlobalLibrary();
  }, [fetchGlobalLibrary]);

  useEffect(() => {
    if (activeTab === 'my-ip') {
      fetchMyLibrary();
    }
  }, [activeTab, fetchMyLibrary]);

  // Handle IP selection
  const handleSelectIP = (ip) => {
    if (!isConnected) {
      toast.error('Connect wallet to use IP in your designs');
      return;
    }
    onSelectIP?.(ip);
    toast.success(`Added "${ip.name}" to design`, {
      description: `Licensing fee: $${ip.licensingFee?.toFixed(2) || '0.00'} per use`
    });
  };

  // Check if IP is already selected
  const isIPSelected = (ipId) => {
    return selectedIPs.some(ip => ip.id === ipId);
  };

  // Get selection count for an IP
  const getSelectionCount = (ipId) => {
    return selectedIPs.filter(ip => ip.id === ipId).length;
  };

  // Render IP card
  const renderIPCard = (ip, showOwner = true) => {
    const selectionCount = getSelectionCount(ip.id);
    const isSelected = selectionCount > 0;
    
    return (
      <div
        key={ip.id}
        className={`group relative rounded-lg border-2 transition-all cursor-pointer hover:shadow-md ${
          isSelected 
            ? 'border-primary bg-primary/5' 
            : 'border-border hover:border-primary/50'
        }`}
        onClick={() => handleSelectIP(ip)}
      >
        {/* Selection badge */}
        {selectionCount > 0 && (
          <Badge className="absolute -top-2 -right-2 z-10 bg-primary">
            ×{selectionCount}
          </Badge>
        )}
        
        {/* Image */}
        <div className="aspect-square relative overflow-hidden rounded-t-md bg-muted">
          {ip.imageUrl || ip.thumbnailUrl ? (
            <img
              src={ip.thumbnailUrl || ip.imageUrl}
              alt={ip.name}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <ImageIcon className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
          
          {/* Category badge */}
          <Badge variant="secondary" className="absolute top-1 left-1 text-xs">
            {ip.category}
          </Badge>
        </div>
        
        {/* Info */}
        <div className="p-2 space-y-1">
          <h4 className="font-medium text-sm truncate">{ip.name}</h4>
          
          <div className="flex items-center justify-between text-xs">
            <span className="text-green-600 font-semibold flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {ip.licensingFee?.toFixed(2) || '0.00'}
            </span>
            
            {showOwner && ip.ownerName && (
              <span className="text-muted-foreground truncate max-w-[60%]">
                by {ip.ownerName}
              </span>
            )}
          </div>
          
          {/* Tags */}
          {ip.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {ip.tags.slice(0, 2).map(tag => (
                <Badge key={tag} variant="outline" className="text-xs px-1 py-0">
                  {tag}
                </Badge>
              ))}
              {ip.tags.length > 2 && (
                <Badge variant="outline" className="text-xs px-1 py-0">
                  +{ip.tags.length - 2}
                </Badge>
              )}
            </div>
          )}
        </div>
        
        {/* Add button overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
          <Button size="sm" variant="secondary">
            <Plus className="h-4 w-4 mr-1" />
            Add to Design
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      {/* Header */}
      <div className="p-3 border-b border-border">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <ImageIcon className="h-4 w-4" />
          IP Library
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          Select IP to add to your design
        </p>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-border space-y-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search IP..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>
        
        {activeTab === 'global' && (
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {globalCategories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="w-full grid grid-cols-2 m-2 mb-0">
          <TabsTrigger value="global" className="text-xs gap-1">
            <Globe className="h-3 w-3" />
            Global
          </TabsTrigger>
          <TabsTrigger value="my-ip" className="text-xs gap-1" disabled={!isConnected}>
            <User className="h-3 w-3" />
            My IP
            {myIPCounts.listed + myIPCounts.unlisted > 0 && (
              <Badge variant="secondary" className="ml-1 text-xs px-1">
                {myIPCounts.listed + myIPCounts.unlisted}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Global IP Tab */}
        <TabsContent value="global" className="flex-1 m-0 mt-2">
          <ScrollArea className="h-[calc(100vh-320px)]">
            <div className="p-2 space-y-2">
              {globalLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : globalIPs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No IP found</p>
                  <p className="text-xs">Try adjusting your search</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {globalIPs.map(ip => renderIPCard(ip, true))}
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* My IP Tab */}
        <TabsContent value="my-ip" className="flex-1 m-0 mt-2">
          {!isConnected ? (
            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
              <User className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                Connect wallet to view your IP
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[calc(100vh-320px)]">
              <div className="p-2 space-y-2">
                {myIPsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : myIPs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No IP assets yet</p>
                    <p className="text-xs">Upload IP or save designs</p>
                  </div>
                ) : (
                  <>
                    {/* Listed / Active IP */}
                    {myIPs.filter(ip => 
                      ip.status === 'listed' || 
                      ip.status === 'active' || 
                      ip.status === 'minted'
                    ).length > 0 && (
                      <div>
                        <h4 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                          <Badge variant="outline" className="text-green-600 border-green-600">Listed</Badge>
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          {myIPs.filter(ip => 
                            ip.status === 'listed' || 
                            ip.status === 'active' || 
                            ip.status === 'minted'
                          ).map(ip => renderIPCard(ip, false))}
                        </div>
                      </div>
                    )}
                    
                    {/* Unlisted IP */}
                    {myIPs.filter(ip => ip.status === 'unlisted').length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                          <Badge variant="outline" className="text-yellow-600 border-yellow-600">Unlisted</Badge>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="h-3 w-3" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs">Mint on My IP page to list</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          {myIPs.filter(ip => ip.status === 'unlisted').map(ip => renderIPCard(ip, false))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </ScrollArea>
          )}
        </TabsContent>
      </Tabs>

      {/* Footer info */}
      <div className="p-2 border-t border-border bg-muted/30">
        <p className="text-xs text-muted-foreground text-center">
          Licensing fees charged per use post-sale
        </p>
      </div>
    </div>
  );
}
