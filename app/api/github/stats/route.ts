import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  try {
    const stats = await fetchGitHubStats(session.accessToken);
    return NextResponse.json(stats);
  } catch (error) {
    console.log("Error fetching GitHub stats:", error);
    return NextResponse.json({ error: "Erreur GitHub API" }, { status: 500 });
  }
}

async function fetchGitHubStats(token: string) {
  // Get usernames and organizations
  const usernameQuery = `
    query {
      viewer {
        login
        organizations(first: 50) {
          nodes {
            login
          }
        }
      }
    }
  `;

  let usernameResponse = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: usernameQuery }),
  });

  const usernameData = await usernameResponse.json();
  if (usernameData.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(usernameData.errors)}`);
  }

  const username = usernameData.data.viewer.login;
  const organizations = usernameData.data.viewer.organizations.nodes.map(
    (org: any) => org.login
  );

  // Build a query to search for PRs with organizations
  let searchQuery = `is:pr author:${username}`;
  if (organizations.length > 0) {
    // Search in user's repos AND organizations
    const orgFilters = organizations
      .map((org: string) => `org:${org}`)
      .join(" OR ");
    searchQuery = `(is:pr author:${username}) AND (${orgFilters} OR user:${username})`;
  }

  // GraphQL query to search for PRs
  const query = `
    query {
      viewer {
        login
        contributionsCollection(from: "2025-01-01T00:00:00Z", to: "2025-12-31T23:59:59Z") {
          totalCommitContributions
          totalPullRequestContributions
          totalPullRequestReviewContributions
          totalIssueContributions
        }
      }
      search(query: "${searchQuery}", type: ISSUE, first: 100) {
        nodes {
          ... on PullRequest {
            createdAt
            mergedAt
            state
            additions
            deletions
            author {
              login
            }
            repository {
              isPrivate
              name
              owner {
                login
              }
            }
            comments {
              totalCount
            }
            reviews {
              totalCount
            }
          }
        }
      }
    }
  `;

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      `GitHub API error: ${errorData.message || response.statusText}`
    );
  }

  const data = await response.json();
  if (data.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(data.errors)}`);
  }

  // Retrieve the PRs
  const allPRs = data.data.search.nodes || [];

  // Filter only merged PRs in 2025
  const pullRequests2025 = allPRs.filter((pr: any) => {
    if (!pr.mergedAt) return false;
    const mergedYear = new Date(pr.mergedAt).getFullYear();
    return mergedYear === 2025;
  });

  // Calculer les stats
  const stats = {
    mergedPRs: pullRequests2025.length,
    totalComments: pullRequests2025.reduce((sum: number, pr: any) => {
      return (
        sum + (pr.comments?.totalCount || 0) + (pr.reviews?.totalCount || 0)
      );
    }, 0),
    linesAdded: pullRequests2025.reduce(
      (sum: number, pr: any) => sum + (pr.additions || 0),
      0
    ),
    linesDeleted: pullRequests2025.reduce(
      (sum: number, pr: any) => sum + (pr.deletions || 0),
      0
    ),
    username: username,
  };

  return stats;
}
