import { Plus } from "lucide-react";
import { arabicNumber } from "@/lib/meals";
import { neighborhoodSchedule, TABBY_FEE_RATE } from "@/lib/order";

const outside = neighborhoodSchedule.filter((n) => n.slots.length === 0).map((n) => n.name);

// Every answer restates a rule the booking form already applies.
const items = [
  {
    q: "متى يبدأ اشتراكي؟",
    a: "من الغد على الأقل، لأن الحجز لا يتم في نفس اليوم. تختار تاريخ البداية وننقله تلقائياً إلى أول يوم توصيل متاح.",
  },
  {
    q: "هل توصلون يوم الجمعة؟",
    a: "لا يوجد توصيل يوم الجمعة، ولا يُحتسب من أيام اشتراكك. مدة الاشتراك هي عدد أيام التوصيل الفعلية.",
  },
  {
    q: "كم يوم توصيل في الأسبوع؟",
    a: "خمسة أيام تختارها أنت لاشتراك ٥ أو ٢٠ يوماً، وخمسة أو ستة أيام لاشتراك ٢٤ يوماً.",
  },
  {
    q: "ما الأحياء غير المشمولة بالتوصيل؟",
    a: `${outside.join("، ")}. بقية الأحياء في القائمة لكل منها مواعيد محددة تظهر عند اختيار الحي.`,
  },
  {
    q: "كيف أدفع؟",
    a: `بمدى، أو بطاقة Visa وMastercard، أو Apple Pay، أو تابي على ٤ أقساط برسوم خدمة ${arabicNumber(Math.round(TABBY_FEE_RATE * 100))}٪.`,
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      className="mx-auto grid max-w-7xl gap-8 px-5 pb-24 sm:px-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:pb-32"
    >
      <div>
        <h2 className="font-display text-3xl font-extrabold sm:text-4xl">قبل أن تشترك</h2>
        <p className="mt-4 text-lg text-muted-foreground">
          عندك سؤال آخر؟{" "}
          <a
            href="https://wa.me/message/6R7UXKZY5YVQA1"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-primary underline underline-offset-4"
          >
            راسلنا على واتساب
          </a>
        </p>
      </div>
      <div className="divide-y divide-border">
        {items.map((item) => (
          <details key={item.q} className="faq-item group">
            <summary className="flex min-h-16 items-center justify-between gap-4 py-4 font-display text-xl font-bold">
              {item.q}
              <Plus
                aria-hidden="true"
                className="faq-mark size-6 shrink-0 text-primary transition-transform"
              />
            </summary>
            <p className="max-w-2xl pb-6 text-lg leading-relaxed text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
