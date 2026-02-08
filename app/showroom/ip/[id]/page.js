// Fallback route for direct access to /showroom/ip/[id]
// This route is intercepted by @modal/(.)ip/[id] when navigating from showroom
// On direct access or refresh, it shows the full page version

export { default } from '@/app/ip/[id]/page';
