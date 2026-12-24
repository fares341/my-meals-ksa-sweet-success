import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { ContourField } from "@/components/site/ContourField";
import { arabicNumber } from "@/lib/meals";
import { gsap, prefersMotion, scrollToId, useGSAP } from "@/lib/motion";
import {
  isOutOfZone,
  labelOf,
  neighborhoodSchedule,
  slotsForNeighborhood,
  timeSlots,
} from "@/lib/order";

const covered = neighborhoodSchedule.filter((n) => n.slots.length > 0).length;

type Props = { neighborhood: string; onNeighborhoodChange: (name: string) => void };

export function DeliveryCoverage({ neighborhood, onNeighborhoodChange }: Props) {
  const result = useRef<HTMLDivElement>(null);
  const slots = slotsForNeighborhood(neighborhood);

  useGSAP(
    () => {
      if (!neighborhood || !prefersMotion()) return;
      gsap.from(result.current!.children, {
        y: 24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: "power3.out",
      });
    },
    { dependencies: [neighborhood], scope: result, revertOnUpdate: true },
  );

  return (
    <section
      id="delivery"
      className="relative isolate scroll-mt-20 overflow-hidden bg-forest-dark py-24 text-primary-foreground lg:py-32"
    >
      <ContourField className="absolute inset-0 -z-10 h-full w-full" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 className="font-display text-4xl leading-snug font-extrabold sm:text-6xl sm:leading-snug">
          متى نصل إلى حيّك؟
        </h2>
        <p className="mt-3 text-lg text-primary-foreground/85 sm:text-xl">
          نغطي {arabicNumber(covered)} حياً وموقعاً في الطائف كل يوم عدا الجمعة.
        </p>

        <label htmlFor="coverage" className="sr-only">
          اختر حيّك
        </label>
        <select
          id="coverage"
          value={neighborhood}
          onChange={(e) => onNeighborhoodChange(e.target.value)}
          className="mt-9 h-16 w-full max-w-md rounded-2xl select-field bg-background px-5 font-display text-lg font-bold text-foreground"
        >
          <option value="">اختر حيّك</option>
          {neighborhoodSchedule.map((n) => (
            <option key={n.name} value={n.name}>
              {n.name}
            </option>
          ))}
        </select>

        <div aria-live="polite" className="mt-8 min-h-44">
          {!neighborhood ? (
            <div>
              <p className="text-lg text-primary-foreground/85">المواعيد حسب الحي</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-accent sm:text-4xl">
                من {timeSlots[0].label} حتى {timeSlots[timeSlots.length - 1]!.label}
              </p>
            </div>
          ) : isOutOfZone(neighborhood) ? (
            <div ref={result}>
              <p className="font-display text-2xl font-bold">لا نوصل إلى {neighborhood} حالياً.</p>
              <p className="mt-2 text-lg text-primary-foreground/85">
                إذا كان لديك عنوان في حي آخر مشمول، اختره من القائمة.
              </p>
            </div>
          ) : (
            <div ref={result}>
              <p className="text-lg text-primary-foreground/85">
                مواعيد التوصيل إلى {neighborhood}
              </p>
              <p className="mt-2 flex flex-wrap gap-x-10 gap-y-2 font-display text-3xl font-extrabold text-accent sm:text-4xl">
                {slots.map((s) => (
                  <span key={s}>{labelOf(timeSlots, s)}</span>
                ))}
              </p>
              <Button
                size="lg"
                onClick={() => scrollToId("prices")}
                className="mt-7 h-14 rounded-full bg-accent px-9 font-display text-lg font-bold text-accent-foreground hover:bg-accent/90"
              >
                شاهد الأسعار
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
