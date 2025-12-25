'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, GripVertical, MoreVertical, Trash2, Copy, ChevronDown, ChevronUp, X } from 'lucide-react';
import { userProducts } from '@/lib/mock-data';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragOverlay
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'sonner';

function SortableCollectionCard({ collection, index, isExpanded, toggleExpanded, updateCollectionField, handleDuplicateCollection, handleDeleteCollection, setAddProductsDialog }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: collection.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const products = userProducts.filter(p => collection.productIds.includes(p.id));

  return (
    <div ref={setNodeRef} style={style}>
      <Card data-tutorial={index === 0 ? "collection-card" : undefined}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 flex-1">
              <div {...attributes} {...listeners} className="cursor-move touch-none">
                <GripVertical className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
              </div>
              <div className="flex-1">
                <Input
                  value={collection.name}
                  onChange={(e) => updateCollectionField(collection.id, 'name', e.target.value)}
                  className="font-semibold text-lg h-auto p-0 border-0 focus-visible:ring-0"
                />
              </div>
              <Badge variant="secondary">{products.length} products</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleExpanded(collection.id)}
              >
                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" data-tutorial={index === 0 ? "collection-actions" : undefined}>
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleDuplicateCollection(collection)}>
                    <Copy className="mr-2 h-4 w-4" />
                    Duplicate Collection
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="text-destructive"
                    onClick={() => handleDeleteCollection(collection.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Collection
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        {isExpanded && (
          <CardContent className="space-y-4">
            {/* Collection Settings */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Products Per Row</Label>
                <div className="flex gap-2">
                  {[2, 3, 4].map(num => (
                    <Button
                      key={num}
                      variant={collection.columns === num ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => updateCollectionField(collection.id, 'columns', num)}
                      className="flex-1"
                    >
                      {num}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={collection.description || ''}
                  onChange={(e) => updateCollectionField(collection.id, 'description', e.target.value)}
                  placeholder="Collection description"
                />
              </div>
            </div>

            {/* Products in Collection */}
            <div className="space-y-2">
              <Label>Products ({products.length})</Label>
              {products.length > 0 ? (
                <div className="grid grid-cols-4 gap-2">
                  {products.map(product => (
                    <div key={product.id} className="relative group">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full aspect-square object-cover rounded-lg border border-border"
                      />
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => {
                          const updatedProductIds = collection.productIds.filter(id => id !== product.id);
                          updateCollectionField(collection.id, 'productIds', updatedProductIds);
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                      <div className="text-xs mt-1 truncate">{product.name}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground py-4 text-center border border-dashed rounded-lg">
                  No products in this collection
                </div>
              )}
            </div>

            {/* Add Products Button */}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setAddProductsDialog(collection.id)}
              data-tutorial="add-products"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Products
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

export default function CollectionsTab({ settings, updateSettings, tutorialActive = false, tutorialStep = 0, onTutorialAdvance = null }) {
  const [expandedCollections, setExpandedCollections] = useState(new Set([]));
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newCollection, setNewCollection] = useState({ name: '', description: '', columns: 3 });
  const [addProductsDialog, setAddProductsDialog] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [activeId, setActiveId] = useState(null);

  const collections = settings?.collections || [];
  
  // Setup drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Auto-advance tutorial when dialog opens on step 2
  useEffect(() => {
    if (tutorialActive && tutorialStep === 2 && createDialogOpen && onTutorialAdvance) {
      setTimeout(() => {
        onTutorialAdvance();
      }, 300);
    }
  }, [createDialogOpen, tutorialActive, tutorialStep, onTutorialAdvance]);
  
  const handleDialogOpenChange = (open) => {
    if (tutorialActive && tutorialStep >= 2 && tutorialStep <= 5) {
      return;
    }
    setCreateDialogOpen(open);
  };

  const toggleExpanded = (collectionId) => {
    setExpandedCollections(prev => {
      const next = new Set(prev);
      if (next.has(collectionId)) {
        next.delete(collectionId);
      } else {
        next.add(collectionId);
      }
      return next;
    });
  };

  const handleCreateCollection = () => {
    const newCol = {
      id: Date.now(),
      name: newCollection.name,
      description: newCollection.description,
      productIds: [],
      columns: newCollection.columns,
      showHeader: true
    };
    updateSettings('collections', [...collections, newCol]);
    setNewCollection({ name: '', description: '', columns: 3 });
    setCreateDialogOpen(false);
    toast.success('Collection created!');
  };

  const handleDeleteCollection = (collectionId) => {
    updateSettings('collections', collections.filter(c => c.id !== collectionId));
    toast.success('Collection deleted');
  };

  const handleDuplicateCollection = (collection) => {
    const duplicate = {
      ...collection,
      id: Date.now(),
      name: `${collection.name} (Copy)`
    };
    updateSettings('collections', [...collections, duplicate]);
    toast.success('Collection duplicated');
  };

  const handleAddProducts = () => {
    if (addProductsDialog && selectedProducts.length > 0) {
      const updatedCollections = collections.map(c => 
        c.id === addProductsDialog
          ? { ...c, productIds: [...new Set([...c.productIds, ...selectedProducts])] }
          : c
      );
      updateSettings('collections', updatedCollections);
      setAddProductsDialog(null);
      setSelectedProducts([]);
      toast.success(`${selectedProducts.length} product(s) added`);
    }
  };

  const updateCollectionField = (collectionId, field, value) => {
    const updatedCollections = collections.map(c => 
      c.id === collectionId ? { ...c, [field]: value } : c
    );
    updateSettings('collections', updatedCollections);
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = collections.findIndex(c => c.id === active.id);
      const newIndex = collections.findIndex(c => c.id === over.id);

      const reorderedCollections = arrayMove(collections, oldIndex, newIndex);
      updateSettings('collections', reorderedCollections);
      toast.success('Collections reordered');
    }

    setActiveId(null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  const activeCollection = collections.find(c => c.id === activeId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Organize Your Products</h3>
          <p className="text-sm text-muted-foreground">Create collections to group related products • Drag to reorder</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={handleDialogOpenChange}>
          <DialogTrigger asChild>
            <Button data-tutorial="create-collection">
              <Plus className="mr-2 h-4 w-4" />
              Create Collection
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Collection</DialogTitle>
              <DialogDescription>Group your products into organized collections</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2" data-tutorial="collection-name">
                <Label>Collection Name *</Label>
                <Input
                  value={newCollection.name}
                  onChange={(e) => setNewCollection({ ...newCollection, name: e.target.value })}
                  placeholder="e.g., Summer Drop, Best Sellers"
                />
              </div>
              <div className="space-y-2" data-tutorial="collection-description">
                <Label>Description (Optional)</Label>
                <Textarea
                  value={newCollection.description}
                  onChange={(e) => setNewCollection({ ...newCollection, description: e.target.value })}
                  placeholder="Brief description of this collection"
                  maxLength={100}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground text-right">{newCollection.description.length}/100</p>
              </div>
              <div className="space-y-2" data-tutorial="products-per-row">
                <Label>Products Per Row</Label>
                <div className="flex gap-2">
                  {[2, 3, 4].map(num => (
                    <Button
                      key={num}
                      variant={newCollection.columns === num ? 'default' : 'outline'}
                      onClick={() => setNewCollection({ ...newCollection, columns: num })}
                      className="flex-1"
                    >
                      {num}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)} className="flex-1">Cancel</Button>
              <Button onClick={handleCreateCollection} disabled={!newCollection.name} className="flex-1">Create Collection</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Collections List */}
      {collections.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="text-muted-foreground space-y-2">
              <p className="text-lg font-medium">No collections yet</p>
              <p className="text-sm">Create your first collection to organize your products</p>
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                <Badge variant="outline">New Arrivals</Badge>
                <Badge variant="outline">Best Sellers</Badge>
                <Badge variant="outline">Limited Editions</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext items={collections.map(c => c.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-4">
              {collections.map((collection, index) => (
                <SortableCollectionCard
                  key={collection.id}
                  collection={collection}
                  index={index}
                  isExpanded={expandedCollections.has(collection.id)}
                  toggleExpanded={toggleExpanded}
                  updateCollectionField={updateCollectionField}
                  handleDuplicateCollection={handleDuplicateCollection}
                  handleDeleteCollection={handleDeleteCollection}
                  setAddProductsDialog={setAddProductsDialog}
                />
              ))}
            </div>
          </SortableContext>
          <DragOverlay>
            {activeCollection ? (
              <Card className="opacity-80 cursor-grabbing">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <GripVertical className="h-5 w-5 text-muted-foreground" />
                    <div className="font-semibold text-lg">{activeCollection.name}</div>
                  </div>
                </CardHeader>
              </Card>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {/* Add Products Dialog */}
      <Dialog open={addProductsDialog !== null} onOpenChange={(open) => !open && setAddProductsDialog(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Products to Collection</DialogTitle>
            <DialogDescription>Select products to add to this collection</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-3 max-h-96 overflow-auto py-4">
            {userProducts.map(product => {
              const isSelected = selectedProducts.includes(product.id);
              const collection = collections.find(c => c.id === addProductsDialog);
              const alreadyInCollection = collection?.productIds.includes(product.id);
              
              return (
                <button
                  key={product.id}
                  disabled={alreadyInCollection}
                  onClick={() => {
                    if (isSelected) {
                      setSelectedProducts(selectedProducts.filter(id => id !== product.id));
                    } else {
                      setSelectedProducts([...selectedProducts, product.id]);
                    }
                  }}
                  className={`relative rounded-lg border-2 transition-all ${
                    alreadyInCollection
                      ? 'border-muted opacity-50 cursor-not-allowed'
                      : isSelected
                      ? 'border-primary ring-2 ring-primary'
                      : 'border-border hover:border-primary'
                  }`}
                >
                  <img src={product.imageUrl} alt={product.name} className="w-full aspect-square object-cover rounded-t-md" />
                  <div className="p-2 text-left">
                    <div className="text-xs font-medium truncate">{product.name}</div>
                    <div className="text-xs text-muted-foreground">${product.price}</div>
                  </div>
                  {alreadyInCollection && (
                    <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                      Added
                    </div>
                  )}
                  {isSelected && !alreadyInCollection && (
                    <div className="absolute top-2 right-2">
                      <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                        <Checkbox checked className="h-4 w-4" />
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setAddProductsDialog(null)} className="flex-1">Cancel</Button>
            <Button onClick={handleAddProducts} disabled={selectedProducts.length === 0} className="flex-1">
              Add {selectedProducts.length} Product{selectedProducts.length !== 1 ? 's' : ''}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
