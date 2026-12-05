export type PyqPlannerCategory = "JEE Main" | "NEET" | "JEE Advanced" | "Planner";

export const PYQ_PLANNER_CATEGORIES: {
  id: PyqPlannerCategory;
  label: string;
  shortLabel: string;
  prefix: string;
  kind: "pyq" | "planner";
  badgeClass: string;
  borderHoverClass: string;
}[] = [
  {
    id: "JEE Main",
    label: "PYQ Analysis — JEE Main",
    shortLabel: "JEE Main PYQ",
    prefix: "[PYQ | JEE Main]",
    kind: "pyq",
    badgeClass: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    borderHoverClass: "hover:border-cyan-500/40"
  },
  {
    id: "NEET",
    label: "PYQ Analysis — NEET",
    shortLabel: "NEET PYQ",
    prefix: "[PYQ | NEET]",
    kind: "pyq",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    borderHoverClass: "hover:border-emerald-500/40"
  },
  {
    id: "JEE Advanced",
    label: "PYQ Analysis — JEE Advanced",
    shortLabel: "JEE Advanced PYQ",
    prefix: "[PYQ | JEE Advanced]",
    kind: "pyq",
    badgeClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    borderHoverClass: "hover:border-orange-500/40"
  },
  {
    id: "Planner",
    label: "Study Planner / Roadmap",
    shortLabel: "Study Planner",
    prefix: "[Planner]",
    kind: "planner",
    badgeClass: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    borderHoverClass: "hover:border-purple-500/40"
  }
];

export function encodePyqPlannerTopic(category: PyqPlannerCategory, rawTopic: string): string {
  const catSpec = PYQ_PLANNER_CATEGORIES.find((c) => c.id === category);
  const trimmed = String(rawTopic || "").trim() || "General";
  if (!catSpec) return trimmed;
  // Avoid double prefixing
  if (trimmed.startsWith(catSpec.prefix)) return trimmed;
  return `${catSpec.prefix} ${trimmed}`;
}

export function parsePyqPlannerResource(res: any): {
  category: PyqPlannerCategory | "General";
  shortLabel: string;
  kind: "pyq" | "planner";
  cleanTopic: string;
  badgeClass: string;
  borderHoverClass: string;
} {
  const rawTopic = String(res?.topic || "").trim();
  const rawType = String(res?.type || "").toLowerCase();

  for (const spec of PYQ_PLANNER_CATEGORIES) {
    if (rawTopic.startsWith(spec.prefix)) {
      const cleanTopic = rawTopic.slice(spec.prefix.length).trim() || "General";
      return {
        category: spec.id,
        shortLabel: spec.shortLabel,
        kind: spec.kind,
        cleanTopic,
        badgeClass: spec.badgeClass,
        borderHoverClass: spec.borderHoverClass
      };
    }
  }

  if (rawType === "planner" || rawTopic.toLowerCase().includes("planner")) {
    const plannerSpec = PYQ_PLANNER_CATEGORIES[3];
    return {
      category: "Planner",
      shortLabel: plannerSpec.shortLabel,
      kind: "planner",
      cleanTopic: rawTopic || "Schedule",
      badgeClass: plannerSpec.badgeClass,
      borderHoverClass: plannerSpec.borderHoverClass
    };
  }

  return {
    category: "General",
    shortLabel: "PYQ / Study Resource",
    kind: "pyq",
    cleanTopic: rawTopic || "General",
    badgeClass: "bg-white/10 text-white/70 border-white/20",
    borderHoverClass: "hover:border-cyan-500/30"
  };
}
