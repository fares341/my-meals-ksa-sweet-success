import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { scrollToId } from "@/lib/motion";

const links = [
  { id: "plans", label: "الباقات" },
  { id: "calculator", label: "حاسبة السعرات" },
  { id: "delivery", label: "أحياء التوصيل" },
  { id: "prices", label: "الأسعار" },
  { id: "faq", label: "الأسئلة" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#home" className="flex shrink-0 items-center gap-3">
          <img src="/assets/logo.png" alt="وجباتي My Meals KSA" className="-my-3 h-20 w-auto" />
        </a>

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <button
              type="button"
              key={link.id}
              onClick={() => go(link.id)}
              className="min-h-11 text-lg font-medium text-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => go("prices")}
            className="h-11 rounded-full px-6 font-display font-bold"
          >
            اشترك الآن
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-11 lg:hidden [&_svg]:size-6"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border bg-background px-6 py-4 lg:hidden">
          <ul className="flex flex-col gap-1">
            {links.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => go(link.id)}
                  className="min-h-12 w-full text-right font-display text-lg font-semibold"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
