export type GenerateMode = "plan" | "english";

export type TravelPlan = {
  title: string;
  summary: string;
  route: string[];
  attractions: string[];
  food: string[];
  heritage: string[];
  englishCopy: string;
  tips: string[];
};
