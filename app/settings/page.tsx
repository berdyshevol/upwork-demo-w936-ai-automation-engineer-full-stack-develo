"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PROVIDER_MODELS, clearByokConfig, readByokConfig, writeByokConfig } from "@/lib/llm";

type LiveProvider = "anthropic" | "openai" | "google";

const PROVIDER_LABEL: Record<LiveProvider, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
};

export default function SettingsPage() {
  const [provider, setProvider] = useState<LiveProvider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDER_MODELS.anthropic[0]);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const existing = readByokConfig();
    if (existing && existing.provider !== "mock") {
      setProvider(existing.provider);
      setApiKey(existing.apiKey);
      setModel(existing.model);
    }
  }, []);

  function handleProviderChange(next: LiveProvider) {
    setProvider(next);
    setModel(PROVIDER_MODELS[next][0]);
    setSavedNotice(false);
  }

  function handleSave() {
    writeByokConfig({ provider, apiKey, model });
    setSavedNotice(true);
  }

  function handleClear() {
    clearByokConfig();
    setApiKey("");
    setProvider("anthropic");
    setModel(PROVIDER_MODELS.anthropic[0]);
    setSavedNotice(false);
  }

  return (
    <main className="max-w-xl">
      <Link href="/" className="text-sm text-foreground/60 hover:text-foreground">
        ← Back to dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Bring Your Own Key</h1>
      <p className="mt-2 text-sm text-foreground/70">
        Your API key is stored only in this browser&apos;s localStorage and sent directly from your browser to the
        provider you choose — it never touches our server.
      </p>

      <div className="mt-6 space-y-4 rounded-lg border border-panel-border bg-panel p-5">
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="provider">
            Provider
          </label>
          <select
            id="provider"
            data-testid="byok-provider"
            value={provider}
            onChange={(e) => handleProviderChange(e.target.value as LiveProvider)}
            className="w-full rounded-md border border-panel-border bg-background px-3 py-2 text-sm"
          >
            <option value="anthropic">Anthropic</option>
            <option value="openai">OpenAI</option>
            <option value="google">Google</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="apiKey">
            {PROVIDER_LABEL[provider]} API key
          </label>
          <input
            id="apiKey"
            data-testid="byok-apikey"
            type="password"
            autoComplete="off"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setSavedNotice(false);
            }}
            placeholder={`Paste your ${PROVIDER_LABEL[provider]} API key`}
            className="w-full rounded-md border border-panel-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="model">
            Model
          </label>
          <select
            id="model"
            data-testid="byok-model"
            value={model}
            onChange={(e) => {
              setModel(e.target.value);
              setSavedNotice(false);
            }}
            className="w-full rounded-md border border-panel-border bg-background px-3 py-2 text-sm"
          >
            {PROVIDER_MODELS[provider].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            data-testid="byok-save"
            onClick={handleSave}
            disabled={!apiKey}
            className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-40"
          >
            Save
          </button>
          <button
            data-testid="byok-clear"
            onClick={handleClear}
            className="rounded-md border border-panel-border px-4 py-2 text-sm font-medium hover:border-foreground/40"
          >
            Clear
          </button>
          {savedNotice && (
            <span data-testid="byok-saved-notice" className="text-sm text-cold">
              Saved.
            </span>
          )}
        </div>
      </div>
    </main>
  );
}
