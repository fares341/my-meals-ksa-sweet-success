import { Button } from "@/components/ui/button";
import {
  arabicNumber,
  daysLabel,
  durations,
  getPrice,
  mealCounts,
  mealsLabel,
  plans,
} from "@/lib/meals";
import { scrollToId, useRise } from "@/lib/motion";

type Props = {
  planId: string;
  meals: number;
  days: number;
  onPlanChange: (planId: string) => void;
  onPick: (meals: number, days: number) => void;
};

export function PriceTable({ planId, meals, days, onPlanChange, onPick }: Props) {
  const root = useRise<HTMLElement>();
  const plan = plans.find((p) => p.id === planId) ?? plans[0]!;

  return (
    <section
      id="prices"
      ref={root}
      className="mx-auto max-w-7xl scroll-mt-20 px-5 pt-20 sm:px-8 lg:pt-28"
    >
      <h2
        data-rise
        className="font-display text-3xl leading-snug font-extrabold sm:text-5xl sm:leading-snug"
      >
        الأسعار
      </h2>
      <p data-rise className="mt-3 max-w-xl text-lg text-muted-foreground">
        الأسعار بالريال، والرقم الصغير تكلفة اليوم الواحد. اضغط على السعر المناسب لك.
      </p>

      <div data-rise role="group" aria-label="الباقة" className="mt-8 flex flex-wrap gap-2.5">
        {plans.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === plan.id}
            onClick={() => onPlanChange(p.id)}
            className={`min-h-12 rounded-full px-5 font-display font-semibold transition-colors ${
              p.id === plan.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-primary/15"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <table
        data-rise
        className="mt-8 w-full table-fixed border-separate border-spacing-1.5 sm:border-spacing-2.5"
      >
        <caption className="sr-only">
          أسعار باقة {plan.name} بالريال حسب المدة وعدد الوجبات اليومية
        </caption>
        <thead>
          <tr className="font-display text-sm font-semibold text-muted-foreground sm:text-lg">
            <th scope="col" className="w-[22%] pb-2 text-start font-semibold">
              المدة
            </th>
            {mealCounts.map((m) => (
              <th key={m} scope="col" className="pb-2 font-semibold">
                {mealsLabel(m)}
                <span className="hidden sm:inline"> يومياً</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {durations.map((d) => (
            <tr key={d}>
              <th scope="row" className="text-start font-display text-base font-bold sm:text-xl">
                {daysLabel(d)}
              </th>
              {mealCounts.map((m) => {
                const total = getPrice(plan.id, m, d);
                const on = m === meals && d === days;
                return (
                  <td key={m} className="p-0">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => onPick(m, d)}
                      className={`w-full rounded-2xl px-1 py-3 text-center transition-colors sm:py-5 ${
                        on
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary hover:bg-primary/15"
                      }`}
                    >
                      <span className="block font-display text-xl font-extrabold sm:text-3xl">
                        {arabicNumber(total)}
                        <span className="sr-only"> ريال</span>
                      </span>
                      {d > 1 && (
                        <span
                          className={`mt-0.5 block text-xs sm:text-base ${on ? "text-primary-foreground/85" : "text-muted-foreground"}`}
                        >
                          {arabicNumber(Math.round(total / d))} لليوم
                        </span>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-5">
        <p aria-live="polite" className="text-lg text-muted-foreground">
          اختيارك: {plan.name}، {mealsLabel(meals)} يومياً، {daysLabel(days)}:{" "}
          <strong className="font-display text-2xl font-extrabold whitespace-nowrap text-foreground">
            {arabicNumber(getPrice(plan.id, meals, days))} ريال
          </strong>
        </p>
        <Button
          size="lg"
          onClick={() => scrollToId("pricing")}
          className="h-14 w-full rounded-full px-9 font-display text-lg font-bold sm:w-auto"
        >
          أكمل الاشتراك
        </Button>
      </div>
    </section>
  );
}
