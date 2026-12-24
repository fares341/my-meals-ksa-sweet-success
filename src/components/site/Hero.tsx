import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { boxes, type BoxImage } from "@/lib/boxes";
import { gsap, MOTION_OK, scrollToId, useGSAP } from "@/lib/motion";

function Tray({ box, from, eager }: { box: BoxImage; from: string; eager?: boolean }) {
  return (
    <img
      src={box.src}
      alt=""
      width={box.width}
      height={box.height}
      fetchPriority={eager ? "high" : undefined}
      style={{ "--tray-from": from } as React.CSSProperties}
      className="tray-in box-shadow-tray h-auto w-full"
    />
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);

  // The two rows of boxes pass each other as the page scrolls.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const scrollTrigger = {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        };
        gsap.to("[data-lane='a']", { yPercent: -14, ease: "none", scrollTrigger });
        gsap.to("[data-lane='b']", { yPercent: 14, ease: "none", scrollTrigger });
      });
    },
    { scope: root },
  );

  return (
    <section
      id="home"
      ref={root}
      className="relative isolate overflow-hidden bg-forest-dark text-primary-foreground"
    >
      <div className="mx-auto grid max-w-7xl px-5 sm:px-8 lg:min-h-[min(46rem,calc(100svh-5rem))] lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <div className="relative z-10 pt-14 pb-4 sm:pt-20 lg:py-20">
          <h1 className="font-display text-[clamp(2.5rem,10.2vw,3.5rem)] leading-[1.5] font-extrabold lg:text-[clamp(3.4rem,5.1vw,5rem)]">
            وجبات صحية
            <br />
            تُحضّر <span className="text-accent">يومياً</span>
            <br />
            من أجلك
          </h1>
          <p className="mt-6 max-w-md text-lg text-balance leading-relaxed text-primary-foreground/80 sm:text-xl">
            اختر باقتك، ونوصل وجباتك موزونة بالجرام إلى بابك في الطائف.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button
              size="lg"
              onClick={() => scrollToId("plans")}
              className="h-14 rounded-full bg-accent px-9 font-display text-lg font-bold text-accent-foreground hover:bg-accent/90"
            >
              اختر باقتك
            </Button>
            <button
              type="button"
              onClick={() => scrollToId("calculator")}
              className="min-h-11 font-display text-base font-semibold underline decoration-primary-foreground/40 decoration-2 underline-offset-8 transition-colors hover:decoration-accent"
            >
              احسب سعراتك أولاً
            </button>
          </div>
        </div>

        <div className="relative -mx-5 h-80 sm:-mx-8 sm:h-[26rem] lg:absolute lg:inset-y-0 lg:left-0 lg:mx-0 lg:h-auto lg:w-[52%]">
          <div
            role="img"
            aria-label="علب وجبات جاهزة: دجاج مشوي وستيك وسلمون مع خضار وحبوب"
            className="absolute top-10 left-1/2 flex w-[36rem] origin-top -translate-x-1/2 rotate-[14deg] gap-5 sm:w-[46rem] lg:top-1/2 lg:w-[max(46rem,54vw)] lg:origin-center lg:-translate-x-[54%] lg:-translate-y-1/2 lg:gap-7"
          >
            <div data-lane="a" className="flex w-1/2 flex-col gap-5 lg:gap-7">
              <div className="hidden lg:block">
                <Tray box={boxes.salmon} from="9rem" />
              </div>
              <Tray box={boxes.peas} from="12rem" eager />
              <Tray box={boxes.potato} from="15rem" />
            </div>
            <div data-lane="b" className="flex w-1/2 flex-col gap-5 pt-16 lg:gap-7 lg:pt-24">
              <Tray box={boxes.zucchini} from="-14rem" />
              <Tray box={boxes.steak} from="-11rem" eager />
              <Tray box={boxes.peas} from="-8rem" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
