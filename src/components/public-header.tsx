import Link from "next/link";
import { Activity } from "lucide-react";
import ThemeSelector from "@/components/theme-selector";
export default function PublicHeader() {
  return (
    <header className="ps-header">
      <Link
        className="ps-wordmark"
        href="/"
        aria-label="LotmhPulse — todos os serviços"
      >
        <span>
          <Activity size={21} aria-hidden="true" />
        </span>
        LotmhPulse<span className="ps-wordmark-dot">.</span>
      </Link>
      <div className="ps-header-actions">
        <ThemeSelector />
      </div>
    </header>
  );
}
