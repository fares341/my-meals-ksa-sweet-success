import { useRef } from "react";
import { boxes } from "@/lib/boxes";
import { gsap, MOTION_OK, useGSAP } from "@/lib/motion";

const steps = [
  { title: "اختر الباقة", text: "حدد النظام الغذائي المناسب لهدفك من بين خمس باقات." },
  { title: "حدد وجباتك", text: "اختر عدد الوجبات اليومية ومدة الاشتراك وموعد التوصيل لحيّك." },
  { title: "استلم وجبتك", text: "نحضّرها طازجة كل صباح ونوصلها إليك في الموعد." },
];

export function HowItWorks() {
  const root = useRef<HTMLElement>(null);

  // A box travels along the line, right to left on wide screens and down on phones.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          wide: `(min-width: 768px) and ${MOTION_OK}`,
          narrow: `(max-width: 767px) and ${MOTION_OK}`,
        },
        (ctx) => {
          const wide = !!ctx.conditions?.["wide"];
          const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
          const box = root.current!.querySelector<HTMLElement>("[data-rider]")!;
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: track,
              start: wide ? "top 80%" : "top 65%",
              end: wide ? "bottom 40%" : "bottom 55%",
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });
          if (wide) {
            tl.to(box, { x: () => -(track.offsetWidth - box.offsetWidth) }, 0).from(
              "[data-line]",
              { scaleX: 0, transformOrigin: "right center" },
              0,
            );
          } else {
            tl.to(box, { y: () => track.offsetHeight - box.offsetHeight }, 0).from(
              "[data-line]",
              { scaleY: 0, transformOrigin: "center top" },
              0,
            );
          }
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="bg-secondary py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 className="font-display text-3xl font-extrabold sm:text-4xl">كيف يعمل الاشتراك؟</h2>

        <div className="relative mt-12 md:pt-32">
          <div
            data-track
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-20 md:inset-x-0 md:top-0 md:bottom-auto md:h-24 md:w-auto"
          >
            <span className="absolute inset-y-0 right-10 w-0.5 bg-primary/20 md:inset-x-0 md:inset-y-auto md:top-1/2 md:h-0.5 md:w-auto" />
            <span
              data-line
              className="absolute inset-y-0 right-10 w-0.5 bg-primary md:inset-x-0 md:inset-y-auto md:top-1/2 md:h-0.5 md:w-auto"
            />
            <img
              data-rider
              src={boxes.peas.src}
              alt=""
              width={720}
              height={560}
              loading="lazy"
              className="absolute top-0 right-0 h-auto w-20 drop-shadow-lg md:w-[7.7rem]"
            />
          </div>

          <ol className="grid gap-14 ps-28 md:grid-cols-3 md:gap-10 md:ps-0">
            {steps.map((s) => (
              <li key={s.title}>
                <h3 className="font-display text-2xl font-bold text-primary">{s.title}</h3>
                <p className="mt-2 max-w-xs text-lg leading-relaxed text-muted-foreground">
                  {s.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
