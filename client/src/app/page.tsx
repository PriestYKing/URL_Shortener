import URLShortener from "@/components/URLShortener";
import URLStats from "@/components/URLStats";
import Image from "next/image";

export default function Home() {
  return (
    <div className="space-y-8">
      <URLShortener />
      <URLStats />
    </div>
  );
}
