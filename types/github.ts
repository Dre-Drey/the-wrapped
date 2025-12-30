export interface GitHubStats {
  mergedPRs: number;
  totalComments: number;
  linesAdded: number;
  linesDeleted: number;
  username: string;
}

export interface GitHubStatsError {
  error: string;
  details?: string;
}
