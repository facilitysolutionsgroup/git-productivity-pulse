export interface WeekPoint {
  week: number; // unix seconds (week start)
  date: string; // YYYY-MM-DD
  commits: number;
  additions: number;
  deletions: number;
  net: number;
  churn: number;
  avgCommitSize: number;
}

export interface RepoWeek {
  w: number; // unix seconds (week start)
  c: number; // commits
  a: number; // additions
  d: number; // deletions
}

export interface RepoTotal {
  repo: string;
  language: string;
  commits: number;
  additions: number;
  deletions: number;
  weeks: number;
  firstWeek: number;
  lastWeek: number;
  weekly?: RepoWeek[];
}

export interface LangTotal {
  language: string;
  commits: number;
  additions: number;
  deletions: number;
  repos: number;
}

export interface AuthorStat {
  login: string;
  avatarUrl: string;
  repos: number; // all-time within `since` (fallback for old datasets)
  weekly: RepoWeek[]; // aggregated across all scanned repos, since-filtered
  repoWeeks?: Record<string, number[]>; // repo -> active week starts, for range-filtered repo counts
}

export interface PrWeek {
  w: number; // unix seconds (week start)
  opened: number;
  merged: number;
  reviewed: number;
}

export interface PrMerge {
  mergedWeek: number; // unix seconds (week start of the merge)
  hours: number; // created → merged
}

export interface PrStats {
  weekly: PrWeek[]; // sparse, sorted by week
  merges: PrMerge[]; // one entry per merged PR, for time-to-merge medians
  totalOpened: number;
  totalMerged: number;
  totalReviewed: number;
}

export interface Dataset {
  meta: {
    user: string;
    orgs: string[];
    users: string[];
    since: string | null;
    generatedAt: string;
    reposScanned: number;
    reposContributed: number;
    collectorSeconds: number;
    skipped?: string[]; // repos GitHub was still computing; re-run to include
  };
  totals: {
    commits: number;
    additions: number;
    deletions: number;
    net: number;
    churn: number;
    weeksActive: number;
    weeksSpan: number;
  };
  weeks: WeekPoint[];
  repos: RepoTotal[];
  languages: LangTotal[];
  authors?: AuthorStat[]; // every contributor across the scanned repos
  prs?: PrStats; // pull-request velocity for the measured user (absent in older datasets)
}
