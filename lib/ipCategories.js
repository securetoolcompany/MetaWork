// lib/ipCategories.js
// Single source of truth for all IP category taxonomies.

// ── Tokenized Assets sub-groups ───────────────────────────────────────────────
export const IP_CATEGORY_GROUPS = [
  { id: 'type',  emoji: '📦', label: 'Asset Type',    options: ['Illustration', 'Logo & Icon', 'Pattern & Texture', 'Typography', '3D Model', 'Photography'] },
  { id: 'style', emoji: '✨', label: 'Visual Style',   options: ['Anime & Manga', 'Cyberpunk', 'Minimalist', 'Vintage & Retro', 'Street Art', 'Realistic', 'Cartoon'] },
  { id: 'usage', emoji: '🎯', label: 'Best For',       options: ['Merch Designs', 'Social Media', 'Game Assets', 'Apparel Print', 'Brand Identity'] },
  { id: 'theme', emoji: '🌌', label: 'Theme',          options: ['Esports & Gaming', 'Nature & Wildlife', 'Sci-Fi & Fantasy', 'Spiritual', 'Corporate'] },
];

// ── Authenticated Documents sub-groups ───────────────────────────────────────
export const AUTH_CATEGORY_GROUPS = [
  { id: 'contracts',    emoji: '📝', label: 'Contracts & Agreements',  options: ['Service Level Agreement (SLA)', 'NDA / Confidentiality Agreement', 'Employment Contract', 'Partnership Agreement', 'Freelance / Work-for-Hire', 'Lease / Rental Agreement', 'Purchase Agreement'] },
  { id: 'credentials', emoji: '🎓', label: 'Certificates & Diplomas', options: ['High School Diploma', 'College / University Degree', 'Professional Certification', 'Trade / Vocational Certificate', 'Online Course Completion', 'Continuing Education Credit'] },
  { id: 'martial',     emoji: '🥋', label: 'Rank & Belt Progression',  options: ['Brazilian Jiu-Jitsu Belt', 'Judo Rank', 'Karate / Taekwondo Belt', 'Boxing / Muay Thai Level', 'Kendo / Iaido Rank', 'Other Martial Arts Rank'] },
  { id: 'property',    emoji: '🏠', label: 'Property & Ownership',     options: ['Real Estate Deed', 'Vehicle Title', 'Patent / IP Registration', 'Trademark Registration', 'Copyright Registration'] },
  { id: 'licenses',    emoji: '🪪', label: 'Professional Licenses',    options: ['Medical / Healthcare License', 'Legal / Bar License', 'Real Estate License', 'Contractor / Trade License', 'Financial / Securities License', 'Driver / Operator License'] },
  { id: 'awards',      emoji: '🏆', label: 'Awards & Recognition',     options: ['Competition Award', "Academic Honor / Dean's List", 'Employee Recognition', 'Industry Award', 'Community / Civic Award'] },
  { id: 'medical',     emoji: '🏥', label: 'Medical & Health',         options: ['Vaccination Record', 'Medical History Summary', 'Lab / Test Results', 'Prescription Record', 'Insurance Document'] },
  { id: 'other_auth',  emoji: '📄', label: 'Other Documents',          options: ['Government ID / Passport', 'Birth / Death Certificate', 'Court Order / Judgment', 'Military / Service Record', 'Other Official Document'] },
];

// ── Super-master taxonomy (both domains unified) ──────────────────────────────
// Each super-group contains a `subGroups` array of standard category groups.
export const SUPER_CATEGORY_GROUPS = [
  {
    id: 'tokenized',
    emoji: '🎨',
    label: 'Tokenized Assets',
    description: 'Artwork, logos, patterns — license your IP and earn royalties',
    subGroups: IP_CATEGORY_GROUPS,
  },
  {
    id: 'authenticated',
    emoji: '🔒',
    label: 'Authenticated Documents',
    description: 'Contracts, credentials, deeds — immutable on-chain records',
    subGroups: AUTH_CATEGORY_GROUPS,
  },
];

// ── Serialization helpers ─────────────────────────────────────────────────────

/**
 * Parse a comma-separated category string into a map of { groupId: [options] }.
 * Works with any flat group array (IP_CATEGORY_GROUPS, AUTH_CATEGORY_GROUPS, or merged).
 */
export function parseCategoryString(str, groups) {
  const allGroups = groups ?? [...IP_CATEGORY_GROUPS, ...AUTH_CATEGORY_GROUPS];
  const selected = {};
  if (!str) return selected;
  const parts = str.split(',').map(s => s.trim()).filter(Boolean);
  for (const part of parts) {
    const group = allGroups.find(g => g.options.includes(part));
    if (group) {
      selected[group.id] = [...(selected[group.id] || []), part];
    }
  }
  return selected;
}

/**
 * Serialize a { groupId: [options] } map back to a comma-separated string,
 * preserving the display order of the groups.
 */
export function serializeCategoryMap(map, groups) {
  const allGroups = groups ?? [...IP_CATEGORY_GROUPS, ...AUTH_CATEGORY_GROUPS];
  return allGroups
    .flatMap(g => map[g.id] || [])
    .join(',');
}

/**
 * Get all groups from SUPER_CATEGORY_GROUPS as a flat array —
 * useful when you need to parse a string that may contain categories
 * from either domain.
 */
export function getAllGroups() {
  return SUPER_CATEGORY_GROUPS.flatMap(sg => sg.subGroups);
}