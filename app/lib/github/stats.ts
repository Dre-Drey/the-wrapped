// export async function fetchGitHubStats(token: string) {
//   const query = `
//     query {
//       viewer {
//         contributionsCollection(from: "2025-01-01T00:00:00Z", to: "2025-12-31T23:59:59Z") {
//           totalCommitContributions
//           totalPullRequestContributions
//           totalPullRequestReviewContributions
//         }
//         pullRequests(first: 100, states: MERGED, orderBy: {field: CREATED_AT, direction: DESC}) {
//           nodes {
//             mergedAt
//             additions
//             deletions
//             reviews(first: 100) {
//               totalCount
//             }
//           }
//         }
//       }
//     }
//   `

//   const response = await fetch('https://api.github.com/graphql', {
//     method: 'POST',
//     headers: {
//       'Authorization': `Bearer ${token}`,
//       'Content-Type': 'application/json',
//     },
//     body: JSON.stringify({ query }),
//   })

//   const data = await response.json()

//   // Parser et filtrer les données 2025
//   const stats = calculateStats(data)
//   return stats
// }

// function calculateStats(data: any) {
//   const prs = data.data.viewer.pullRequests.nodes.filter(pr =>
//     pr.mergedAt && new Date(pr.mergedAt).getFullYear() === 2025
//   )

//   return {
//     mergedPRs: prs.length,
//     totalComments: prs.reduce((sum, pr) => sum + pr.reviews.totalCount, 0),
//     linesAdded: prs.reduce((sum, pr) => sum + pr.additions, 0),
//     linesDeleted: prs.reduce((sum, pr) => sum + pr.deletions, 0),
//   }
// }

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../api/auth/[...nextauth]/route'

export async function GET(req: NextRequest) {
  // Vérifier que l'utilisateur est authentifié
  const session = await getServerSession(authOptions)
  
  if (!session?.accessToken) {
    return NextResponse.json(
      { error: 'Non authentifié. Connectez-vous avec GitHub.' },
      { status: 401 }
    )
  }

  try {
    console.log('🔍 Récupération des stats GitHub...')
    const stats = await fetchGitHubStats(session.accessToken)
    console.log('✅ Stats récupérées:', stats)
    return NextResponse.json(stats)
  } catch (error: any) {
    console.error('❌ Erreur GitHub API:', error.message)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des stats GitHub', details: error.message },
      { status: 500 }
    )
  }
}

async function fetchGitHubStats(token: string) {
  // GraphQL query pour récupérer toutes les données en une seule requête
  const query = `
    query {
      viewer {
        login
        contributionsCollection(from: "2025-01-01T00:00:00Z", to: "2025-12-31T23:59:59Z") {
          totalCommitContributions
          totalPullRequestContributions
          totalPullRequestReviewContributions
        }
        pullRequests(first: 100, states: MERGED, orderBy: {field: CREATED_AT, direction: DESC}) {
          totalCount
          nodes {
            createdAt
            mergedAt
            additions
            deletions
            comments(first: 100) {
              totalCount
            }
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

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(`GitHub API error: ${errorData.message || response.statusText}`)
  }

  const data = await response.json()

  if (data.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(data.errors)}`)
  }

  // Filtrer uniquement les PRs mergées en 2025
  const pullRequests2025 = data.data.viewer.pullRequests.nodes.filter((pr: any) => {
    if (!pr.mergedAt) return false
    const mergedYear = new Date(pr.mergedAt).getFullYear()
    return mergedYear === 2025
  })

  // Calculer les stats
  const stats = {
    mergedPRs: pullRequests2025.length,
    totalComments: pullRequests2025.reduce((sum: number, pr: any) => {
      return sum + (pr.comments?.totalCount || 0) + (pr.reviews?.totalCount || 0)
    }, 0),
    linesAdded: pullRequests2025.reduce((sum: number, pr: any) => sum + (pr.additions || 0), 0),
    linesDeleted: pullRequests2025.reduce((sum: number, pr: any) => sum + (pr.deletions || 0), 0),
    username: data.data.viewer.login,
  }

  return stats
}