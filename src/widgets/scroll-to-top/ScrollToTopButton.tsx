import { useCallback, useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/shared/lib/class-names";

type ScrollToTopButtonProps = {
  threshold?: number;
};

export function ScrollToTopButton({ threshold = 320 }: ScrollToTopButtonProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setIsVisible(window.scrollY > threshold);
    }

    function handleHashChange() {
      if (window.location.hash.startsWith("#dashboard-module-")) {
        setIsVisible(true);
      }
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [threshold]);

  const handleClick = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setIsVisible(false);
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      aria-label="Наверх"
      title="Наверх"
      onClick={handleClick}
      className={cn(
        "fixed bottom-5 right-5 z-50 grid size-11 cursor-pointer place-items-center rounded-full border border-sky-600 bg-sky-700 text-white shadow-lg shadow-sky-900/25 ring-4 ring-sky-300/40 transition motion-safe:animate-pulse hover:border-sky-700 hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 md:bottom-6 md:right-6",
      )}
    >
      <ArrowUp aria-hidden="true" className="size-5" />
    </button>
  );
}
