'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { 
  ArrowLeft, Save, Eye, Send, X, Circle, Square, Star, 
  Image as ImageIcon, Type, Shapes, Maximize2, Search, Grid3x3
} from 'lucide-react';
import { ipAssets } from '@/lib/mock-data';
import Draggable from 'react-draggable';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

export default function DesignCanvas({ product, onBack, onElementAdded }) {
  const router = useRouter();
  const [elements, setElements] = useState([]);
  const [selectedElement, setSelectedElement] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeSheet, setActiveSheet] = useState(null); // 'ip', 'text', 'shapes', 'layers'
  const [ipSearchQuery, setIpSearchQuery] = useState('');
  
  const [textConfig, setTextConfig] = useState({
    text: '',
    fontSize: 24,
    fontFamily: 'Arial',
    color: '#000000',
    bold: false,
    italic: false
  });
  
  const [shapeConfig, setShapeConfig] = useState({
    type: 'circle',
    color: '#3b82f6'
  });

  const approvedIPAssets = ipAssets.filter(ip => ip.status === 'approved');
  
  // Filter IP assets by search query
  const filteredIPAssets = approvedIPAssets.filter(ip =>
    ip.name.toLowerCase().includes(ipSearchQuery.toLowerCase()) ||
    ip.tags?.toLowerCase().includes(ipSearchQuery.toLowerCase())
  );

  const addIPElement = (ip) => {
    const newElement = {
      id: Date.now(),
      type: 'ip',
      data: ip,
      position: { x: 50, y: 50 },
      size: { width: 150, height: 150 },
      rotation: 0
    };
    setElements([...elements, newElement]);
    toast.success('IP added to canvas');
    setActiveSheet(null); // Close sheet
    
    if (onElementAdded) {
      onElementAdded();
    }
  };

  const addTextElement = () => {
    if (!textConfig.text) {
      toast.error('Please enter text');
      return;
    }
    const newElement = {
      id: Date.now(),
      type: 'text',
      data: textConfig,
      position: { x: 100, y: 100 },
      rotation: 0
    };
    setElements([...elements, newElement]);
    setTextConfig({ ...textConfig, text: '' });
    toast.success('Text added to canvas');
    setActiveSheet(null);
  };

  const addShapeElement = () => {
    const newElement = {
      id: Date.now(),
      type: 'shape',
      data: shapeConfig,
      position: { x: 150, y: 150 },
      size: { width: 100, height: 100 },
      rotation: 0
    };
    setElements([...elements, newElement]);
    toast.success('Shape added to canvas');
    setActiveSheet(null);
  };

  const deleteElement = (id) => {
    setElements(elements.filter(el => el.id !== id));
    if (selectedElement === id) setSelectedElement(null);
    toast.success('Element removed');
  };

  const handleSubmit = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
    toast.success('Product submitted successfully!', {
      description: 'It will appear in My Products shortly.'
    });
    setTimeout(() => router.push('/my-products'), 2000);
  };

  const handlePreview = () => {
    setFullscreen(true);
  };

  const renderShape = (shape) => {
    switch (shape.data.type) {
      case 'circle':
        return <div className="rounded-full" style={{ backgroundColor: shape.data.color, width: '100%', height: '100%' }} />;
      case 'square':
        return <div style={{ backgroundColor: shape.data.color, width: '100%', height: '100%' }} />;
      case 'triangle':
        return (
          <div style={{ 
            width: 0, 
            height: 0, 
            borderLeft: '50px solid transparent',
            borderRight: '50px solid transparent',
            borderBottom: `100px solid ${shape.data.color}`
          }} />
        );
      default:
        return <Circle style={{ color: shape.data.color }} />;
    }
  };

  const completion = Math.min(100, Math.round((elements.length / 3) * 100));

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Top Bar - Mobile Only */}
      <div className="flex items-center justify-between p-3 border-b border-border bg-card lg:hidden">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <span className="text-sm font-medium">{product.name}</span>
        <Button variant="ghost" size="sm" onClick={handlePreview}>
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Desktop Header */}
      <div className="hidden lg:flex items-center justify-between p-4 border-b border-border bg-card">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Zoom:</span>
          <Button variant="outline" size="sm" onClick={() => setZoom(50)}>50%</Button>
          <Button variant="outline" size="sm" onClick={() => setZoom(100)}>100%</Button>
          <Button variant="outline" size="sm" onClick={() => setZoom(150)}>150%</Button>
        </div>
      </div>

      {/* Main Content - Canvas Takes Priority */}
      <div className="flex-1 overflow-hidden">
        <div className="flex h-full">
          {/* Desktop Left Sidebar - Tools */}
          <div className="hidden lg:block w-80 border-r border-border bg-card overflow-auto">
            <div className="p-4">
              <div className="space-y-4">
                {/* IP Library */}
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <ImageIcon className="h-4 w-4" />
                    My IP Library
                  </h3>
                  <Input 
                    placeholder="Search IP..." 
                    value={ipSearchQuery}
                    onChange={(e) => setIpSearchQuery(e.target.value)}
                    className="mb-3"
                  />
                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-auto" id="ip-selector">
                    {filteredIPAssets.map((ip) => (
                      <div
                        key={ip.id}
                        className="cursor-pointer group relative overflow-hidden rounded-lg border border-border hover:border-primary transition-all hover:scale-105"
                        onClick={() => addIPElement(ip)}
                      >
                        <img src={ip.imageUrl} alt={ip.name} className="w-full h-20 object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <p className="text-white text-xs font-medium text-center px-2">{ip.name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Text Tool */}
                <div className="border-t border-border pt-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Type className="h-4 w-4" />
                    Add Text
                  </h3>
                  <div className="space-y-3">
                    <Input
                      placeholder="Enter text..."
                      value={textConfig.text}
                      onChange={(e) => setTextConfig({ ...textConfig, text: e.target.value })}
                    />
                    <Select value={textConfig.fontFamily} onValueChange={(value) => setTextConfig({ ...textConfig, fontFamily: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Font" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Arial">Arial</SelectItem>
                        <SelectItem value="Helvetica">Helvetica</SelectItem>
                        <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                        <SelectItem value="Courier New">Courier</SelectItem>
                        <SelectItem value="Georgia">Georgia</SelectItem>
                      </SelectContent>
                    </Select>
                    <div>
                      <Label className="text-xs">Size: {textConfig.fontSize}px</Label>
                      <Slider
                        value={[textConfig.fontSize]}
                        onValueChange={(value) => setTextConfig({ ...textConfig, fontSize: value[0] })}
                        min={12}
                        max={72}
                        step={1}
                      />
                    </div>
                    <Input
                      type="color"
                      value={textConfig.color}
                      onChange={(e) => setTextConfig({ ...textConfig, color: e.target.value })}
                      className="h-10"
                    />
                    <Button onClick={addTextElement} className="w-full">Add Text</Button>
                  </div>
                </div>

                {/* Shapes */}
                <div className="border-t border-border pt-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Shapes className="h-4 w-4" />
                    Add Shape
                  </h3>
                  <div className="space-y-3">
                    <Select value={shapeConfig.type} onValueChange={(value) => setShapeConfig({ ...shapeConfig, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="circle">Circle</SelectItem>
                        <SelectItem value="square">Square</SelectItem>
                        <SelectItem value="triangle">Triangle</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="color"
                      value={shapeConfig.color}
                      onChange={(e) => setShapeConfig({ ...shapeConfig, color: e.target.value })}
                      className="h-10"
                    />
                    <Button onClick={addShapeElement} className="w-full">Add Shape</Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Canvas - Primary Focus */}
          <div className="flex-1 overflow-auto p-4 lg:p-8" id="design-canvas">
            <div className="flex items-center justify-center min-h-full">
              <div
                className="relative bg-white rounded-lg shadow-2xl overflow-hidden"
                style={{
                  width: fullscreen ? '100vw' : `min(${400 * (zoom / 100)}px, calc(100vw - 2rem))`,
                  height: fullscreen ? '100vh' : `min(${500 * (zoom / 100)}px, calc(100vh - 12rem))`,
                  backgroundImage: `url(${product.imageUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              >
                <div className="absolute inset-0 border-2 border-dashed border-blue-500/20">
                  {elements.map((element) => (
                    <Draggable
                      key={element.id}
                      position={element.position}
                      onDrag={(e, data) => {
                        const newElements = elements.map(el =>
                          el.id === element.id ? { ...el, position: { x: data.x, y: data.y } } : el
                        );
                        setElements(newElements);
                      }}
                      bounds="parent"
                    >
                      <div
                        className={`absolute cursor-move ${selectedElement === element.id ? 'ring-2 ring-blue-500' : ''}`}
                        onClick={() => setSelectedElement(element.id)}
                        style={{
                          width: element.type === 'text' ? 'auto' : element.size?.width || 100,
                          height: element.type === 'text' ? 'auto' : element.size?.height || 100
                        }}
                      >
                        {element.type === 'ip' && (
                          <img
                            src={element.data.imageUrl}
                            alt={element.data.name}
                            className="w-full h-full object-contain pointer-events-none"
                          />
                        )}
                        {element.type === 'text' && (
                          <div
                            style={{
                              fontSize: element.data.fontSize,
                              fontFamily: element.data.fontFamily,
                              color: element.data.color,
                              fontWeight: element.data.bold ? 'bold' : 'normal',
                              fontStyle: element.data.italic ? 'italic' : 'normal',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {element.data.text}
                          </div>
                        )}
                        {element.type === 'shape' && renderShape(element)}
                        
                        {selectedElement === element.id && (
                          <Button
                            size="icon"
                            variant="destructive"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteElement(element.id);
                            }}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </Draggable>
                  ))}
                </div>
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="mt-4 text-center">
              <p className="text-xs text-muted-foreground">Design: {completion}%</p>
              <div className="w-full max-w-md mx-auto mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all" style={{ width: `${completion}%` }} />
              </div>
            </div>
          </div>

          {/* Desktop Right Sidebar - Layers */}
          <div className="hidden lg:block w-72 border-l border-border bg-card overflow-auto" id="layers-panel">
            <div className="p-4">
              <h3 className="font-semibold mb-3">Layers ({elements.length})</h3>
              <div className="space-y-2">
                {elements.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No elements yet</p>
                ) : (
                  elements.map((element) => (
                    <Card
                      key={element.id}
                      className={`p-2 cursor-pointer hover:bg-accent transition-colors ${
                        selectedElement === element.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setSelectedElement(element.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          {element.type === 'ip' && (
                            <img src={element.data.imageUrl} className="w-8 h-8 object-cover rounded flex-shrink-0" />
                          )}
                          <span className="text-sm font-medium truncate">
                            {element.type === 'ip' && element.data.name}
                            {element.type === 'text' && element.data.text}
                            {element.type === 'shape' && element.data.type}
                          </span>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 flex-shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteElement(element.id);
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Action Bar */}
      <div className="lg:hidden border-t border-border bg-card p-2 safe-area-inset-bottom">
        <div className="grid grid-cols-5 gap-1">
          <Button
            variant={activeSheet === 'ip' ? 'default' : 'ghost'}
            size="sm"
            className="flex-col h-auto py-2 px-1"
            onClick={() => setActiveSheet('ip')}
          >
            <ImageIcon className="h-5 w-5 mb-1" />
            <span className="text-[10px]">IP</span>
          </Button>
          <Button
            variant={activeSheet === 'text' ? 'default' : 'ghost'}
            size="sm"
            className="flex-col h-auto py-2 px-1"
            onClick={() => setActiveSheet('text')}
          >
            <Type className="h-5 w-5 mb-1" />
            <span className="text-[10px]">Text</span>
          </Button>
          <Button
            variant={activeSheet === 'shapes' ? 'default' : 'ghost'}
            size="sm"
            className="flex-col h-auto py-2 px-1"
            onClick={() => setActiveSheet('shapes')}
          >
            <Shapes className="h-5 w-5 mb-1" />
            <span className="text-[10px]">Shapes</span>
          </Button>
          <Button
            variant={activeSheet === 'layers' ? 'default' : 'ghost'}
            size="sm"
            className="flex-col h-auto py-2 px-1"
            onClick={() => setActiveSheet('layers')}
          >
            <Grid3x3 className="h-5 w-5 mb-1" />
            <span className="text-[10px]">Layers</span>
            {elements.length > 0 && (
              <span className="text-[8px] bg-primary text-primary-foreground rounded-full px-1 mt-0.5">
                {elements.length}
              </span>
            )}
          </Button>
          <Button
            size="sm"
            className="flex-col h-auto py-2 px-1 bg-gradient-to-r from-blue-500 to-purple-500"
            onClick={handleSubmit}
            id="submit-actions"
          >
            <Send className="h-5 w-5 mb-1" />
            <span className="text-[10px]">Submit</span>
          </Button>
        </div>
      </div>

      {/* Desktop Bottom Actions */}
      <div className="hidden lg:flex items-center justify-between p-4 border-t border-border bg-card" id="submit-actions">
        <Button variant="outline" onClick={handlePreview}>
          <Eye className="mr-2 h-4 w-4" />
          Preview
        </Button>
        <div className="flex gap-2">
          <Button variant="outline">
            <Save className="mr-2 h-4 w-4" />
            Save Draft
          </Button>
          <Button onClick={handleSubmit} className="bg-gradient-to-r from-blue-500 to-purple-500">
            <Send className="mr-2 h-4 w-4" />
            Submit Design
          </Button>
        </div>
      </div>

      {/* Mobile Sheets for Tools */}
      <Sheet open={activeSheet === 'ip'} onOpenChange={(open) => !open && setActiveSheet(null)}>
        <SheetContent side="bottom" className="h-[80vh]">
          <SheetHeader>
            <SheetTitle>IP Library</SheetTitle>
            <SheetDescription>Select artwork to add to your design</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or tag..."
                value={ipSearchQuery}
                onChange={(e) => setIpSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 overflow-auto max-h-[calc(80vh-12rem)]" id="ip-selector">
              {filteredIPAssets.map((ip) => (
                <div
                  key={ip.id}
                  className="cursor-pointer group relative overflow-hidden rounded-lg border-2 border-border hover:border-primary active:scale-95 transition-all"
                  onClick={() => addIPElement(ip)}
                >
                  <img src={ip.imageUrl} alt={ip.name} className="w-full h-24 object-cover" />
                  <div className="p-1.5 bg-black/80 text-white">
                    <p className="text-[10px] font-medium truncate">{ip.name}</p>
                    <p className="text-[8px] text-white/70">${ip.licensingFee}</p>
                  </div>
                </div>
              ))}
            </div>
            {filteredIPAssets.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No IP found</p>
                <p className="text-xs text-muted-foreground mt-1">Try a different search</p>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={activeSheet === 'text'} onOpenChange={(open) => !open && setActiveSheet(null)}>
        <SheetContent side="bottom" className="h-[70vh]">
          <SheetHeader>
            <SheetTitle>Add Text</SheetTitle>
            <SheetDescription>Customize and add text to your design</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <div>
              <Label>Text Content</Label>
              <Input
                placeholder="Enter your text..."
                value={textConfig.text}
                onChange={(e) => setTextConfig({ ...textConfig, text: e.target.value })}
                className="text-base"
              />
            </div>
            <div>
              <Label>Font Family</Label>
              <Select value={textConfig.fontFamily} onValueChange={(value) => setTextConfig({ ...textConfig, fontFamily: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Arial">Arial</SelectItem>
                  <SelectItem value="Helvetica">Helvetica</SelectItem>
                  <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                  <SelectItem value="Courier New">Courier</SelectItem>
                  <SelectItem value="Georgia">Georgia</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Font Size: {textConfig.fontSize}px</Label>
              <Slider
                value={[textConfig.fontSize]}
                onValueChange={(value) => setTextConfig({ ...textConfig, fontSize: value[0] })}
                min={12}
                max={72}
                step={1}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Text Color</Label>
              <Input
                type="color"
                value={textConfig.color}
                onChange={(e) => setTextConfig({ ...textConfig, color: e.target.value })}
                className="h-12"
              />
            </div>
            <Button onClick={addTextElement} className="w-full" size="lg">
              Add Text to Canvas
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={activeSheet === 'shapes'} onOpenChange={(open) => !open && setActiveSheet(null)}>
        <SheetContent side="bottom" className="h-[50vh]">
          <SheetHeader>
            <SheetTitle>Add Shape</SheetTitle>
            <SheetDescription>Choose a shape and color</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <div>
              <Label>Shape Type</Label>
              <Select value={shapeConfig.type} onValueChange={(value) => setShapeConfig({ ...shapeConfig, type: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="circle">Circle</SelectItem>
                  <SelectItem value="square">Square</SelectItem>
                  <SelectItem value="triangle">Triangle</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Shape Color</Label>
              <Input
                type="color"
                value={shapeConfig.color}
                onChange={(e) => setShapeConfig({ ...shapeConfig, color: e.target.value })}
                className="h-12"
              />
            </div>
            <Button onClick={addShapeElement} className="w-full" size="lg">
              Add Shape to Canvas
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={activeSheet === 'layers'} onOpenChange={(open) => !open && setActiveSheet(null)}>
        <SheetContent side="bottom" className="h-[60vh]">
          <SheetHeader>
            <SheetTitle>Layers ({elements.length})</SheetTitle>
            <SheetDescription>Manage your design elements</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-2 overflow-auto max-h-[calc(60vh-8rem)]" id="layers-panel">
            {elements.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No elements yet</p>
                <p className="text-xs text-muted-foreground mt-1">Add IP, text, or shapes</p>
              </div>
            ) : (
              elements.map((element) => (
                <Card
                  key={element.id}
                  className={`p-3 cursor-pointer active:scale-95 transition-all ${
                    selectedElement === element.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => {
                    setSelectedElement(element.id);
                    setActiveSheet(null);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {element.type === 'ip' && (
                        <img src={element.data.imageUrl} className="w-10 h-10 object-cover rounded flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {element.type === 'ip' && element.data.name}
                          {element.type === 'text' && element.data.text}
                          {element.type === 'shape' && element.data.type}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">{element.type}</p>
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteElement(element.id);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Fullscreen Preview Dialog */}
      <Dialog open={fullscreen} onOpenChange={setFullscreen}>
        <DialogContent className="max-w-full h-full p-0">
          <div className="relative w-full h-full">
            <div 
              className="w-full h-full"
              style={{
                backgroundImage: `url(${product.imageUrl})`,
                backgroundSize: 'contain',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }}
            >
              {elements.map((element) => (
                <div
                  key={element.id}
                  className="absolute pointer-events-none"
                  style={{
                    left: element.position.x,
                    top: element.position.y,
                    width: element.type === 'text' ? 'auto' : element.size?.width || 100,
                    height: element.type === 'text' ? 'auto' : element.size?.height || 100
                  }}
                >
                  {element.type === 'ip' && (
                    <img src={element.data.imageUrl} className="w-full h-full object-contain" />
                  )}
                  {element.type === 'text' && (
                    <div
                      style={{
                        fontSize: element.data.fontSize,
                        fontFamily: element.data.fontFamily,
                        color: element.data.color,
                        fontWeight: element.data.bold ? 'bold' : 'normal',
                        fontStyle: element.data.italic ? 'italic' : 'normal'
                      }}
                    >
                      {element.data.text}
                    </div>
                  )}
                  {element.type === 'shape' && renderShape(element)}
                </div>
              ))}
            </div>
            <Button
              className="absolute top-4 right-4"
              onClick={() => setFullscreen(false)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
