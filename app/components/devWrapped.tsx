"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { useState } from "react";
import {
  Container,
  Title,
  Text,
  Paper,
  TextInput,
  Textarea,
  Button,
  Group,
  Stack,
  NumberInput,
  Grid,
  Select,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { Download, Sparkles, Code, DollarSign } from "lucide-react";
import { dataForm } from "../types";

export default function DevWrapped() {
  const { data: session } = useSession();
  const [githubStats, setGithubStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<
    Array<{ id: number; name: string; url: string }>
  >([]);

  const handleGitHubConnect = async () => {
    if (!session) {
      // Déclencher OAuth
      await signIn("github", { callbackUrl: window.location.href });
    } else {
      // Récupérer les stats
      setLoading(true);
      try {
        const res = await fetch("/api/github/stats");
        const data = await res.json();
        setGithubStats(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
  };

  const form = useForm<dataForm>({
    initialValues: {
      // Slide 3: Réussites
      achievementSlide: {
        achievement1: "",
        achievement2: "",
        achievement3: "",
      },

      // Slide 4: Stats fun softskills
      softskillsSlide: {
        formations: 0,
        talks: 0,
        events: 0,
        newsletters: 0,
        articles: 0,
      },

      // Slide 6: Milestones 2025
      milestonesSlide: {
        milestone1Date: "",
        milestone1Description: "",
        milestone2Date: "",
        milestone2Description: "",
        milestone3Date: "",
        milestone3Description: "",
      },

      // Slide 7: Bingo 2026
      bingoSlide: {
        objectives: "",
      },
    },
    validate: {
      achievementSlide: {
        achievement1: (value) =>
          !value ? "At least one achievement is required" : null,
      },
      milestonesSlide: {
        milestone1Date: (value) =>
          !value ? "At least one milestone is required" : null,
        milestone1Description: (value) =>
          !value ? "Description required" : null,
      },
      bingoSlide: {
        objectives: (value) => {
          const items = value.split(",").filter((item) => item.trim());
          return items.length < 3 ? "Minimum 3 objectives required" : null;
        },
      },
    },
  });

  const handleGenerateImages = async (values: dataForm) => {
    const validation = form.validate();
    if (validation.hasErrors) return;

    setIsGenerating(true);

    try {
      // Préparer les données pour l'API
      const objectives = values.bingoSlide.objectives
        .split(",")
        .map((obj) => obj.trim())
        .filter(Boolean);

      const payload = {
        achievements: [
          values.achievementSlide.achievement1,
          values.achievementSlide.achievement2,
          values.achievementSlide.achievement3,
        ].filter(Boolean),

        softSkills: {
          formations: values.softskillsSlide.formations || 0,
          talks: values.softskillsSlide.talks || 0,
          events: values.softskillsSlide.events || 0,
          newsletters: values.softskillsSlide.newsletters || 0,
          articles: values.softskillsSlide.articles || 0,
        },

        milestones: [
          {
            date: values.milestonesSlide.milestone1Date,
            description: values.milestonesSlide.milestone1Description,
          },
          {
            date: values.milestonesSlide.milestone2Date,
            description: values.milestonesSlide.milestone2Description,
          },
          {
            date: values.milestonesSlide.milestone3Date,
            description: values.milestonesSlide.milestone3Description,
          },
        ].filter((m) => m.date && m.description),

        objectives2026: objectives,
      };

      console.log("Payload envoyé:", payload);

      const response = await fetch("/api/generate-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Error generating images");
      }
      const data = await response.json();
      setGeneratedImages(data.images);
    } catch (error) {
      console.error("Erreur lors de la génération:", error);
      alert("Une erreur est survenue lors de la génération des images");
    } finally {
      setIsGenerating(false);
    }
  };
  console.log("image", generatedImages);
  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(132deg,rgba(255, 246, 185, 1) 0%, rgba(190, 45, 16, 1) 48%, rgba(8, 144, 115, 1) 75%)",
      }}
    >
      <Container size="lg" py={60}>
        {/* Hero Section */}
        <Stack align="center" mb={60} style={{ textAlign: "center" }}>
          <Sparkles size={48} color="white" />
          <Title
            order={1}
            style={{ color: "white", fontSize: "3rem", fontWeight: 800 }}
          >
            Wrapped of the year
          </Title>
          <Text
            size="xl"
            style={{ color: "rgba(255,255,255,0.9)", maxWidth: 600 }}
          >
            Custom slides to celebrate and share your year.
          </Text>
        </Stack>

        {/* Features */}
        <Grid mb={60} gutter="xl">
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Paper
              p="xl"
              radius="md"
              style={{ textAlign: "center", height: "100%" }}
            >
              <Code size={32} style={{ color: "#089073", marginBottom: 16 }} />
              <Title order={3} size="h4" mb="xs">
                Customizable
              </Title>
              <Text c="dimmed">
                Fill the form with your achievements and goals
              </Text>
            </Paper>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Paper
              p="xl"
              radius="md"
              style={{ textAlign: "center", height: "100%" }}
            >
              <Sparkles
                size={32}
                style={{ color: "#089073", marginBottom: 16 }}
              />
              <Title order={3} size="h4" mb="xs">
                Ready-to-post
              </Title>
              <Text c="dimmed">
                Share your year in style on LinkedIn, Twitter, Intragram...
              </Text>
            </Paper>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Paper
              p="xl"
              radius="md"
              style={{ textAlign: "center", height: "100%" }}
            >
              <DollarSign
                size={32}
                style={{ color: "#089073", marginBottom: 16 }}
              />
              <Title order={3} size="h4" mb="xs">
                Free to use
              </Title>
              <Text c="dimmed">
                No registration required, generate your wrap instantly
              </Text>
            </Paper>
          </Grid.Col>
        </Grid>
        <Button onClick={handleGitHubConnect}>
          {session ? "Récupérer mes stats" : "Connexion GitHub"}
        </Button>
        {/* Form */}
        <Paper p="xl" radius="lg" shadow="xl">
          <form onSubmit={form.onSubmit(handleGenerateImages)}>
            <Stack gap="xl">
              <div>
                <Title order={2} size="h3" mb="xs" style={{ color: "#089073" }}>
                  1. My 3 greatest achievements of the year
                </Title>
                <Text size="sm" c="dimmed" mb="md">
                  It's not required to have 3, but I'm sure you have 3 !
                </Text>
                <Stack gap="md">
                  <TextInput
                    label="Achievement #1"
                    description="Max 100 characters"
                    placeholder="Ex: I obtained my AWS certification"
                    {...form.getInputProps("achievementSlide.achievement1")}
                    maxLength={100}
                    required
                  />
                  <TextInput
                    label="Achievement #2"
                    description="Max 100 characters"
                    placeholder="Ex: I launched my side project in production"
                    maxLength={100}
                    {...form.getInputProps("achievementSlide.achievement2")}
                  />
                  <TextInput
                    label="Achievement #3"
                    description="Max 100 characters"
                    placeholder="Ex: I contributed to an open source project"
                    maxLength={100}
                    {...form.getInputProps("achievementSlide.achievement3")}
                  />
                </Stack>
              </div>

              <div>
                <Title order={2} size="h3" mb="xs" style={{ color: "#089073" }}>
                  2. My fun softskills stats
                </Title>
                <Text size="sm" c="dimmed" mb="md">
                  Fields are optional, if there is nothing, we will find a way
                  to fill it :)
                </Text>
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <NumberInput
                      label="Trainings attended"
                      placeholder="0"
                      min={0}
                      {...form.getInputProps("softskillsSlide.formations")}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <NumberInput
                      label="Talks given"
                      placeholder="0"
                      min={0}
                      {...form.getInputProps("softskillsSlide.talks")}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <NumberInput
                      label="Événements suivis"
                      placeholder="0"
                      min={0}
                      {...form.getInputProps("softskillsSlide.events")}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <NumberInput
                      label="Newsletters sent"
                      placeholder="0"
                      min={0}
                      {...form.getInputProps("softskillsSlide.newsletters")}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <NumberInput
                      label="Articles written"
                      placeholder="0"
                      min={0}
                      {...form.getInputProps("softskillsSlide.articles")}
                    />
                  </Grid.Col>
                </Grid>
              </div>

              <div>
                <Title order={2} size="h3" mb="xs" style={{ color: "#089073" }}>
                  3. Milestones 2025
                </Title>
                <Stack gap="md">
                  <Group grow align="flex-start">
                    <Select
                      label="Month #1"
                      placeholder="Ex: March"
                      data={[
                        "January",
                        "February",
                        "March",
                        "April",
                        "May",
                        "June",
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December",
                      ]}
                      {...form.getInputProps("milestonesSlide.milestone1Date")}
                      required
                    />
                    <TextInput
                      label="Description"
                      placeholder="Ex: First PR merged"
                      {...form.getInputProps(
                        "milestonesSlide.milestone1Description"
                      )}
                      required
                    />
                  </Group>
                  <Group grow align="flex-start">
                    <Select
                      label="Month #2"
                      placeholder="Ex: June"
                      data={[
                        "January",
                        "February",
                        "March",
                        "April",
                        "May",
                        "June",
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December",
                      ]}
                      {...form.getInputProps("milestonesSlide.milestone2Date")}
                    />
                    <TextInput
                      label="Description"
                      placeholder="Ex: Promotion to senior developer"
                      {...form.getInputProps(
                        "milestonesSlide.milestone2Description"
                      )}
                    />
                  </Group>
                  <Group grow align="flex-start">
                    <Select
                      label="Month #3"
                      placeholder="Ex: September"
                      data={[
                        "January",
                        "February",
                        "March",
                        "April",
                        "May",
                        "June",
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December",
                      ]}
                      {...form.getInputProps("milestonesSlide.milestone3Date")}
                    />
                    <TextInput
                      label="Description"
                      placeholder="Ex: Speaker at a conference"
                      {...form.getInputProps(
                        "milestonesSlide.milestone3Description"
                      )}
                    />
                  </Group>
                </Stack>
              </div>

              <div>
                <Title order={2} size="h3" mb="xs" style={{ color: "#089073" }}>
                  4. Bingo 2026 - My objectives
                </Title>
                <Text size="sm" c="dimmed" mb="md">
                  Enter between 3 and 12 objectives separated by commas
                </Text>
                <Textarea
                  label="Objectives (separated by commas)"
                  placeholder="Learn Rust, Contribute to open source, Launch my SaaS, Speak at a conference..."
                  {...form.getInputProps("bingoSlide.objectives")}
                  minRows={4}
                  required
                />
              </div>

              <Button
                type="submit"
                size="lg"
                loading={isGenerating}
                leftSection={<Download size={20} />}
                style={{
                  background: "#089073",
                }}
              >
                {isGenerating
                  ? "Generation in progress..."
                  : "Create my Wrapped 2025"}
              </Button>
            </Stack>
          </form>

          {generatedImages.length > 0 && (
            <div
              style={{
                marginTop: 40,
                padding: 20,
                background: "#f8f9fa",
                borderRadius: 8,
              }}
            >
              <Title order={3} mb="md">
                Tes images sont prêtes !
              </Title>
              <Text mb="md">Clique sur chaque image pour la télécharger</Text>
              <Grid gutter="lg">
                {generatedImages.map((img) => (
                  <Grid.Col key={img.id} span={{ base: 12, sm: 6, md: 4 }}>
                    <Paper
                      p="md"
                      radius="md"
                      shadow="sm"
                      style={{
                        cursor: "pointer",
                        transition: "transform 0.2s, box-shadow 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-4px)";
                        e.currentTarget.style.boxShadow =
                          "0 8px 16px rgba(0,0,0,0.1)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow =
                          "0 1px 3px rgba(0,0,0,0.1)";
                      }}
                      onClick={() => {
                        // Télécharger l'image
                        const link = document.createElement("a");
                        link.href = img.url;
                        link.download = img.name;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                    >
                      {/* Preview de l'image */}
                      <div
                        style={{
                          position: "relative",
                          width: "100%",
                          paddingBottom: "100%", // Ratio 1:1
                          background: "#f8f9fa",
                          borderRadius: 8,
                          overflow: "hidden",
                          marginBottom: 12,
                        }}
                      >
                        <img
                          src={img.url}
                          alt={img.name}
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </div>

                      {/* Nom et bouton */}
                      <Group justify="space-between" align="center">
                        <Text size="sm" fw={500} style={{ flex: 1 }}>
                          {img.name}
                        </Text>
                        <Download
                          size={18}
                          style={{ color: "#667eea", flexShrink: 0 }}
                        />
                      </Group>
                    </Paper>
                  </Grid.Col>
                ))}
              </Grid>

              {/* Bouton pour tout télécharger */}
              <Group justify="center" mt="xl">
                <Button
                  size="md"
                  variant="outline"
                  leftSection={<Download size={20} />}
                  onClick={() => {
                    generatedImages.forEach((img, index) => {
                      setTimeout(() => {
                        const link = document.createElement("a");
                        link.href = img.url;
                        link.download = img.name;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }, index * 300); // Délai entre chaque téléchargement
                    });
                  }}
                >
                  Tout télécharger ({generatedImages.length} images)
                </Button>
              </Group>
            </div>
          )}
        </Paper>

        {/* Footer */}
        <Text ta="center" mt={60} style={{ color: "rgba(255,255,255,0.8)" }}>
          Made with ❤️ by Dre-Drey
        </Text>
      </Container>
    </div>
  );
}
