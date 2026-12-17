import type { SampleDish } from "../types/recipe";

export const HERO_IMAGE_URL =
  "/src/assets/images/hero_kitchen_table_1797499121941.jpg";

export const SAMPLE_DISHES: SampleDish[] = [
  {
    id: "sample-penne",
    title: "Spicy Penne Arrabbiata",
    cuisine: "Italian",
    prepLabel: "15 mins",
    description:
      "Al dente penne tossed in a bright tomato-chili sauce with fresh basil leaves.",
    imageUrl: "/src/assets/images/sample_spicy_penne_1797499123108.jpg",
  },
  {
    id: "sample-avocado-toast",
    title: "Avocado & Poached Egg Sourdough",
    cuisine: "Cafe Brunch",
    prepLabel: "10 mins",
    description:
      "Crisp toasted sourdough layered with smashed avocado, poached egg, and chili flakes.",
    imageUrl: "/src/assets/images/sample_avocado_toast_1797499124773.jpg",
  },
  {
    id: "sample-berry-pancakes",
    title: "Golden Berry Buttermilk Pancakes",
    cuisine: "Breakfast",
    prepLabel: "20 mins",
    description:
      "Fluffy golden pancakes stacked with fresh blueberries, sliced strawberries, and maple syrup.",
    imageUrl: "/src/assets/images/sample_berry_pancakes_1797499124093.jpg",
  },
];
