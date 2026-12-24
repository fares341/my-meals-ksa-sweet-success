import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Hero } from "@/components/site/Hero";
import { Features } from "@/components/site/Features";
import { BmrCalculator } from "@/components/site/BmrCalculator";
import { PlansShowcase } from "@/components/site/PlansShowcase";
import { HowItWorks } from "@/components/site/HowItWorks";
import { DeliveryCoverage } from "@/components/site/DeliveryCoverage";
import { PriceTable } from "@/components/site/PriceTable";
import { PricingBuilder } from "@/components/site/PricingBuilder";
import { Faq } from "@/components/site/Faq";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SplashScreen } from "@/components/site/SplashScreen";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "وجباتي - وجبات صحية بسعرات محسوبة في الطائف" },
      {
        name: "description",
        content:
          "اشترك في وجبات صحية تُحضَّر يومياً في الطائف: سعرات محسوبة، خمس باقات غذائية، وتوصيل يومي إلى بابك.",
      },
      { property: "og:title", content: "وجباتي - وجبات صحية بسعرات محسوبة في الطائف" },
      {
        property: "og:description",
        content:
          "خمس باقات غذائية، حاسبة سعرات ذكية، وأسعار مرنة تبدأ من ٣٠ ريال لليوم مع توصيل يومي في الطائف.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://mymealsksa.com/" },
      { property: "og:image", content: "https://mymealsksa.com/og-meals.jpg" },
      { name: "twitter:image", content: "https://mymealsksa.com/og-meals.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  // One order in progress, shared by every section that can change it.
  const [planId, setPlanId] = useState("lowcarb");
  const [meals, setMeals] = useState(2);
  const [days, setDays] = useState(20);
  const [neighborhood, setNeighborhood] = useState("");

  const pick = useCallback((nextMeals: number, nextDays: number) => {
    setMeals(nextMeals);
    setDays(nextDays);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SplashScreen />
      <SiteHeader />
      <main>
        <Hero />
        <PlansShowcase planId={planId} onChoose={setPlanId} />
        <HowItWorks />
        <BmrCalculator onSuggest={setPlanId} />
        <DeliveryCoverage neighborhood={neighborhood} onNeighborhoodChange={setNeighborhood} />
        <Features />
        <PriceTable
          planId={planId}
          meals={meals}
          days={days}
          onPlanChange={setPlanId}
          onPick={pick}
        />
        <PricingBuilder
          planId={planId}
          onPlanChange={setPlanId}
          meals={meals}
          onMealsChange={setMeals}
          days={days}
          onDaysChange={setDays}
          neighborhood={neighborhood}
          onNeighborhoodChange={setNeighborhood}
        />
        <Faq />
      </main>
      <SiteFooter invite />
      <WhatsAppFab />
      <Toaster position="top-center" />
    </div>
  );
}
