import type { GenerateMode, TravelPlan } from "@/types/ai";
import { generateWithDeepSeek } from "@/lib/deepseek";

type GenerateInput = {
  mode: GenerateMode;
  userInput: string;
  existingPlan?: TravelPlan | null;
};

export async function generateHainanContent(input: GenerateInput): Promise<TravelPlan> {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  // No key means the project can still run and be presented in a contest demo.
  if (!apiKey) {
    return createMockPlan(input);
  }

  return generateWithDeepSeek(apiKey, input);
}

function createMockPlan(input: GenerateInput): TravelPlan {
  const profile = analyzeUserInput(input.userInput);

  if (input.mode === "english") {
    return {
      title: `Hainan AI Global Guide: ${profile.englishTheme}`,
      summary: `A demo AI plan for: "${profile.original}". It highlights ${profile.englishFocus.join(", ")} while keeping Hainan's Li and Miao living heritage at the center.`,
      route: [
        `Day 1: Start in ${profile.startCity}, explore ${profile.cityCultureSpot}, and taste ${profile.food[0]} plus coconut desserts.`,
        `Day 2: Enjoy ${profile.coastalSpot} with a ${profile.travelPace} island schedule, then visit ${profile.foodScene}.`,
        `Day 3: Go deeper into ${profile.natureSpot} and experience Li-Miao culture through ${profile.heritageAngle}.`
      ],
      attractions: [
        profile.coastalSpot,
        profile.natureSpot,
        profile.cityCultureSpot,
        "Binglanggu Li & Miao Cultural Heritage Park",
        profile.extraSpot
      ],
      food: profile.food,
      heritage: [
        `For this visitor profile, introduce Li brocade through ${profile.heritageAngle}.`,
        "Li and Miao songs, dances, silver ornaments, and festivals show the island's living cultural memory.",
        "Encourage respectful visits and purchases from local artisans to support heritage transmission."
      ],
      englishCopy: `For travelers seeking ${profile.englishFocus.join(", ")}, Hainan offers turquoise coastlines, rainforest air, coconut flavors, and the living heritage of Li and Miao communities in one unforgettable tropical journey.`,
      tips: profile.englishTips
    };
  }

  return {
    title: `专属三天海南方案：${profile.theme}`,
    summary: `根据你的需求「${profile.original}」，AI mock 为你生成一条偏向「${profile.focus.join("、")}」的海南路线。不同输入会触发不同景点、美食、节奏和传播文案。`,
    route: [
      `第 1 天：抵达${profile.startCity}，游览${profile.cityCultureSpot}，品尝${profile.food[0]}和${profile.food[1]}，用轻松节奏进入海南。`,
      `第 2 天：前往${profile.coastalSpot}，按照${profile.travelPace}方式体验海岛风光，晚上安排${profile.foodScene}。`,
      `第 3 天：走进${profile.natureSpot}与黎苗文化体验区，重点了解${profile.heritageAngle}，把自然旅行和非遗传播结合起来。`
    ],
    attractions: [
      `${profile.coastalSpot}：匹配你输入中的「${profile.primaryKeyword}」偏好。`,
      `${profile.natureSpot}：适合补充热带雨林、生态和文化体验。`,
      `${profile.cityCultureSpot}：适合快速理解海南城市与历史记忆。`,
      "槟榔谷黎苗文化旅游区：适合了解黎锦、歌舞、银饰与传统节庆。",
      `${profile.extraSpot}：作为个性化补充点，让路线不只是固定模板。`
    ],
    food: profile.food.map((item) => `${item}：适合本次游客画像的海南味觉记忆点。`),
    heritage: [
      `本次重点从「${profile.heritageAngle}」切入介绍黎锦，让非遗内容更贴合游客兴趣。`,
      "黎苗歌舞、银饰、节庆与传统手工艺，体现海南多民族文化的活态传承。",
      "面向国际传播时，可把非遗表达为 living heritage，让海外游客理解其当代价值。"
    ],
    englishCopy: `For travelers interested in ${profile.englishFocus.join(", ")}, Hainan is where tropical coastlines, rainforest stories, coconut flavors, and Li-Miao living heritage meet.`,
    tips: profile.tips
  };
}

function analyzeUserInput(rawInput: string) {
  const original = rawInput.trim() || "第一次来海南，喜欢海边、美食和民族文化";
  const text = original.toLowerCase();

  const hasFamily = includesAny(text, ["亲子", "孩子", "儿童", "family", "kids"]);
  const hasRainforest = includesAny(text, ["雨林", "森林", "生态", "徒步", "rainforest", "nature", "hiking"]);
  const hasFood = includesAny(text, ["美食", "吃", "小吃", "海鲜", "food", "cuisine", "seafood"]);
  const hasCulture = includesAny(text, ["文化", "非遗", "黎苗", "民族", "heritage", "culture", "li", "miao"]);
  const hasPhoto = includesAny(text, ["拍照", "摄影", "打卡", "photo", "instagram"]);
  const hasLuxury = includesAny(text, ["高端", "奢华", "度假", "酒店", "luxury", "resort"]);

  const focus = [
    hasFamily ? "亲子友好" : "",
    hasRainforest ? "雨林生态" : "",
    hasFood ? "海南美食" : "",
    hasCulture ? "黎苗非遗" : "",
    hasPhoto ? "拍照打卡" : "",
    hasLuxury ? "海岛度假" : ""
  ].filter(Boolean);

  const finalFocus = focus.length > 0 ? focus : ["海边度假", "海南美食", "黎苗非遗"];
  const primaryKeyword = finalFocus[0];

  const coastalSpot = hasPhoto
    ? "蜈支洲岛"
    : hasLuxury
      ? "亚龙湾"
      : hasFamily
        ? "三亚湾"
        : "亚龙湾";

  const natureSpot = hasRainforest
    ? "呀诺达雨林文化旅游区"
    : hasFamily
      ? "海南热带野生动植物园"
      : "五指山热带雨林";

  const cityCultureSpot = hasCulture ? "海口骑楼老街" : "海南省博物馆";
  const extraSpot = hasPhoto ? "天涯海角" : hasLuxury ? "海棠湾" : hasFamily ? "假日海滩" : "石梅湾";
  const startCity = hasLuxury || hasPhoto ? "三亚" : "海口";
  const travelPace = hasFamily ? "亲子友好、少折腾" : hasLuxury ? "舒适度假" : "轻松深度";
  const foodScene = hasFood ? "本地夜市与海鲜餐厅" : "椰风海边晚餐";
  const heritageAngle = hasPhoto
    ? "黎锦图案、服饰色彩和适合影像传播的文化符号"
    : hasFamily
      ? "适合孩子理解的黎锦故事、歌舞和手作体验"
      : hasRainforest
        ? "雨林生活智慧与黎苗传统手工艺"
        : "黎锦、歌舞、银饰和传统节庆";

  const food = hasFood
    ? ["文昌鸡", "清补凉", "海南粉", "椰子鸡", "热带水果与海鲜"]
    : hasLuxury
      ? ["椰子鸡", "糟粕醋海鲜火锅", "文昌鸡", "热带水果", "清补凉"]
      : hasFamily
        ? ["椰子饭", "清补凉", "文昌鸡", "海南粉", "热带水果"]
        : ["文昌鸡", "海南粉", "清补凉", "椰子鸡", "热带水果"];

  const tips = [
    hasFamily ? "亲子游客建议减少连续换酒店，优先选择交通方便的景区。" : "海南日照强，建议准备防晒、遮阳帽和轻便衣物。",
    hasRainforest ? "雨林路线建议准备防蚊用品和舒适运动鞋。" : "热门海岛景区节假日人流较大，建议提前预约。",
    hasCulture ? "体验黎苗文化时请尊重当地习俗，购买手作产品可以支持本地传承人。" : "若参观民族文化村，请保持尊重，不随意打扰表演者和手艺人。"
  ];

  const englishTips = [
    hasFamily ? "Choose family-friendly timing and avoid changing hotels too often." : "Prepare sun protection and light clothing.",
    hasRainforest ? "Bring comfortable shoes and mosquito repellent for rainforest routes." : "Book popular coastal attractions in advance during holidays.",
    "Respect local customs when visiting Li and Miao cultural communities."
  ];

  return {
    original,
    theme: finalFocus.join(" + "),
    englishTheme: finalFocus.join(" + "),
    focus: finalFocus,
    englishFocus: finalFocus.map(toEnglishFocus),
    primaryKeyword,
    coastalSpot,
    natureSpot,
    cityCultureSpot,
    extraSpot,
    startCity,
    travelPace,
    foodScene,
    heritageAngle,
    food,
    tips,
    englishTips
  };
}

function includesAny(text: string, keywords: string[]) {
  return keywords.some((keyword) => text.includes(keyword));
}

function toEnglishFocus(focus: string) {
  const map: Record<string, string> = {
    亲子友好: "family-friendly travel",
    雨林生态: "rainforest ecology",
    海南美食: "Hainan cuisine",
    黎苗非遗: "Li and Miao heritage",
    拍照打卡: "photogenic island moments",
    海岛度假: "tropical resort travel",
    海边度假: "coastal vacation"
  };

  return map[focus] ?? focus;
}
