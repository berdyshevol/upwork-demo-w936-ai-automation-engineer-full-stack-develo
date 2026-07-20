import { KB_SNIPPETS, LEADS, type KBSnippet, type Lead } from "./data";

export type Tier = "Hot" | "Warm" | "Cold";

export interface MatchedSnippet {
  id: string;
  topic: string;
  text: string;
}

export interface SlackBrief {
  channel: string;
  text: string;
}

export interface TriageResult {
  leadId: string;
  matchedSnippets: MatchedSnippet[];
  score: number;
  tier: Tier;
  reasoning: string;
  action: string;
  rationale: string;
  slackBrief?: SlackBrief;
}

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function leadTokens(lead: Lead): Set<string> {
  return new Set(tokenize([lead.title, lead.company, lead.industry, lead.source].join(" ")));
}

function matchSnippets(lead: Lead, snippets: KBSnippet[], topK = 2) {
  const tokens = leadTokens(lead);
  return snippets
    .map((snippet) => ({
      snippet,
      overlap: snippet.tags.filter((tag) => tokens.has(tag)).length,
    }))
    .sort((a, b) => b.overlap - a.overlap || a.snippet.id.localeCompare(b.snippet.id))
    .slice(0, topK);
}

function scoreLead(lead: Lead, matches: { snippet: KBSnippet; overlap: number }[]) {
  const matchBonus = matches.reduce((sum, m) => sum + (m.overlap > 0 ? 10 : 0), 0);
  const score = Math.max(0, Math.min(100, Math.round(lead.baseSignal + matchBonus)));
  const tier: Tier = score >= 75 ? "Hot" : score >= 40 ? "Warm" : "Cold";
  return { score, tier };
}

function buildReasoning(
  lead: Lead,
  matches: { snippet: KBSnippet; overlap: number }[],
  score: number,
  tier: Tier,
) {
  const topics = matches.filter((m) => m.overlap > 0).map((m) => m.snippet.topic);
  const topicsPhrase = topics.length
    ? `matching knowledge-base signals in "${topics.join('" and "')}"`
    : "no strong knowledge-base match";
  return `${lead.name} scored ${score}/100 (${tier}): inbound source "${lead.source}" combined with ${topicsPhrase} for the ${lead.industry} segment.`;
}

function routeLead(tier: Tier): { action: string; rationale: string } {
  if (tier === "Hot") {
    return {
      action: "Notify sales",
      rationale: "Score of 75 or higher with strong buying intent — routed straight to an AE for same-day follow-up.",
    };
  }
  if (tier === "Warm") {
    return {
      action: "Nurture",
      rationale: "Score between 40 and 74 — added to the nurture sequence for re-scoring after the next engagement.",
    };
  }
  return {
    action: "Archive",
    rationale: "Score below 40 — insufficient signal to route to sales, archived for reference.",
  };
}

function buildSlackBrief(lead: Lead, score: number, tier: Tier, reasoning: string, action: string): SlackBrief {
  return {
    channel: "#sales-hot-leads",
    text: `New Hot lead: ${lead.name} (${lead.title}, ${lead.company}) — score ${score}/100. ${reasoning} Action: ${action}.`,
  };
}

export function runTriagePipeline(leadId: string): TriageResult | null {
  const lead = LEADS.find((l) => l.id === leadId);
  if (!lead) return null;

  const matches = matchSnippets(lead, KB_SNIPPETS);
  const { score, tier } = scoreLead(lead, matches);
  const reasoning = buildReasoning(lead, matches, score, tier);
  const { action, rationale } = routeLead(tier);
  const matchedSnippets = matches.map((m) => ({ id: m.snippet.id, topic: m.snippet.topic, text: m.snippet.text }));
  const slackBrief = tier === "Hot" ? buildSlackBrief(lead, score, tier, reasoning, action) : undefined;

  return { leadId, matchedSnippets, score, tier, reasoning, action, rationale, slackBrief };
}
