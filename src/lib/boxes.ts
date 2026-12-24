import peas from "@/assets/boxes/peas.webp";
import potato from "@/assets/boxes/potato.webp";
import salmon from "@/assets/boxes/salmon.webp";
import steak from "@/assets/boxes/steak.webp";
import zucchini from "@/assets/boxes/zucchini.webp";

export type BoxImage = { src: string; width: number; height: number; alt: string };

export const boxes = {
  peas: {
    src: peas,
    width: 720,
    height: 560,
    alt: "علبة دجاج مشوي مع حبوب وبازلاء خضراء وملفوف بنفسجي",
  },
  zucchini: {
    src: zucchini,
    width: 720,
    height: 560,
    alt: "علبة دجاج مشوي مع كوسا وبروكلي",
  },
  potato: {
    src: potato,
    width: 560,
    height: 505,
    alt: "علبة دجاج مشوي مع بطاطا حلوة وبروكلي",
  },
  steak: {
    src: steak,
    width: 760,
    height: 570,
    alt: "علبة ستيك مع أرز وبطاطا حلوة",
  },
  salmon: {
    src: salmon,
    width: 700,
    height: 650,
    alt: "علبة سلمون مشوي مع أفوكادو وبروكلي بدون أرز",
  },
} satisfies Record<string, BoxImage>;

export const planBox: Record<string, BoxImage> = {
  lifestyle: boxes.peas,
  lowcarb: boxes.zucchini,
  bulking: boxes.steak,
  cutting: boxes.potato,
  keto: boxes.salmon,
};
