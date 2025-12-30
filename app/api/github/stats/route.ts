import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

export async function GET(req: NextRequest) {
  const session = await getServerSession()
  
  if (!session?.accessToken) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  try {
    // Utiliser l'access token pour appeler GitHub API
    const stats = await fetchGitHubStats(session.accessToken)
    return NextResponse.json(stats)
  } catch (error) {
    return NextResponse.json({ error: 'Erreur GitHub API' }, { status: 500 })
  }
}

async function fetchGitHubStats(token: string) {
  // Logique de récupération des stats (voir ci-dessous)
}