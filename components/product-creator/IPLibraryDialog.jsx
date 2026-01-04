'use client';

import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Loader2, Image as ImageIcon, DollarSign, User, Filter, Globe, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function IPLibraryDialog({ open, onOpenChange, onSelectIP, isConnected }) {
  const [activeTab, setActiveTab] = useState('global');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [ips, setIps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  // Fetch logic based on tab
  const fetchIPs = useCallback(async () => {
    setLoading(true);
    try {
      let url = activeTab === 'global' ? '/api/ip/library' : '/api/ip/my-library';
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
      
      const response = await fetch(`${url}?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setIps(data.ipAssets || []);
        if (data.filters?.categories) setCategories(data.filters.categories);
      }
    } catch (error) {
      console.error('Error fetching IPs:', error);
      toast.error('Failed to load IP library');
    } finally {
      setLoading(false);
    }
  }, [activeTab, searchQuery, selectedCategory]);

  useEffect(() => {
    if (open) fetchIPs();
  }, [open, fetchIPs]);

  const handleSelect = (ip) => {
    onSelectIP(ip);
    onOpenChange(false);
    toast.success(`Selected "${ip.name}"`);
  };

  const renderCard = (ip) => (
    <div 
      key={ip._id || ip.id} 
      className="group relative border rounded-lg overflow-hidden cursor-pointer hover:border-primary hover:shadow-md transition-all bg-card"
      onClick={() => handleSelect(ip)}
    >
      <div className="aspect-square relative bg-muted">
        {ip.thumbnailUrl || ip.imageUrl ? (
          <img 
            src={ip.thumbnailUrl || ip.imageUrl} 
            alt={ip.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <ImageIcon className="h-8 w-8" />
          </div>
        )}
        <div className="absolute top-2 left-2 flex gap-1">
            <Badge variant="secondary" className="opacity-90 text-xs">{ip.category}</Badge>
            {activeTab === 'my-ip' && (
                <Badge variant="outline" className="bg-background/80 backdrop-blur text-xs">
                    {ip.isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                </Badge>
            )}
        </div>
      </div>
      <div className="p-3">
        <h4 className="font-medium truncate text-sm" title={ip.name}>{ip.name}</h4>
        <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1 text-green-600 font-medium">
            <DollarSign className="h-3 w-3" />
            {ip.licensingFee?.toFixed(2) || '0.00'}
          </span>
          {ip.ownerName && <span>by {ip.ownerName}</span>}
        </div>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0 gap-0 bg-background/95 backdrop-blur-xl">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>IP Asset Library</DialogTitle>
          <DialogDescription>Browse and select intellectual property for your product.</DialogDescription>
        </DialogHeader>

        <div className="p-4 border-b flex gap-4 items-center bg-muted/30">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search IP assets..." 
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 pt-2">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
              <TabsTrigger value="global">Global Library</TabsTrigger>
              <TabsTrigger value="my-ip" disabled={!isConnected}>My Uploads</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="global" className="flex-1 overflow-hidden p-0 m-0 mt-2">
            <ScrollArea className="h-full">
              <div className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20">
                {loading ? (
                  <div className="col-span-full flex justify-center py-10"><Loader2 className="animate-spin" /></div>
                ) : ips.length === 0 ? (
                  <div className="col-span-full text-center text-muted-foreground py-10">No results found.</div>
                ) : (
                  ips.map(renderCard)
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="my-ip" className="flex-1 overflow-hidden p-0 m-0 mt-2">
            <ScrollArea className="h-full">
              <div className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20">
                 {loading ? (
                  <div className="col-span-full flex justify-center py-10"><Loader2 className="animate-spin" /></div>
                ) : ips.length === 0 ? (
                  <div className="col-span-full text-center text-muted-foreground py-10">
                    <p>No IP uploaded yet.</p>
                    <Button variant="link" onClick={() => window.open('/upload-ip', '_blank')}>Upload New IP</Button>
                  </div>
                ) : (
                  ips.map(renderCard)
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
