"use client";

import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";

export type Provider = "anthropic" | "openai" | "google" | "mock";

export interface ByokConfig {
  provider: Provider;
  apiKey: string;
  model: string;
}

export const PROVIDER_MODELS: Record<"anthropic" | "openai" | "google", string[]> = {
  anthropic: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  openai: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  google: ["gemini-2.0-flash", "gemini-2.5-pro"],
};

const BYOK_STORAGE_KEY = "byok";

export function readByokConfig(): ByokConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.provider || !parsed?.apiKey || !parsed?.model) return null;
    return parsed as ByokConfig;
  } catch {
    return null;
  }
}

export function writeByokConfig(config: ByokConfig): void {
  window.localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(config));
}

export function clearByokConfig(): void {
  window.localStorage.removeItem(BYOK_STORAGE_KEY);
}

function resolveModel(config: ByokConfig) {
  if (config.provider === "anthropic") {
    return createAnthropic({ apiKey: config.apiKey })(config.model);
  }
  if (config.provider === "openai") {
    return createOpenAI({ apiKey: config.apiKey })(config.model);
  }
  if (config.provider === "google") {
    return createGoogleGenerativeAI({ apiKey: config.apiKey })(config.model);
  }
  throw new Error("The mock provider has no live model");
}

export interface LiveReasoningContext {
  leadName: string;
  tier: string;
  score: number;
  industry: string;
}

export async function generateLiveReasoning(config: ByokConfig, ctx: LiveReasoningContext): Promise<string> {
  if (config.provider === "mock") {
    return `Mock AI insight: ${ctx.leadName} (${ctx.industry}) scores ${ctx.score} — ${ctx.tier} tier confirmed by the live model.`;
  }

  const model = resolveModel(config);
  const { text } = await generateText({
    model,
    prompt: `You are a sales triage assistant. In one short sentence, give a punchy insight about why ${ctx.leadName}, a lead in the ${ctx.industry} industry, scored ${ctx.score}/100 (${ctx.tier} tier). Be concise, no preamble.`,
  });
  return text.trim();
}
