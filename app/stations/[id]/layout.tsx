export function generateStaticParams() {
  return Array.from({ length: 12 }, (_, i) => ({
    id: `ST-${String(i + 1).padStart(3, "0")}`,
  }));
}

export default function StationLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
