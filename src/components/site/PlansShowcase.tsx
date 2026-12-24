import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { planBox } from "@/lib/boxes";
import { arabicNumber, getPrice, plans } from "@/lib/meals";
import { gsap, prefersMotion, scrollToId, useGSAP, useRise } from "@/lib/motion";

const GRAMS_PER_DOT = 10;
const MAX_DOTS = 200 / GRAMS_PER_DOT;

type Props = { planId: string; onChoose: (planId: string) => void };

export function PlansShowcase({ planId, onChoose }: Props) {
  const root = useRise<HTMLElement>();
  const stage = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const plan = plans.find((p) => p.id === planId) ?? plans[0]!;
  const box = planBox[plan.id]!;

  // Swap the box and refill the gram dots when another plan is picked.
  useGSAP(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      if (!prefersMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .fromTo(
          "[data-box]",
          { x: -120, rotation: -16, opacity: 0 },
          { x: 0, rotation: -5, opacity: 1, duration: 0.7 },
        )
        .fromTo(
          "[data-dot='on']",
          { scale: 0 },
          { scale: 1, duration: 0.35, stagger: { amount: 0.45 }, clearProps: "transform" },
          0.08,
        );
    },
    { scope: stage, dependencies: [plan.id] },
  );

  const onKey = (e: React.KeyboardEvent, index: number) => {
    const step = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = plans[(index + step + plans.length) % plans.length]!;
    onChoose(next.id);
    document.getElementById(`plan-tab-${next.id}`)?.focus();
  };

  return (
    <section
      id="plans"
      ref={root}
      className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:py-28"
    >
      <h2
        data-rise
        className="max-w-2xl font-display text-3xl leading-snug font-extrabold sm:text-5xl sm:leading-snug"
      >
        خمس باقات، والفرق بينها بالجرام
      </h2>

      <div
        data-rise
        role="tablist"
        aria-label="الباقات الغذائية"
        className="mt-9 flex flex-wrap gap-2.5"
      >
        {plans.map((p, i) => (
          <button
            key={p.id}
            id={`plan-tab-${p.id}`}
            type="button"
            role="tab"
            aria-selected={p.id === plan.id}
            aria-controls="plan-panel"
            tabIndex={p.id === plan.id ? 0 : -1}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => onChoose(p.id)}
            className={`min-h-12 rounded-full px-5 font-display text-base font-semibold transition-colors ${
              p.id === plan.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-primary/15"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div
        ref={stage}
        id="plan-panel"
        role="tabpanel"
        aria-labelledby={`plan-tab-${plan.id}`}
        className="mt-10 grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16"
      >
        <div className="lg:order-1">
          <h3 className="font-display text-3xl font-extrabold text-primary sm:text-5xl">
            {plan.name}
            {plan.latin && (
              <span
                className="mr-3 inline-block font-sans text-lg font-medium text-muted-foreground"
                dir="ltr"
                lang="en"
              >
                {plan.latin}
              </span>
            )}
          </h3>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground">
            {plan.description}
          </p>

          <div className="mt-8 space-y-6">
            <Grams label="بروتين" grams={plan.protein} tone="protein" />
            <Grams label="كارب" grams={plan.carb} tone="carb" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            كل نقطة = {arabicNumber(GRAMS_PER_DOT)} جرامات
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button
              size="lg"
              onClick={() => scrollToId("prices")}
              className="h-14 rounded-full px-9 font-display text-lg font-bold"
            >
              شاهد أسعار الباقة
            </Button>
            <p className="text-base text-muted-foreground">
              وجبتان يومياً لمدة ٢٠ يوماً:{" "}
              <strong className="font-display text-lg font-bold text-foreground">
                {arabicNumber(getPrice(plan.id, 2, 20))} ريال
              </strong>
            </p>
          </div>
        </div>

        <div className="order-first grid aspect-[5/4] place-items-center rounded-[2.5rem] bg-secondary lg:order-2 lg:aspect-square">
          <img
            data-box
            src={box.src}
            alt={box.alt}
            width={box.width}
            height={box.height}
            loading="lazy"
            className="box-shadow-tray h-auto max-h-[82%] w-[80%] -rotate-[5deg] object-contain"
          />
        </div>
      </div>
    </section>
  );
}

function Grams({ label, grams, tone }: { label: string; grams: number; tone: "protein" | "carb" }) {
  const on = grams / GRAMS_PER_DOT;
  return (
    <div>
      <p className="flex items-baseline justify-between font-display font-semibold">
        <span>{label}</span>
        <span className="text-2xl font-extrabold">
          {grams ? `${arabicNumber(grams)} جرام` : "بدون كارب"}
        </span>
      </p>
      <div
        aria-hidden="true"
        className="mt-3 grid gap-1.5 sm:gap-2"
        style={{ gridTemplateColumns: `repeat(${MAX_DOTS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: MAX_DOTS }, (_, i) => (
          <span
            key={i}
            data-dot={i < on ? "on" : "off"}
            className={`aspect-square rounded-full ${
              i >= on ? "bg-border" : tone === "protein" ? "bg-primary" : "bg-accent"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
