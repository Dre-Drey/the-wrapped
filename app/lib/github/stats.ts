export async function fetchGitHubStats(token: string) {
  const query = `
    query {
      viewer {
        contributionsCollection(from: "2025-01-01T00:00:00Z", to: "2025-12-31T23:59:59Z") {
          totalCommitContributions
          totalPullRequestContributions
          totalPullRequestReviewContributions
        }
        pullRequests(first: 100, states: MERGED, orderBy: {field: CREATED_AT, direction: DESC}) {
          nodes {
            mergedAt
            additions
            deletions
            reviews(first: 100) {
              totalCount
            }
          }
        }
      }
    }
  `

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  })

  const data = await response.json()
  
  // Parser et filtrer les données 2025
  const stats = calculateStats(data)
  return stats
}

function calculateStats(data: any) {
  const prs = data.data.viewer.pullRequests.nodes.filter(pr => 
    pr.mergedAt && new Date(pr.mergedAt).getFullYear() === 2025
  )

  return {
    mergedPRs: prs.length,
    totalComments: prs.reduce((sum, pr) => sum + pr.reviews.totalCount, 0),
    linesAdded: prs.reduce((sum, pr) => sum + pr.additions, 0),
    linesDeleted: prs.reduce((sum, pr) => sum + pr.deletions, 0),
  }
}