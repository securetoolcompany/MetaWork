// Fallback route for direct access to /product/[id]
// This route is intercepted by @modal/(.)product/[id] when navigating from showroom
// On direct access or refresh, it shows the full page version

export { default } from '@/app/products/[id]/page';
