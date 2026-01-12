const products = await collection
  .find({ isActive: true, isAvailable: true }) // Removed strict cacheExpiry filter
  .toArray();

return NextResponse.json({
  success: true,
  products: products.map(p => ({
    ...p,
    isDataFresh: new Date(p.cacheExpiry) > new Date() // UI can use this to show a disclaimer
  }))
});