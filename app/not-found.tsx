import Link from "next/link";
import { Bolt } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-[#FFFDF5]">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5A623]/10 mb-6">
        <Bolt className="h-8 w-8 text-[#F5A623]" />
      </div>
      <h1 className="text-6xl font-bold text-[#1C1C1C] mb-4">404</h1>
      <p className="text-[#757575] mb-8 text-lg">Page not found</p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F5A623] text-white font-medium hover:bg-[#E09510] transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
