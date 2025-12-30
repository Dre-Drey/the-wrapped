"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { Button, Card, Text, Group, Stack, Loader, Alert } from "@mantine/core";
import { Github, CircleAlert } from "lucide-react";
import type { GitHubStats } from "@/types/github";

export function GitHubStatsButton({
  onStatsRetrieved, githubStats,
}: {
  onStatsRetrieved: (stats: GitHubStats) => void;
  githubStats: GitHubStats | null;
}) {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handleGitHubConnect = async () => {
    // Si pas connecté, déclencher OAuth
    if (!session) {
      await signIn("github", {
        callbackUrl: window.location.href,
        redirect: true,
      });
      return;
    }

    // Si connecté, récupérer les stats
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/github/stats");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Erreur lors de la récupération des stats"
        );
      }

      const data: GitHubStats = await response.json();
      onStatsRetrieved(data);
    } catch (err: any) {
      console.error("Erreur GitHub:", err);
      setError(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  // État de chargement de la session
  if (status === "loading") {
    return (
      <Card withBorder p="md" radius="md">
        <Group>
          <Loader size="sm" />
          <Text size="sm" c="dimmed">
            Vérification de la connexion...
          </Text>
        </Group>
      </Card>
    );
  }

  return (
    <Stack gap="md">
      {/* Bouton principal */}
      <Button
        leftSection={<Github size={20} />}
        variant={githubStats ? "light" : "filled"}
        color={githubStats ? "green" : "dark"}
        size="lg"
        onClick={handleGitHubConnect}
        loading={loading}
        fullWidth
      >
        {loading && "Récupération de vos exploits 2025..."}
        {!loading && !session && "Connecter GitHub"}
        {!loading && session && !githubStats && "Récupérer mes stats GitHub"}
        {!loading && githubStats && "✓ Stats GitHub ajoutées"}
      </Button>

      {/* Message d'erreur */}
      {error && (
        <Alert
          icon={<CircleAlert size={16} />}
          title="Erreur"
          color="red"
          variant="light"
        >
          {error}
        </Alert>
      )}

      {/* Affichage des stats */}
      {githubStats && (
        <Card withBorder p="lg" radius="md" bg="gray.0">
          <Stack gap="xs">
            <Group justify="space-between">
              <Text fw={500} size="sm">
                GitHub Stats 2025
              </Text>
              <Text size="xs" c="dimmed">
                @{githubStats.username}
              </Text>
            </Group>

            <Group grow mt="xs">
              <Stack gap={4} align="center">
                <Text size="xl" fw={700} c="blue">
                  {githubStats.mergedPRs}
                </Text>
                <Text size="xs" c="dimmed">
                  PRs mergées
                </Text>
              </Stack>

              <Stack gap={4} align="center">
                <Text size="xl" fw={700} c="grape">
                  {githubStats.totalComments}
                </Text>
                <Text size="xs" c="dimmed">
                  Commentaires
                </Text>
              </Stack>
            </Group>

            <Group grow mt="xs">
              <Stack gap={4} align="center">
                <Text size="xl" fw={700} c="green">
                  +{githubStats.linesAdded.toLocaleString()}
                </Text>
                <Text size="xs" c="dimmed">
                  Lignes ajoutées
                </Text>
              </Stack>

              <Stack gap={4} align="center">
                <Text size="xl" fw={700} c="red">
                  -{githubStats.linesDeleted.toLocaleString()}
                </Text>
                <Text size="xs" c="dimmed">
                  Lignes supprimées
                </Text>
              </Stack>
            </Group>

            <Button
              variant="subtle"
              size="xs"
              onClick={handleGitHubConnect}
              mt="xs"
            >
              Actualiser
            </Button>
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
