"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { Button, Card, Text, Group, Stack, Loader, Alert } from "@mantine/core";
import { Github, CircleAlert } from "lucide-react";
import type { GitHubStats } from "@/types/github";

export function GitHubStatsButton({
  onStatsRetrieved,
  githubStats,
}: {
  onStatsRetrieved: (stats: GitHubStats) => void;
  githubStats: GitHubStats | null;
}) {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGitHubConnect = async () => {
    // OAuth if not connected
    if (!session) {
      await signIn("github", {
        callbackUrl: window.location.href,
        redirect: true,
      });
      return;
    }

    // If connected, fetch stats
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/github/stats");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error fetching GitHub stats");
      }

      const data: GitHubStats = await response.json();
      onStatsRetrieved(data);
    } catch (err: any) {
      console.error("GitHub error:", err);
      setError(err.message || "An error occurred");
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
            Checking connection...
          </Text>
        </Group>
      </Card>
    );
  }

  return (
    <Stack gap="md">
      <Button
        leftSection={<Github size={20} />}
        variant={githubStats ? "light" : "filled"}
        color={githubStats ? "green" : "dark"}
        size="lg"
        onClick={handleGitHubConnect}
        loading={loading}
        fullWidth
        styles={{
          label: {
            whiteSpace: "normal",
            wordBreak: "break-word",
          },
        }}
      >
        {loading && <Text size="md">Fetching your 2025 exploits...</Text>}
        {!loading && !session && <Text size="md">Connect GitHub</Text>}
        {!loading && session && !githubStats && (
          <Text size="md">Add my GitHub stats to the wrap</Text>
        )}
        {!loading && githubStats && <Text size="md">✓ GitHub stats added</Text>}
      </Button>

      {/* Error message */}
      {error && (
        <Alert
          icon={<CircleAlert size={16} />}
          title="Error"
          color="red"
          variant="light"
        >
          {error}
        </Alert>
      )}

      {/* Display stats */}
      {githubStats && (
        <Card withBorder p="lg" radius="md" bg="gray.0">
          <Stack gap="xs">
            <Text fw={500} size="sm" c="dimmed" ta="center">
              These stats will be used to generate your GitHub 2025 image
            </Text>

            <Group grow mt="xs">
              <Stack gap={4} align="center">
                <Text size="xl" fw={700} c="blue">
                  {githubStats.mergedPRs}
                </Text>
                <Text size="xs" c="dimmed">
                  Merged PRs
                </Text>
              </Stack>

              <Stack gap={4} align="center">
                <Text size="xl" fw={700} c="grape">
                  {githubStats.totalComments}
                </Text>
                <Text size="xs" c="dimmed">
                  Comments received
                </Text>
              </Stack>
            </Group>

            <Group grow mt="xs">
              <Stack gap={4} align="center">
                <Text size="xl" fw={700} c="green">
                  +{githubStats.linesAdded.toLocaleString()}
                </Text>
                <Text size="xs" c="dimmed">
                  Lines of code added
                </Text>
              </Stack>

              <Stack gap={4} align="center">
                <Text size="xl" fw={700} c="red">
                  -{githubStats.linesDeleted.toLocaleString()}
                </Text>
                <Text size="xs" c="dimmed">
                  Lines of code deleted
                </Text>
              </Stack>
            </Group>

            <Button
              variant="subtle"
              size="xs"
              onClick={handleGitHubConnect}
              mt="xs"
            >
              Refresh
            </Button>
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
