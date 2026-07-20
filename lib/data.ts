export interface Lead {
  id: string;
  name: string;
  title: string;
  company: string;
  industry: string;
  source: string;
  /** 0-100 inbound intent strength used as the base signal for scoring. */
  baseSignal: number;
}

export interface KBSnippet {
  id: string;
  topic: string;
  text: string;
  tags: string[];
}

export const LEADS: Lead[] = [
  {
    id: "l1",
    name: "Jordan Lee",
    title: "CTO",
    company: "Northwind Capital",
    industry: "Fintech",
    source: "Requested a live demo after attending our fintech infra webinar",
    baseSignal: 65,
  },
  {
    id: "l2",
    name: "Priya Nair",
    title: "VP Marketing",
    company: "Brightline Software",
    industry: "B2B SaaS",
    source: "Filled out the inbound demo request form on the pricing page",
    baseSignal: 45,
  },
  {
    id: "l3",
    name: "Marcus Webb",
    title: "Founder",
    company: "CartTrail",
    industry: "E-commerce",
    source: "Replied positively to a cold LinkedIn outreach message",
    baseSignal: 40,
  },
  {
    id: "l4",
    name: "Sam Iyer",
    title: "Head of Operations",
    company: "Freightly Logistics",
    industry: "Logistics",
    source: "Scanned badge at a logistics industry conference booth",
    baseSignal: 45,
  },
  {
    id: "l5",
    name: "Dana Ostrowski",
    title: "Student",
    company: "N/A",
    industry: "General",
    source: "Signed up for the newsletter, no further engagement since",
    baseSignal: 5,
  },
];

export const KB_SNIPPETS: KBSnippet[] = [
  {
    id: "kb1",
    topic: "Fintech Compliance Playbook",
    text: "Fintech and banking teams need SOC 2 and PCI-DSS evidence before they'll pilot a new vendor — lead with your compliance posture.",
    tags: ["fintech", "compliance", "banking", "security", "soc2"],
  },
  {
    id: "kb2",
    topic: "Fintech Scaling Signals",
    text: "Fast-growing fintech startups raising Series A/B are the highest-intent segment — a live demo request from a CTO is a strong buying signal.",
    tags: ["fintech", "cto", "startup", "scaling", "demo"],
  },
  {
    id: "kb3",
    topic: "SaaS Marketing Ops",
    text: "VP-level marketing leaders evaluating automation tools care most about attribution reporting and integration breadth with their existing SaaS stack.",
    tags: ["saas", "marketing", "automation", "attribution", "vp"],
  },
  {
    id: "kb4",
    topic: "E-commerce Inventory Sync",
    text: "E-commerce founders ask first about real-time inventory sync and checkout latency before anything else.",
    tags: ["e-commerce", "inventory", "founder", "checkout"],
  },
  {
    id: "kb5",
    topic: "Logistics Routing Efficiency",
    text: "Operations leaders in logistics and freight want measurable routing efficiency gains and dashboards their dispatch team can act on same-day.",
    tags: ["logistics", "freight", "operations", "routing", "dispatch"],
  },
  {
    id: "kb6",
    topic: "Enterprise Security Reviews",
    text: "Security reviews from enterprise prospects typically add 3-6 weeks to the sales cycle — flag this early to routing.",
    tags: ["security", "enterprise", "review", "compliance"],
  },
  {
    id: "kb7",
    topic: "Low-Engagement Nurture",
    text: "Leads that only signed up for a newsletter with no further engagement should be nurtured with educational content, not a sales call.",
    tags: ["newsletter", "nurture", "low-engagement", "student", "cold"],
  },
  {
    id: "kb8",
    topic: "Pricing & ROI Objections",
    text: "Mid-market buyers stall on pricing until they see a concrete ROI calculation tied to their own headcount or transaction volume.",
    tags: ["pricing", "roi", "mid-market", "objection"],
  },
];
