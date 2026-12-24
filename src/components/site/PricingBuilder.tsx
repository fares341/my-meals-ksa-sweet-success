import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2, CreditCard, Loader2, X } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  arabicNumber,
  daysLabel,
  durations,
  getPrice,
  mealCounts,
  mealsLabel,
  plans,
} from "@/lib/meals";
import { validateCoupon, discountFor, type CouponResult } from "@/lib/coupons";
import {
  addDays,
  allowedWeeklyDays,
  computeEndDate,
  freeGiftLabel,
  isFriday,
  mealTypeOptions,
  isOutOfZone,
  neighborhoods,
  nextDeliveryDate,
  referralSources,
  saveDraft,
  todayLocal,
  slotsForNeighborhood,
  timeSlots,
  unavailableDeliveryDays,
  weekDays,
  weeklyDaysHint,
} from "@/lib/order";

const detailsSchema = z.object({
  full_name: z.string().trim().min(3, "الاسم قصير جداً").max(100, "الاسم طويل جداً"),
  whatsapp: z
    .string()
    .trim()
    .min(9, "رقم الواتساب غير صحيح")
    .max(20, "رقم الواتساب غير صحيح")
    .regex(/^[0-9+\s-]+$/, "رقم الواتساب غير صحيح"),
  email: z
    .string()
    .trim()
    .min(5, "يرجى إدخال البريد الإلكتروني")
    .max(100, "البريد الإلكتروني طويل جداً")
    .email("يرجى إدخال بريد إلكتروني صحيح"),
  address: z.string().trim().max(500, "العنوان طويل جداً").optional(),
  height_cm: z
    .string()
    .trim()
    .max(5)
    .refine((v) => !v || (Number(v) >= 80 && Number(v) <= 250), "الطول غير صحيح")
    .optional(),
  weight_kg: z
    .string()
    .trim()
    .max(5)
    .refine((v) => !v || (Number(v) >= 25 && Number(v) <= 350), "الوزن غير صحيح")
    .optional(),
  birth_date: z.string().trim().max(20).optional(),
  registration_source: z.string().trim().max(120).optional(),
  registration_source_other: z.string().trim().max(120).optional(),
});

type FieldErrors = Partial<Record<keyof z.infer<typeof detailsSchema>, string>>;

type Props = {
  planId: string;
  onPlanChange: (planId: string) => void;
  meals: number;
  onMealsChange: (meals: number) => void;
  days: number;
  onDaysChange: (days: number) => void;
  neighborhood: string;
  onNeighborhoodChange: (name: string) => void;
};

const today = () => todayLocal();
// No same-day booking: the earliest allowed start is tomorrow.
const tomorrow = () => addDays(today(), 1);

export function PricingBuilder({
  planId,
  onPlanChange,
  meals,
  onMealsChange: setMeals,
  days,
  onDaysChange: setDays,
  neighborhood,
  onNeighborhoodChange: setNeighborhood,
}: Props) {
  const navigate = useNavigate();
  const [mealTypes, setMealTypes] = useState<string[]>(["lunch", "dinner"]);
  const [deliveryDays, setDeliveryDays] = useState<string[]>(["sun", "mon", "tue", "wed", "thu"]);
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [startDate, setStartDate] = useState<string>(tomorrow());
  const [wantsSalad, setWantsSalad] = useState(true);
  const [form, setForm] = useState({
    full_name: "",
    whatsapp: "",
    email: "",
    address: "",
    height_cm: "",
    weight_kg: "",
    birth_date: "",
    registration_source: "",
    registration_source_other: "",
  });
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<CouponResult | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const plan = plans.find((p) => p.id === planId) ?? plans[0]!;
  const price = useMemo(() => getPrice(plan.id, meals, days), [plan.id, meals, days]);
  const discount = coupon ? discountFor(coupon.discount_type, coupon.discount_value, price) : 0;
  const total = Math.max(price - discount, 0);
  const perDay = days > 0 ? Math.round(total / days) : 0;
  const endDate = useMemo(
    () => computeEndDate(startDate, days, deliveryDays),
    [startDate, days, deliveryDays],
  );
  const gift = freeGiftLabel(meals, wantsSalad);
  const allowedDays = allowedWeeklyDays(days);
  const maxDays = Math.max(...allowedDays);
  const daysRuleOk = allowedDays.includes(deliveryDays.length);
  const availableSlots = useMemo(
    () => timeSlots.filter((t) => slotsForNeighborhood(neighborhood).includes(t.id)),
    [neighborhood],
  );
  const outOfZone = neighborhood !== "" && isOutOfZone(neighborhood);

  useEffect(() => {
    setTimeSlot((prev) =>
      availableSlots.some((t) => t.id === prev) ? prev : (availableSlots[0]?.id ?? ""),
    );
  }, [availableSlots]);

  useEffect(() => {
    setMealTypes((prev) =>
      prev.length === meals ? prev : mealTypeOptions.slice(0, meals).map((m) => m.id),
    );
  }, [meals]);

  // Keep the selected delivery days within the rules of the chosen duration.
  useEffect(() => {
    setDeliveryDays((prev) => (prev.length > maxDays ? prev.slice(0, maxDays) : prev));
  }, [maxDays]);

  // Fridays and unselected weekdays can't be a start date.
  useEffect(() => {
    setStartDate((prev) => {
      const next = nextDeliveryDate(prev, deliveryDays);
      return next && next !== prev ? next : prev;
    });
  }, [deliveryDays]);

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const toggleDeliveryDay = (id: string) => {
    if (deliveryDays.includes(id)) {
      setDeliveryDays(deliveryDays.filter((d) => d !== id));
      return;
    }
    if (deliveryDays.length >= maxDays) {
      toast.error(arabicNumber(weeklyDaysHint(days)));
      return;
    }
    setDeliveryDays([...deliveryDays, id]);
  };

  const applyCoupon = async () => {
    setCheckingCoupon(true);
    setCouponError(null);
    const res = await validateCoupon(couponInput, price);
    setCheckingCoupon(false);
    if (!res.ok) {
      setCoupon(null);
      setCouponError(res.error);
      return;
    }
    setCoupon(res.coupon);
    setCouponInput(res.coupon.code);
    toast.success("تم تطبيق كود الخصم بنجاح!");
  };

  const clearCoupon = () => {
    setCoupon(null);
    setCouponInput("");
    setCouponError(null);
  };

  const proceed = () => {
    if (mealTypes.length !== meals) {
      toast.error(`اختر ${arabicNumber(meals)} نوع وجبة بحسب عدد الوجبات اليومية`);
      return;
    }
    if (!neighborhood) {
      toast.error("اختر حي التوصيل");
      document.getElementById("neighborhood")?.focus();
      return;
    }
    if (outOfZone) {
      toast.error("نعتذر، هذا الحي خارج نطاق التوصيل حالياً");
      return;
    }
    if (!timeSlot) {
      toast.error("اختر موعد التوصيل");
      return;
    }
    if (!daysRuleOk) {
      toast.error(arabicNumber(weeklyDaysHint(days)));
      return;
    }
    if (startDate < tomorrow()) {
      toast.error("تاريخ البداية يجب أن يكون من الغد على الأقل (لا يوجد حجز في نفس اليوم)");
      return;
    }
    if (isFriday(startDate)) {
      toast.error("لا يوجد توصيل يوم الجمعة، اختر تاريخ بداية آخر");
      return;
    }
    const parsed = detailsSchema.safeParse(form);
    if (!parsed.success) {
      const found: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        found[issue.path[0] as keyof FieldErrors] ??= issue.message;
      }
      setErrors(found);
      toast.error(parsed.error.issues[0]?.message ?? "تحقق من البيانات");
      document.getElementById(Object.keys(found)[0] ?? "")?.focus();
      return;
    }
    setErrors({});

    saveDraft({
      plan_id: plan.id,
      plan_name: plan.name,
      meals_per_day: meals,
      duration_days: days,
      total_price: total,
      subtotal_price: price,
      coupon_code: coupon?.code ?? "",
      discount_amount: discount,
      meal_types: mealTypes,
      delivery_days: deliveryDays,
      neighborhood,
      time_slot: timeSlot,
      start_date: startDate,
      end_date: endDate,
      full_name: parsed.data.full_name,
      whatsapp: parsed.data.whatsapp,
      email: parsed.data.email,
      address: parsed.data.address ?? "",
      height_cm: parsed.data.height_cm ?? "",
      weight_kg: parsed.data.weight_kg ?? "",
      birth_date: parsed.data.birth_date ?? "",
      registration_source:
        parsed.data.registration_source === "other" && parsed.data.registration_source_other
          ? `أخرى: ${parsed.data.registration_source_other}`
          : parsed.data.registration_source
            ? (referralSources.find((r) => r.id === parsed.data.registration_source)?.label ??
              parsed.data.registration_source)
            : undefined,
      free_gift: gift,
    });
    navigate({ to: "/checkout" });
  };

  return (
    <section id="pricing" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-20 sm:px-8 lg:py-28">
      <h2 className="font-display text-3xl leading-snug font-extrabold sm:text-5xl sm:leading-snug">
        أكمل اشتراكك
      </h2>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">
        راجع اختياراتك، وحدد الحي والموعد، ثم أدخل بياناتك وانتقل للدفع.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-[2rem] border border-border bg-card p-5 sm:p-9 [&_input:not([type=checkbox])]:h-12 [&_input:not([type=checkbox])]:text-base [&_label]:text-base [&_select]:text-base [&_textarea]:text-base">
          <Group title="نوع الباقة">
            <div className="grid gap-3 sm:grid-cols-2">
              {plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p.id === plan.id}
                  onClick={() => onPlanChange(p.id)}
                  className={`rounded-2xl border p-4 text-right transition-all ${
                    p.id === plan.id
                      ? "border-primary bg-secondary"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <span className="block font-display text-lg font-bold">{p.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    بروتين {arabicNumber(p.protein)} جرام · كارب {arabicNumber(p.carb)} جرام
                  </span>
                </button>
              ))}
            </div>
          </Group>

          <Group title="عدد الوجبات اليومية">
            <div className="grid grid-cols-3 gap-3">
              {mealCounts.map((m) => (
                <Chip key={m} active={m === meals} onClick={() => setMeals(m)}>
                  {m === 1 ? "وجبة" : mealsLabel(m)}
                </Chip>
              ))}
            </div>
          </Group>

          <Group title={`أنواع الوجبات (اختر ${arabicNumber(meals)})`}>
            <div className="grid grid-cols-3 gap-3">
              {mealTypeOptions.map((m) => (
                <Chip
                  key={m.id}
                  active={mealTypes.includes(m.id)}
                  onClick={() => setMealTypes(toggle(mealTypes, m.id))}
                >
                  {m.label}
                </Chip>
              ))}
            </div>
          </Group>

          <Group title="مدة الاشتراك">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {durations.map((d) => (
                <Chip key={d} active={d === days} onClick={() => setDays(d)}>
                  {daysLabel(d)}
                </Chip>
              ))}
            </div>
          </Group>

          <Group title="أيام التوصيل">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {weekDays.map((d) => (
                <Chip
                  key={d.id}
                  active={deliveryDays.includes(d.id)}
                  disabled={unavailableDeliveryDays.includes(d.id)}
                  onClick={() => toggleDeliveryDay(d.id)}
                >
                  {d.label}
                </Chip>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {arabicNumber(weeklyDaysHint(days))} لا يوجد توصيل يوم الجمعة.
            </p>
            {!daysRuleOk ? (
              <p className="mt-2 text-xs font-bold text-destructive">
                عدد الأيام المختارة ({arabicNumber(deliveryDays.length)}) لا يطابق شرط الباقة.
              </p>
            ) : null}
          </Group>

          <Group title="الهدايا المجانية">
            <div className="rounded-2xl border border-border bg-secondary/40 p-4">
              <p className="font-display font-bold text-primary">
                {meals >= 3 ? "اشتراكك يشمل: سلطة + سناك هدية" : "اشتراكك يشمل: سلطة هدية"}
              </p>
              <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--color-primary)]"
                  checked={!wantsSalad}
                  onChange={(e) => setWantsSalad(!e.target.checked)}
                />
                لا أريد السلطة المجانية
              </label>
            </div>
          </Group>

          <Group title="حي التوصيل في الطائف">
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                id="neighborhood"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="select-field h-12 rounded-2xl border border-border bg-background px-4 font-display font-bold"
                aria-label="حي التوصيل"
              >
                <option value="">اختر الحي</option>
                {neighborhoods.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                disabled={outOfZone || !neighborhood}
                className="select-field h-12 rounded-2xl border border-border bg-background px-4 font-display font-bold disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
                aria-label="موعد التوصيل"
              >
                {!neighborhood ? (
                  <option value="">اختر الحي لتظهر المواعيد</option>
                ) : outOfZone ? (
                  <option value="">خارج التغطية</option>
                ) : (
                  availableSlots.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))
                )}
              </select>
            </div>
            {outOfZone ? (
              <p className="mt-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-3 text-sm font-bold text-destructive">
                نعتذر، هذا الحي خارج نطاق التوصيل حالياً
              </p>
            ) : neighborhood ? (
              <p className="mt-3 text-sm text-muted-foreground">
                مواعيد التوصيل المتاحة لحي {neighborhood}:{" "}
                {availableSlots.map((t) => t.label).join(" · ")}
              </p>
            ) : null}
          </Group>

          <Group title="تاريخ البداية والنهاية">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="start_date">تاريخ البداية</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={startDate}
                  min={tomorrow()}
                  onChange={(e) => {
                    const picked = e.target.value || tomorrow();
                    // Guard against same-day / past dates, Fridays and unselected weekdays.
                    const safe = picked < tomorrow() ? tomorrow() : picked;
                    setStartDate(nextDeliveryDate(safe, deliveryDays));
                  }}
                />
                <p className="text-sm text-muted-foreground">
                  يتم اختيار أول يوم توصيل متاح تلقائياً (بدون الجمعة).
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">تاريخ آخر يوم توصيل (نهاية الاشتراك)</Label>
                <Input
                  id="end_date"
                  dir="ltr"
                  value={endDate}
                  readOnly
                  className="bg-muted font-semibold"
                />
                <p className="text-sm text-muted-foreground">
                  {daysLabel(days)} توصيل فعلي بحسب أيامك المختارة (لا تُحتسب الجمعة أو أيام
                  الراحة).
                </p>
              </div>
            </div>
          </Group>

          <Group title="بياناتك الشخصية">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="full_name">الاسم الكامل</Label>
                <Input
                  id="full_name"
                  aria-invalid={!!errors.full_name}
                  aria-describedby={errors.full_name ? "full_name-error" : undefined}
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  maxLength={100}
                />
                <FieldError id="full_name" message={errors.full_name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp">رقم الجوال / الواتساب</Label>
                <Input
                  id="whatsapp"
                  aria-invalid={!!errors.whatsapp}
                  aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined}
                  inputMode="tel"
                  dir="ltr"
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  maxLength={20}
                  placeholder="05xxxxxxxx"
                />
                <FieldError id="whatsapp" message={errors.whatsapp} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  type="email"
                  inputMode="email"
                  dir="ltr"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  maxLength={100}
                  placeholder="name@example.com"
                />
                <FieldError id="email" message={errors.email} />
                <p className="text-sm text-muted-foreground">
                  مطلوب لإصدار فاتورة الدفع وتأكيد الاشتراك عبر البريد.
                </p>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address">العنوان التفصيلي</Label>
                <span className="ms-2 text-sm text-muted-foreground">(اختياري)</span>
                <Textarea
                  id="address"
                  rows={3}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  maxLength={500}
                  placeholder="الحي، الشارع، رقم المبنى، أقرب معلم"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height_cm">الطول (سم)</Label>
                <span className="ms-2 text-sm text-muted-foreground">(اختياري)</span>
                <Input
                  id="height_cm"
                  aria-invalid={!!errors.height_cm}
                  aria-describedby={errors.height_cm ? "height_cm-error" : undefined}
                  inputMode="numeric"
                  dir="ltr"
                  value={form.height_cm}
                  onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
                  maxLength={5}
                  placeholder="170"
                />
                <FieldError id="height_cm" message={errors.height_cm} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight_kg">الوزن (كجم)</Label>
                <span className="ms-2 text-sm text-muted-foreground">(اختياري)</span>
                <Input
                  id="weight_kg"
                  aria-invalid={!!errors.weight_kg}
                  aria-describedby={errors.weight_kg ? "weight_kg-error" : undefined}
                  inputMode="numeric"
                  dir="ltr"
                  value={form.weight_kg}
                  onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                  maxLength={5}
                  placeholder="70"
                />
                <FieldError id="weight_kg" message={errors.weight_kg} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="birth_date">تاريخ الميلاد</Label>
                <span className="ms-2 text-sm text-muted-foreground">(اختياري)</span>
                <Input
                  id="birth_date"
                  type="date"
                  dir="ltr"
                  value={form.birth_date}
                  onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="registration_source">من أين عرفت ماي ميلز؟</Label>
                <span className="ms-2 text-sm text-muted-foreground">(اختياري)</span>
                <select
                  id="registration_source"
                  value={form.registration_source}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      registration_source: e.target.value,
                      registration_source_other:
                        e.target.value === "other" ? form.registration_source_other : "",
                    })
                  }
                  className="select-field h-12 w-full rounded-2xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">اختر من القائمة...</option>
                  {referralSources.map((src) => (
                    <option key={src.id} value={src.id}>
                      {src.label}
                    </option>
                  ))}
                </select>
                {form.registration_source === "other" && (
                  <Input
                    id="registration_source_other"
                    value={form.registration_source_other}
                    onChange={(e) =>
                      setForm({ ...form, registration_source_other: e.target.value })
                    }
                    maxLength={100}
                    placeholder="اكتب كيف وصلت إلينا..."
                    className="mt-2"
                  />
                )}
              </div>
            </div>
          </Group>
        </div>

        <aside className="h-fit rounded-[2rem] bg-primary p-7 text-primary-foreground sm:p-9 lg:sticky lg:top-28">
          <p className="text-sm text-primary-foreground/70">إجمالي اشتراكك</p>
          <p className="mt-2 font-display text-5xl font-black text-accent">
            {arabicNumber(total)}
            <span className="ms-2 font-sans text-lg font-medium text-primary-foreground/80">
              ريال
            </span>
          </p>
          {discount > 0 ? (
            <p className="mt-1 text-sm text-primary-foreground/60 line-through">
              {arabicNumber(price)} ريال
            </p>
          ) : null}

          <div className="mt-6 rounded-2xl bg-primary-foreground/10 p-4">
            <Label htmlFor="promo" className="text-xs text-primary-foreground/80">
              كود الخصم
            </Label>
            <div className="mt-2 flex gap-2">
              <Input
                id="promo"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="أدخل الكود"
                disabled={!!coupon}
                className="h-11 rounded-xl border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/50"
              />
              {coupon ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={clearCoupon}
                  className="h-11 rounded-xl font-display font-bold"
                >
                  <X className="size-4" />
                  إزالة
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={applyCoupon}
                  disabled={checkingCoupon}
                  className="h-11 rounded-xl font-display font-bold"
                >
                  {checkingCoupon ? <Loader2 className="size-4 animate-spin" /> : null}
                  تطبيق
                </Button>
              )}
            </div>
            {coupon ? (
              <p className="mt-2 flex items-center gap-2 text-xs font-bold text-accent">
                <CheckCircle2 className="size-4" />
                تم تطبيق كود الخصم بنجاح!
              </p>
            ) : null}
            {couponError ? (
              <p className="mt-2 text-xs font-bold text-accent">{couponError}</p>
            ) : null}
          </div>

          <ul className="mt-7 space-y-3 text-sm">
            <Row label="الباقة" value={plan.name} />
            <Row label="الوجبات اليومية" value={`${arabicNumber(meals)}`} />
            <Row label="المدة" value={daysLabel(days)} />
            <Row label="الحي" value={neighborhood || "لم يُحدد"} />
            <Row label="أيام التوصيل" value={`${arabicNumber(deliveryDays.length)} في الأسبوع`} />
            <Row label="الهدية المجانية" value={gift || "بدون هدية"} />
            {discount > 0 ? (
              <>
                <Row label="قيمة الاشتراك" value={`${arabicNumber(price)} ريال`} />
                <Row label="قيمة الخصم" value={`- ${arabicNumber(discount)} ريال`} />
              </>
            ) : null}
            <Row label="التكلفة اليومية" value={`${arabicNumber(perDay)} ريال`} />
          </ul>

          <Button
            size="lg"
            onClick={proceed}
            className="mt-8 h-14 w-full rounded-full bg-accent font-display text-lg font-bold text-accent-foreground hover:bg-accent/90"
          >
            <CreditCard className="size-5" />
            المتابعة إلى الدفع
          </Button>
          <p className="mt-3 text-center text-xs text-primary-foreground/75">
            التوصيل داخل مدينة الطائف
          </p>
        </aside>
      </div>
    </section>
  );
}

function FieldError({ id, message }: { id: string; message?: string | undefined }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} className="text-sm font-bold text-destructive">
      {message}
    </p>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8 text-right last:mb-0">
      <h3 className="mb-4 font-display text-lg font-bold">{title}</h3>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
  disabled,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={disabled}
      aria-disabled={disabled}
      className={`min-h-12 rounded-2xl border px-2 py-3 font-display sm:px-4 font-bold transition-all ${
        disabled ? "cursor-not-allowed border-border bg-muted text-muted-foreground opacity-60" : ""
      } ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border hover:border-primary/40"
      }`}
    >
      {children}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between gap-4 border-b border-primary-foreground/10 pb-2">
      <span className="text-primary-foreground/70">{label}</span>
      <span className="text-end font-display font-bold">{value}</span>
    </li>
  );
}
