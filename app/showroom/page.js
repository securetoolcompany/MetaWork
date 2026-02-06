import React from 'react';
import { Suspense } from 'react';
import ShopByProduct from '@/components/showroom/ShopByProduct';
import ShopByAisle from '@/components/showroom/ShopByAisle';
import ShopByIP from '@/components/showroom/ShopByIP';
import ShowroomHero from '@/components/showroom/ShowroomHero';
import ShowroomClient from './ShowroomClient';

// ============================================================================
// CATEGORY FILTERING & NORMALIZATION
// ============================================================================

const isIgnoredCategory = (cat) => {
  if (!cat) return true;
  if (cat.includes('MFG')) return true;
  return false;
};

const CATEGORY_MAPPING = {
  'Cups & Mugs': 'Drinkware',
};

function normalizeCategories(product) {
  if (!product.categories || !Array.isArray(product.categories)) {
    return [];
  }

  return product.categories
    .filter((cat) => !isIgnoredCategory(cat))
    .map((cat) => CATEGORY_MAPPING[cat] || cat)
    .filter(Boolean);
}

// ============================================================================
// PILLAR CONFIGURATION - Three Main Categories
// ============================================================================

const PILLAR_CONFIG = {
  ACCESSORIES: { /* ...same content as before... */ },
  HOME: { /* ...same content as before... */ },
  SCHOOL: { /* ...same content as before... */ },
};

const SPECIAL_CATEGORIES = {
  marketplace: ['Cash Outs', 'Creator Marketplace'],
  supplements: ['Supplements'],
};

function PillarSection({ config, items, activeFilter, setFilter }) {
  // same PillarSection body as you have now, using normalizeCategories + ShopByProduct
}

export default function ShowroomPage() {
  return (
    <Suspense fallback={null}>
      </Suspense>
  );
}
