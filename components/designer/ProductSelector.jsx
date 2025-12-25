'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { baseProducts } from '@/lib/mock-data';

export default function ProductSelector({ onSelectProduct }) {
  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-foreground mb-2">Select a Base Product</h2>
        <p className="text-muted-foreground">Choose the product you want to design</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {baseProducts.map((product) => (
          <Card
            key={product.id}
            className="group border-border bg-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
          >
            <div className="aspect-square relative overflow-hidden bg-muted">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <CardContent className="p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-foreground text-xl mb-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground">{product.category}</p>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-foreground">${product.basePrice}</span>
                <Button onClick={() => onSelectProduct(product)} className="bg-primary">
                  Design This
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
