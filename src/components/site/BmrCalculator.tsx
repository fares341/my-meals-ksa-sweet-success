import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { arabicNumber, plans } from "@/lib/meals";
import { gsap, prefersMotion, scrollToId } from "@/lib/motion";

type Goal = "loss" | "maintain" | "muscle" | "extreme";

const goals: { value: Goal; label: string; factor: number; planId: string }[] = [
  { value: "loss", label: "خسارة الوزن", factor: -0.2, planId: "lowcarb" },
  { value: "maintain", label: "المحافظة على الوزن", factor: 0, planId: "lifestyle" },
  { value: "muscle", label: "بناء العضلات", factor: 0.15, planId: "bulking" },
  { value: "extreme", label: "حرق دهون مكثّف", factor: -0.35, planId: "keto" },
];

function estimate(gender: string, age: number, height: number, weight: number, goal: Goal) {
  const bmr = 10 * weight + 6.25 * height - 5 * age + (gender === "male" ? 5 : -161);
  const tdee = bmr * 1.45;
  const selected = goals.find((g) => g.value === goal)!;
  const wanted = tdee * (1 + selected.factor);
  // Never suggest a deficit below the usual unsupervised minimum.
  const floor = Math.min(gender === "male" ? 1500 : 1200, tdee);
  const target = Math.max(wanted, floor);
  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    target: Math.round(target),
    raised: wanted < floor,
    protein: Math.round((target * 0.35) / 4),
    carb: Math.round((target * 0.4) / 4),
    fat: Math.round((target * 0.25) / 9),
    plan: plans.find((p) => p.id === selected.planId)!,
  };
}

export function BmrCalculator({ onSuggest }: { onSuggest: (planId: string) => void }) {
  const [gender, setGender] = useState("male");
  const [age, setAge] = useState(28);
  const [height, setHeight] = useState(175);
  const [weight, setWeight] = useState(80);
  const [goal, setGoal] = useState<Goal>("loss");
  const r = estimate(gender, age, height, weight, goal);

  return (
    <section id="calculator" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:py-28">
      <h2 className="font-display text-3xl leading-snug font-extrabold sm:text-5xl sm:leading-snug">
        كم سعرة تحتاج في اليوم؟
      </h2>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        حرّك القيم لتناسبك، والنتيجة تتغيّر معك مباشرة.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-7">
          <Choice
            legend="الجنس"
            value={gender}
            onChange={setGender}
            options={[
              { value: "male", label: "ذكر" },
              { value: "female", label: "أنثى" },
            ]}
          />
          <Range
            id="age"
            label="العمر"
            unit="سنة"
            value={age}
            onChange={setAge}
            min={18}
            max={80}
          />
          <Range
            id="height"
            label="الطول"
            unit="سم"
            value={height}
            onChange={setHeight}
            min={140}
            max={210}
          />
          <Range
            id="weight"
            label="الوزن"
            unit="كجم"
            value={weight}
            onChange={setWeight}
            min={40}
            max={180}
          />
          <Choice legend="هدفك" value={goal} onChange={(v) => setGoal(v as Goal)} options={goals} />
        </div>

        <div className="flex flex-col rounded-[2.5rem] bg-primary p-7 text-primary-foreground sm:p-10">
          <p className="text-lg text-primary-foreground/80">سعراتك اليومية المستهدفة</p>
          <p className="mt-1 font-display text-6xl leading-tight font-extrabold text-accent sm:text-7xl sm:leading-tight">
            <Count value={r.target} />
          </p>
          <p className="mt-2 text-primary-foreground/80">
            جسمك يحرق نحو {arabicNumber(r.tdee)} سعرة يومياً، منها {arabicNumber(r.bmr)} في الراحة.
          </p>
          {r.raised && (
            <p role="status" className="mt-3 font-bold text-accent">
              رفعنا الهدف إلى حد أدنى آمن. النزول عنه يحتاج متابعة مختص.
            </p>
          )}

          <div className="mt-8">
            <div aria-hidden="true" className="flex h-4 gap-1 overflow-hidden rounded-full">
              <span className="w-[35%] bg-primary-foreground" />
              <span className="w-[40%] bg-accent" />
              <span className="w-[25%] bg-primary-foreground/40" />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3">
              <Macro label="بروتين" value={r.protein} dot="bg-primary-foreground" />
              <Macro label="كارب" value={r.carb} dot="bg-accent" />
              <Macro label="دهون" value={r.fat} dot="bg-primary-foreground/40" />
            </dl>
          </div>

          <div className="mt-8 border-t border-primary-foreground/20 pt-7">
            <p className="text-primary-foreground/80">الباقة الأقرب لهدفك</p>
            <p aria-live="polite" className="mt-1 font-display text-3xl font-extrabold">
              {r.plan.name}
            </p>
            <Button
              size="lg"
              className="mt-5 h-14 w-full rounded-full bg-accent font-display text-lg font-bold text-accent-foreground hover:bg-accent/90"
              onClick={() => {
                onSuggest(r.plan.id);
                scrollToId("prices");
              }}
            >
              اختر هذه الباقة
            </Button>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-primary-foreground/75">
            تقدير بمعادلة ميفلين - سانت جيور لبالغ متوسط النشاط، ولا يغني عن استشارة طبيب أو أخصائي
            تغذية.
          </p>
        </div>
      </div>
    </section>
  );
}

function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const write = () => (el.textContent = arabicNumber(Math.round(shown.current)));
    if (!prefersMotion()) {
      shown.current = value;
      write();
      return;
    }
    const tween = gsap.to(shown, {
      current: value,
      duration: 0.5,
      ease: "power2.out",
      onUpdate: write,
    });
    return () => {
      tween.kill();
    };
  }, [value]);
  // React never rewrites this text after the first render; the effect above owns it.
  const [initial] = useState(() => arabicNumber(value));
  return <span ref={ref}>{initial}</span>;
}

function Macro({ label, value, dot }: { label: string; value: number; dot: string }) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-primary-foreground/80">
        <span aria-hidden="true" className={`size-2.5 rounded-full ${dot}`} />
        {label}
      </dt>
      <dd className="mt-0.5 font-display text-xl font-bold">{arabicNumber(value)} جم</dd>
    </div>
  );
}

function Range(props: {
  id: string;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label htmlFor={props.id} className="flex items-baseline justify-between">
        <span className="font-display text-lg font-semibold">{props.label}</span>
        <span className="text-muted-foreground">
          <strong className="font-display text-2xl font-extrabold text-foreground">
            {arabicNumber(props.value)}
          </strong>{" "}
          {props.unit}
        </span>
      </label>
      <input
        id={props.id}
        type="range"
        className="field-range"
        min={props.min}
        max={props.max}
        value={props.value}
        aria-valuetext={`${props.value} ${props.unit}`}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </div>
  );
}

function Choice(props: {
  legend: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <fieldset>
      <legend className="font-display text-lg font-semibold">{props.legend}</legend>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {props.options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === props.value}
            onClick={() => props.onChange(o.value)}
            className={`min-h-12 rounded-2xl px-3 font-display font-semibold transition-colors ${
              o.value === props.value
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-primary/15"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
