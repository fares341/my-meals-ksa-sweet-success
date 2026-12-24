import heroImage from "@/assets/hero-meals.jpg";
import { useRise } from "@/lib/motion";

const features = [
  {
    title: "موزونة بالجرام",
    text: "بروتين وكارب محددان لكل باقة، فتعرف ما في علبتك قبل أن تفتحها.",
  },
  {
    title: "طهاة متخصصون",
    text: "فريق مطبخ محترف يحضّر أطباقك كل يوم بمعايير صحية عالية.",
  },
  {
    title: "اشتراك مرن",
    text: "من يوم واحد حتى ٢٤ يوماً، وتختار أيام التوصيل وعدد الوجبات بنفسك.",
  },
  {
    title: "سلطة هدية",
    text: "مع كل اشتراك، ومعها سناك هدية إذا اخترت ٣ وجبات يومياً.",
  },
];

export function Features() {
  const root = useRise<HTMLElement>();
  return (
    <section
      id="features"
      ref={root}
      className="mx-auto grid max-w-7xl scroll-mt-20 gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20 lg:py-28"
    >
      <div>
        <h2
          data-rise
          className="max-w-lg font-display text-3xl leading-snug font-extrabold sm:text-4xl sm:leading-snug"
        >
          تلتزم بنظامك بدون طبخ ولا حساب
        </h2>
        <dl className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} data-rise>
              <dt className="font-display text-xl font-bold text-primary">{f.title}</dt>
              <dd className="mt-2 text-lg leading-relaxed text-muted-foreground">{f.text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <img
        data-rise
        src={heroImage}
        alt="خمس علب وجبات مفتوحة فيها دجاج مشوي وحبوب وخضار"
        width={1200}
        height={1200}
        loading="lazy"
        className="aspect-[4/3] w-full rounded-[2.5rem] object-cover lg:aspect-[4/5]"
      />
    </section>
  );
}
