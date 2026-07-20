"use client";

import { useRef, useState } from "react";
import { LEADS } from "@/lib/data";
import { runTriagePipeline, type TriageResult } from "@/lib/pipeline";
import { generateLiveReasoning, readByokConfig } from "@/lib/llm";

type StepStatus = "pending" | "running" | "done";
type AgentStep = "research" | "scoring" | "routing";

interface CrmRow {
  id: string;
  leadName: string;
  score: number;
  tier: string;
  action: string;
}

type LiveAiState =
  | { status: "hint" }
  | { status: "loading" }
  | { status: "ready"; text: string };

const STEP_LABEL: Record<AgentStep, string> = {
  research: "Research",
  scoring: "Scoring",
  routing: "Routing",
};

const TIER_CLASS: Record<string, string> = {
  Hot: "bg-hot/15 text-hot border-hot/40",
  Warm: "bg-warm/15 text-warm border-warm/40",
  Cold: "bg-cold/15 text-cold border-cold/40",
};

async function runTriage(leadId: string): Promise<TriageResult> {
  try {
    const res = await fetch("/api/triage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId }),
    });
    if (!res.ok) throw new Error("triage request failed");
    return (await res.json()) as TriageResult;
  } catch {
    const local = runTriagePipeline(leadId);
    if (!local) throw new Error("Unknown leadId");
    return local;
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function DashboardPage() {
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [stepStatus, setStepStatus] = useState<Record<AgentStep, StepStatus>>({
    research: "pending",
    scoring: "pending",
    routing: "pending",
  });
  const [revealed, setRevealed] = useState({ research: false, scoring: false, routing: false, brief: false });
  const [result, setResult] = useState<TriageResult | null>(null);
  const [crmRows, setCrmRows] = useState<CrmRow[]>([]);
  const [liveAi, setLiveAi] = useState<LiveAiState>({ status: "hint" });
  const latestRun = useRef(0);

  async function handleSelectLead(leadId: string) {
    const thisRun = ++latestRun.current;
    const isStale = () => latestRun.current !== thisRun;
    const lead = LEADS.find((l) => l.id === leadId)!;

    setSelectedLeadId(leadId);
    setResult(null);
    setStepStatus({ research: "running", scoring: "pending", routing: "pending" });
    setRevealed({ research: false, scoring: false, routing: false, brief: false });
    setLiveAi({ status: "hint" });

    const triage = await runTriage(leadId);
    if (isStale()) return;
    setResult(triage);

    await delay(450);
    if (isStale()) return;
    setStepStatus((s) => ({ ...s, research: "done", scoring: "running" }));
    setRevealed((r) => ({ ...r, research: true }));

    await delay(500);
    if (isStale()) return;
    setStepStatus((s) => ({ ...s, scoring: "done", routing: "running" }));
    setRevealed((r) => ({ ...r, scoring: true }));

    const byok = readByokConfig();
    if (byok) {
      setLiveAi({ status: "loading" });
      generateLiveReasoning(byok, {
        leadName: lead.name,
        tier: triage.tier,
        score: triage.score,
        industry: lead.industry,
      })
        .then((text) => {
          if (!isStale()) setLiveAi({ status: "ready", text });
        })
        .catch(() => {
          if (!isStale()) setLiveAi({ status: "hint" });
        });
    } else {
      setLiveAi({ status: "hint" });
    }

    await delay(500);
    if (isStale()) return;
    setStepStatus((s) => ({ ...s, routing: "done" }));
    setRevealed((r) => ({ ...r, routing: true, brief: triage.tier === "Hot" }));
    setCrmRows((rows) => [
      { id: `${leadId}-${Date.now()}`, leadName: lead.name, score: triage.score, tier: triage.tier, action: triage.action },
      ...rows,
    ]);
  }

  return (
    <main>
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">Lead Triage Dashboard</h1>
        <p className="mt-2 max-w-2xl text-sm text-foreground/70">
          Pick a lead to run it through the Research → Scoring → Routing agent chain. Each agent grounds its
          decision in a seeded knowledge base and hands off to the next step live.
        </p>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {LEADS.map((lead) => (
          <button
            key={lead.id}
            data-testid="lead-card"
            onClick={() => handleSelectLead(lead.id)}
            className={`rounded-lg border p-4 text-left transition ${
              selectedLeadId === lead.id
                ? "border-foreground/60 bg-panel"
                : "border-panel-border bg-panel/60 hover:border-foreground/30"
            }`}
          >
            <p className="font-medium">{lead.name}</p>
            <p className="text-sm text-foreground/70">
              {lead.title}, {lead.company}
            </p>
            <p className="mt-1 text-xs text-foreground/50">{lead.source}</p>
          </button>
        ))}
      </section>

      {selectedLeadId && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold">Agent Pipeline</h2>
          <div data-testid="agent-timeline" className="mt-3 space-y-3">
            <StepCard testid="step-research" title="Research" status={stepStatus.research}>
              {revealed.research && result && (
                <ul data-testid="matched-snippets" className="space-y-2">
                  {result.matchedSnippets.map((snippet) => (
                    <li key={snippet.id} data-testid="matched-snippet" className="rounded-md bg-background/40 p-2">
                      <p className="text-sm font-medium">{snippet.topic}</p>
                      <p className="text-xs text-foreground/60">{snippet.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </StepCard>

            <StepCard testid="step-scoring" title="Scoring" status={stepStatus.scoring}>
              {revealed.scoring && result && (
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span data-testid="score-value" className="text-2xl font-semibold">
                      {result.score}
                    </span>
                    <span
                      data-testid="tier-badge"
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${TIER_CLASS[result.tier]}`}
                    >
                      {result.tier}
                    </span>
                  </div>
                  <p data-testid="scoring-reasoning" className="text-sm text-foreground/70">
                    {result.reasoning}
                  </p>
                  <LiveAiPanel state={liveAi} />
                </div>
              )}
            </StepCard>

            <StepCard testid="step-routing" title="Routing" status={stepStatus.routing}>
              {revealed.routing && result && (
                <div className="space-y-1">
                  <p data-testid="routing-action" className="text-sm font-medium">
                    {result.action}
                  </p>
                  <p data-testid="routing-rationale" className="text-xs text-foreground/60">
                    {result.rationale}
                  </p>
                </div>
              )}
            </StepCard>
          </div>

          {revealed.brief && result?.slackBrief && (
            <div
              data-testid="slack-brief"
              className="mt-4 rounded-lg border border-panel-border bg-panel p-4"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-foreground/50">
                Slack brief (simulated) — {result.slackBrief.channel}
              </p>
              <p className="mt-1 text-sm">{result.slackBrief.text}</p>
            </div>
          )}
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-lg font-semibold">CRM Log</h2>
        <table data-testid="crm-log" className="mt-3 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-panel-border text-left text-foreground/50">
              <th className="py-2 pr-4 font-medium">Lead</th>
              <th className="py-2 pr-4 font-medium">Score</th>
              <th className="py-2 pr-4 font-medium">Tier</th>
              <th className="py-2 pr-4 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {crmRows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-4 text-foreground/40">
                  No leads triaged yet.
                </td>
              </tr>
            )}
            {crmRows.map((row) => (
              <tr data-testid="crm-row" key={row.id} className="border-b border-panel-border/60">
                <td className="py-2 pr-4">{row.leadName}</td>
                <td className="py-2 pr-4">{row.score}</td>
                <td className="py-2 pr-4">{row.tier}</td>
                <td className="py-2 pr-4">{row.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

function StepCard({
  testid,
  title,
  status,
  children,
}: {
  testid: string;
  title: string;
  status: StepStatus;
  children?: React.ReactNode;
}) {
  return (
    <div data-testid={testid} data-status={status} className="rounded-lg border border-panel-border bg-panel p-4">
      <div className="flex items-center justify-between">
        <p className="font-medium">{title} Agent</p>
        <StatusPill status={status} />
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function StatusPill({ status }: { status: StepStatus }) {
  const label = status === "pending" ? "Pending" : status === "running" ? "Running…" : "Done";
  const cls =
    status === "pending"
      ? "text-foreground/40"
      : status === "running"
        ? "text-warm"
        : "text-cold";
  return <span className={`text-xs font-medium ${cls}`}>{label}</span>;
}

function LiveAiPanel({ state }: { state: LiveAiState }) {
  if (state.status === "hint") {
    return (
      <p data-testid="ai-hint" className="text-xs italic text-foreground/40">
        Choose a provider and paste your API key in Settings to enable live AI.
      </p>
    );
  }
  if (state.status === "loading") {
    return (
      <p data-testid="ai-loading" className="text-xs italic text-foreground/40">
        Live AI reasoning…
      </p>
    );
  }
  return (
    <p data-testid="ai-live-reasoning" className="text-xs text-cold">
      {state.text}
    </p>
  );
}
