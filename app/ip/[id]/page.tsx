// app/ip/[id]/page.tsx
export default function IPAssetPage({ params }: { params: { id: string } }) {
  return <div>Standalone IP asset page for {params.id}</div>;
}
