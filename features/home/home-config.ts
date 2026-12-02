import { log } from "@/lib/log";

// One entry in config/home.json. "type" says which section to draw; the other settings
// belong to the section that reads them (a hero has none, featured products have two).
export type SectionEntry = {
  type: string;
  count?: number;
  category?: string;
};

export const MAX_FEATURED_COUNT = 12;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidCount(count: unknown) {
  return (
    typeof count === "number" &&
    Number.isInteger(count) &&
    count >= 1 &&
    count <= MAX_FEATURED_COUNT
  );
}

// Checks one entry. It answers what is wrong with it, or undefined when it is fine.
function findProblem(entry: unknown, knownTypes: string[]) {
  if (!isRecord(entry)) return "the entry is not an object";
  if (typeof entry.type !== "string") return "the entry has no text in `type`";
  if (!knownTypes.includes(entry.type)) {
    return `there is no section called "${entry.type}"`;
  }
  if (entry.count !== undefined && !isValidCount(entry.count)) {
    return `count must be a whole number from 1 to ${MAX_FEATURED_COUNT}`;
  }
  if (entry.category !== undefined && typeof entry.category !== "string") {
    return "category must be text";
  }
  return undefined;
}

/**
 * The file is edited by hand, so nothing in it is trusted. Entries that are broken, or name a
 * section that does not exist, are left out and logged, and the rest of the page still draws.
 * Fixing the file fixes the page.
 */
export function readHomeConfig(
  raw: unknown,
  knownTypes: string[],
): SectionEntry[] {
  const list = isRecord(raw) ? raw.sections : undefined;
  if (!Array.isArray(list)) {
    log("error", "home", "config/home.json has no `sections` list");
    return [];
  }

  const entries: SectionEntry[] = [];
  list.forEach((entry, index) => {
    const problem = findProblem(entry, knownTypes);
    if (problem) {
      // The index is the position in the file, so it can be found there.
      log("warn", "home", "Skipped a section in config/home.json", {
        index,
        problem,
      });
      return;
    }
    entries.push(entry as SectionEntry);
  });
  return entries;
}
