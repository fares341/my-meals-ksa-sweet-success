import { Button } from "@/components/ui/button";
import { boxes } from "@/lib/boxes";
import { LOGO_FORK_M, LOGO_LETTERS, LOGO_VIEWBOX } from "@/lib/logo";
import { scrollToId } from "@/lib/motion";

const WHATSAPP = "https://wa.me/message/6R7UXKZY5YVQA1";

const links = [
  { id: "plans", label: "الباقات" },
  { id: "calculator", label: "حاسبة السعرات" },
  { id: "delivery", label: "أحياء التوصيل" },
  { id: "prices", label: "الأسعار" },
  { id: "faq", label: "الأسئلة" },
];

const linkClass =
  "inline-flex min-h-11 items-center text-primary-foreground/85 underline-offset-8 transition-colors hover:text-accent hover:underline";

/** `invite` adds the closing call to subscribe; checkout and result pages leave it out. */
export function SiteFooter({ invite = false }: { invite?: boolean }) {
  return (
    <footer className="relative bg-forest-dark text-primary-foreground">
      {invite && (
        <div className="overflow-x-clip">
          <div className="relative mx-auto max-w-7xl px-5 pt-36 pb-16 sm:px-8 lg:py-24">
            <img
              src={boxes.salmon.src}
              alt=""
              width={boxes.salmon.width}
              height={boxes.salmon.height}
              loading="lazy"
              className="box-shadow-tray absolute -top-20 -left-10 h-auto w-52 rotate-[12deg] sm:w-64 lg:-top-24 lg:left-4 lg:w-[25rem]"
            />
            <h2 className="max-w-xl font-display text-4xl leading-snug font-extrabold sm:text-5xl sm:leading-snug lg:text-6xl lg:leading-snug">
              اختر باقتك، والطبخ علينا
            </h2>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button
                size="lg"
                onClick={() => scrollToId("prices")}
                className="h-14 rounded-full bg-accent px-9 font-display text-lg font-bold text-accent-foreground hover:bg-accent/90"
              >
                اشترك الآن
              </Button>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center font-display text-base font-semibold underline decoration-primary-foreground/40 decoration-2 underline-offset-8 transition-colors hover:decoration-accent"
              >
                اسألنا على واتساب
              </a>
            </div>
          </div>
        </div>
      )}

      <div className={invite ? "border-t border-primary-foreground/15" : undefined}>
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr] gap-x-8 sm:grid-cols-2 gap-y-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.5fr_0.8fr_1.2fr_auto] lg:gap-x-14 lg:py-16">
          <div className="col-span-2 lg:col-span-1">
            <svg
              viewBox={LOGO_VIEWBOX}
              role="img"
              aria-label="وجباتي My Meals KSA"
              fill="currentColor"
              fillRule="evenodd"
              className="h-auto w-48"
            >
              <path d={LOGO_FORK_M} />
              {LOGO_LETTERS.map((d) => (
                <path key={d} d={d} />
              ))}
            </svg>
            <p className="mt-6 max-w-xs text-lg leading-relaxed text-primary-foreground/85">
              وجبات صحية تُحضّر يومياً بسعرات محسوبة، وتصل إلى بابك في الطائف.
            </p>
          </div>

          <nav aria-label="روابط الموقع">
            <h3 className="font-display text-lg font-bold">الموقع</h3>
            <ul className="mt-3 text-lg">
              {links.map((l) => (
                <li key={l.id}>
                  <a href={`/#${l.id}`} className={linkClass}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="font-display text-lg font-bold">تواصل معنا</h3>
            <ul className="mt-3 text-lg">
              <li>
                <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  واتساب
                </a>
              </li>
              <li>
                <a
                  href="mailto:mymealsksa@gmail.com"
                  dir="ltr"
                  className={`${linkClass} text-base sm:text-lg`}
                >
                  mymealsksa@gmail.com
                </a>
              </li>
              <li className="flex min-h-11 items-center text-lg text-primary-foreground/85">
                الطائف، السعودية
              </li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h3 className="font-display text-lg font-bold">السجل التجاري</h3>
            <a
              href="/assets/commercial-registration.png"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center gap-4 lg:block"
            >
              <img
                src="/assets/commercial-registration-small.webp"
                alt="بيانات المؤسسة لدى وزارة التجارة، افتح الصورة كاملة"
                width={620}
                height={482}
                loading="lazy"
                className="h-auto w-36 rounded-xl lg:w-44"
              />
              <span className="block max-w-44 text-base leading-relaxed text-primary-foreground/85 lg:mt-3">
                منشأة مسجّلة رسمياً في وزارة التجارة
              </span>
            </a>
          </div>
        </div>

        <p className="mx-auto max-w-7xl px-5 pb-28 text-base text-primary-foreground/70 sm:px-8 lg:pb-8">
          جميع الحقوق محفوظة © وجباتي My Meals KSA
        </p>
      </div>
    </footer>
  );
}
