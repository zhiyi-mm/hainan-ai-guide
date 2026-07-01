"use client";

import { useMemo, useState } from "react";
import type { GenerateMode, TravelPlan } from "@/types/ai";

const starterPrompt =
  "我是第一次来海南的英国游客，喜欢海边、美食和民族文化。";

export default function HomePage() {
  const [userInput, setUserInput] = useState(starterPrompt);
  const [submittedInput, setSubmittedInput] = useState("");
  const [plan, setPlan] = useState<TravelPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("");

  const resultText = useMemo(() => {
    if (!plan) return "";

    return [
      `本次用户输入：${submittedInput || userInput}`,
      "",
      `【${plan.title}】`,
      plan.summary,
      "",
      "三天路线：",
      ...plan.route.map((item) => `- ${item}`),
      "",
      "推荐景点：",
      ...plan.attractions.map((item) => `- ${item}`),
      "",
      "海南美食：",
      ...plan.food.map((item) => `- ${item}`),
      "",
      "黎苗非遗文化：",
      ...plan.heritage.map((item) => `- ${item}`),
      "",
      "英文宣传文案：",
      plan.englishCopy,
      "",
      "注意事项：",
      ...plan.tips.map((item) => `- ${item}`)
    ].join("\n");
  }, [plan, submittedInput, userInput]);

  async function generate(mode: GenerateMode) {
    setIsLoading(true);
    setStatus("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          userInput,
          existingPlan: plan
        })
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => null)) as {
          error?: string;
          message?: string;
        } | null;
        throw new Error(
          [errorData?.error, errorData?.message].filter(Boolean).join(" ") ||
            "生成失败"
        );
      }

      const data = (await response.json()) as { result: TravelPlan };
      setPlan(data.result);
      setSubmittedInput(userInput.trim());
      setStatus(mode === "english" ? "已整理为英文版内容" : "已生成专属海南方案");
    } catch (error) {
      console.error(error);
      setStatus(
        error instanceof Error
          ? `生成失败：${error.message}`
          : "生成失败，请检查本地服务或稍后再试。"
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function copyResult() {
    if (!resultText) return;

    await navigator.clipboard.writeText(resultText);
    setStatus("结果已复制，可以粘贴到文档或参赛材料中。");
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,#dffbff,transparent_34%),linear-gradient(135deg,#f8fdff_0%,#ecfeff_45%,#f0fdf4_100%)]">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 lg:py-12">
        <header className="flex flex-col gap-6 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-glow backdrop-blur md:p-10">
          <nav className="flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-ocean-700">
            <span className="rounded-full bg-ocean-50 px-4 py-2">
              Hainan AI Global Guide
            </span>
            <span>AI 原生内容创作大赛作品</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                {["海南文旅", "黎苗非遗", "国际传播", "AI Agent"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-ocean-100 bg-white px-3 py-1 text-sm text-slate-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                海南 AI 国际文旅官
              </h1>
              <p className="mt-4 text-2xl font-semibold text-ocean-700">
                让 AI 带世界看见海南
              </p>
              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                输入游客画像与旅行偏好，AI 将生成三天海南路线、景点美食推荐、
                黎苗非遗介绍，以及适合海外传播的英文宣传文案。
              </p>
            </div>

            <div className="relative min-h-72 overflow-hidden rounded-3xl bg-gradient-to-br from-ocean-500 via-cyan-300 to-palm-500 p-6 text-white shadow-glow">
              <div className="absolute -right-12 -top-10 h-36 w-36 rounded-full bg-white/25 blur-2xl" />
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-white/20" />
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-white/80">
                    Tropical AI Agent
                  </p>
                  <p className="mt-4 text-3xl font-black leading-tight">
                    海岸、雨林、椰香与非遗文化，一键生成国际传播内容。
                  </p>
                </div>
                <div className="mt-10 grid grid-cols-3 gap-3 text-center text-sm font-semibold">
                  <span className="rounded-2xl bg-white/20 px-3 py-4 backdrop-blur">
                    Sea
                  </span>
                  <span className="rounded-2xl bg-white/20 px-3 py-4 backdrop-blur">
                    Food
                  </span>
                  <span className="rounded-2xl bg-white/20 px-3 py-4 backdrop-blur">
                    Heritage
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-3xl border border-white/80 bg-white p-5 shadow-sm md:p-6">
            <label
              htmlFor="travel-need"
              className="text-lg font-bold text-slate-950"
            >
              输入游客需求
            </label>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              可以写游客来自哪里、第一次来还是深度游、喜欢海边/美食/文化/亲子/拍照等。
            </p>
            <textarea
              id="travel-need"
              value={userInput}
              onChange={(event) => setUserInput(event.target.value)}
              className="mt-4 min-h-44 w-full resize-none rounded-2xl border border-ocean-100 bg-ocean-50/50 p-4 leading-7 text-slate-800 outline-none transition focus:border-ocean-500 focus:bg-white focus:ring-4 focus:ring-ocean-100"
              placeholder="例如：我是第一次来海南的英国游客，喜欢海边、美食和民族文化。"
            />

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => generate("plan")}
                disabled={isLoading}
                className="rounded-2xl bg-ocean-600 px-5 py-3 font-bold text-white shadow-lg shadow-cyan-200 transition hover:bg-ocean-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "正在生成..." : "生成专属海南方案"}
              </button>
              <button
                onClick={() => generate("english")}
                disabled={isLoading || !plan}
                className="rounded-2xl bg-palm-600 px-5 py-3 font-bold text-white shadow-lg shadow-green-100 transition hover:bg-palm-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                生成英文版
              </button>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <button
                onClick={copyResult}
                disabled={!plan}
                className="rounded-2xl border border-ocean-100 bg-white px-5 py-3 font-bold text-ocean-700 transition hover:bg-ocean-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                复制结果
              </button>
              <button
                onClick={() => generate("plan")}
                disabled={isLoading}
                className="rounded-2xl border border-palm-100 bg-white px-5 py-3 font-bold text-palm-700 transition hover:bg-palm-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                重新生成
              </button>
            </div>

            {status && (
              <p className="mt-4 rounded-2xl bg-sand px-4 py-3 text-sm font-medium text-slate-700">
                {status}
              </p>
            )}
          </div>

          <ResultPanel plan={plan} submittedInput={submittedInput} />
        </section>

        <footer className="rounded-3xl border border-ocean-100 bg-white/80 p-6 text-sm leading-7 text-slate-600 backdrop-blur">
          <strong className="text-slate-900">作品说明：</strong>
          本项目使用 AI 辅助生成海南文旅国际传播内容，服务海南文旅与黎苗非遗出海。
          当前版本支持无 API Key 的 mock 演示，也预留 DeepSeek API 接入能力。
        </footer>
      </section>
    </main>
  );
}

function ResultPanel({
  plan,
  submittedInput
}: {
  plan: TravelPlan | null;
  submittedInput: string;
}) {
  if (!plan) {
    return (
      <section className="flex min-h-[520px] items-center justify-center rounded-3xl border border-dashed border-ocean-200 bg-white/70 p-8 text-center">
        <div>
          <p className="text-5xl font-black text-ocean-600">AI</p>
          <h2 className="mt-4 text-2xl font-black text-slate-950">
            等待生成海南文旅方案
          </h2>
          <p className="mt-3 max-w-md leading-7 text-slate-500">
            点击左侧按钮后，这里会展示三天路线、景点、美食、黎苗非遗介绍和英文宣传文案。
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-white/80 bg-white p-5 shadow-sm md:p-6">
      <div className="border-b border-ocean-100 pb-5">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-ocean-600">
          Generated Plan
        </p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">{plan.title}</h2>
        <div className="mt-4 rounded-2xl bg-ocean-50 px-4 py-3 text-sm leading-6 text-slate-700">
          <span className="font-bold text-ocean-700">本次用户输入：</span>
          {submittedInput || "未记录输入"}
        </div>
        <p className="mt-3 leading-7 text-slate-600">{plan.summary}</p>
      </div>

      <div className="mt-6 space-y-5">
        <InfoBlock title="三天海南旅游路线" items={plan.route} highlight />
        <InfoBlock title="推荐景点" items={plan.attractions} />
        <InfoBlock title="海南美食" items={plan.food} />
        <InfoBlock title="黎苗非遗文化介绍" items={plan.heritage} />

        <div className="rounded-2xl bg-gradient-to-br from-ocean-600 to-palm-600 p-5 text-white">
          <h3 className="font-black">适合海外传播的英文宣传文案</h3>
          <p className="mt-3 leading-7 text-white/90">{plan.englishCopy}</p>
        </div>

        <InfoBlock title="注意事项" items={plan.tips} />
      </div>
    </section>
  );
}

function InfoBlock({
  title,
  items,
  highlight = false
}: {
  title: string;
  items: string[];
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "rounded-2xl bg-ocean-50 p-5"
          : "rounded-2xl border border-slate-100 bg-white p-5"
      }
    >
      <h3 className="font-black text-slate-950">{title}</h3>
      <ul className="mt-3 space-y-3">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="flex gap-3 leading-7 text-slate-600">
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-palm-500" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
