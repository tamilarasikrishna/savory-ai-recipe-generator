import { Menu, X } from "lucide-react";
import { useState } from "react";

interface TopBarProps {
  activeView: "home" | "results";
  savedCount: number;
  onNavigateHome: (sectionId?: string) => void;
  onStartUpload: () => void;
}

export function TopBar({
  activeView,
  savedCount,
  onNavigateHome,
  onStartUpload,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick()}
          className="font-display text-xl font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
        >
          Savorly
        </button>

        {/* Zone 2: 4 single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <button
            type="button"
            onClick={() => handleLinkClick()}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-zinc-900 hover:underline underline-offset-4 ${
              activeView === "home" ? "text-zinc-900" : ""
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("upload-section")}
            className="transition-colors whitespace-nowrap shrink-0 hover:text-zinc-900 hover:underline underline-offset-4"
          >
            Upload Photo
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("samples-section")}
            className="transition-colors whitespace-nowrap shrink-0 hover:text-zinc-900 hover:underline underline-offset-4"
          >
            Sample Dishes
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("saved-section")}
            className="transition-colors whitespace-nowrap shrink-0 hover:text-zinc-900 hover:underline underline-offset-4"
          >
            Saved Recipes{savedCount > 0 ? ` (${savedCount})` : ""}
          </button>
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onStartUpload();
            }}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0"
          >
            New Recipe
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleLinkClick()}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick("upload-section")}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Upload Photo
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick("samples-section")}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Sample Dishes
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick("saved-section")}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Saved Recipes{savedCount > 0 ? ` (${savedCount})` : ""}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
