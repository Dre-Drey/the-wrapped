"use client";

import { useEffect, useState } from "react";
import { GitHubStatsButton } from "./GithubStatsButton";
import {
  Container,
  Title,
  Text,
  Paper,
  TextInput,
  Button,
  Group,
  Stack,
  NumberInput,
  Grid,
  Select,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { Sparkles, Code, DollarSign, Plus } from "lucide-react";
import { dataForm } from "../types";
import type { GitHubStats } from "@/types/github";
import { ImagesModal } from "./ImagesModal";

const STORAGE_KEY = "devWrappedDraft";

export default function DevWrapped() {
  const [githubStats, setGithubStats] = useState<GitHubStats | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<
    Array<{ id: number; name: string; url: string }>
  >([]);
  const [modalOpened, setModalOpened] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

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
        milestone1Date: "0",
        milestone1Description: "",
        milestone2Date: "0",
        milestone2Description: "",
      },

      // Slide 7: Bingo 2026
      bingoSlide: {
        objectives: ["", "", "", ""],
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
        objectives: (value: string[]) => {
          const filledObjectives = value.filter((obj) => obj.trim());
          if (filledObjectives.length < 3) {
            return "Minimum 3 objectives required";
          }
          if (filledObjectives.length > 12) {
            return "Maximum 12 objectives allowed";
          }
          return null;
        },
      },
    },
  });

  // Hydrate form with any existing draft from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedDraft = window.localStorage.getItem(STORAGE_KEY);
    if (!storedDraft) return;

    try {
      const parsedDraft = JSON.parse(storedDraft);
      form.setValues(parsedDraft);
    } catch (error) {
      console.error("Error loading draft from localStorage", error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist draft to localStorage on changes (debounced)
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const timeoutId = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form.values));
      } catch (error) {
        console.error("Error saving draft to localStorage", error);
      }
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [form.values]);

  const handleGenerateImages = async (values: dataForm) => {
    const validation = form.validate();
    if (validation.hasErrors) return;

    setIsGenerating(true);

    try {
      // Prepare data for the API
      const objectives = values.bingoSlide.objectives
        .map((obj) => obj.trim())
        .filter(Boolean);

      const getSortedMilestones = (
        milestonesValues: dataForm["milestonesSlide"]
      ) => {
        if (
          values.milestonesSlide.milestone2Date <
          values.milestonesSlide.milestone1Date
        ) {
          return [
            {
              date: values.milestonesSlide.milestone2Date,
              description: values.milestonesSlide.milestone2Description,
            },
            {
              date: values.milestonesSlide.milestone1Date,
              description: values.milestonesSlide.milestone1Description,
            },
          ];
        }
        return [
          {
            date: values.milestonesSlide.milestone1Date,
            description: values.milestonesSlide.milestone1Description,
          },
          {
            date: values.milestonesSlide.milestone2Date,
            description: values.milestonesSlide.milestone2Description,
          },
        ];
      };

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

        milestones: getSortedMilestones(values.milestonesSlide),

        objectives2026: objectives,
      };

      const response = await fetch("/api/generate-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          githubStats,
        }),
      });

      if (!response.ok) {
        throw new Error("Error generating images");
      }
      const data = await response.json();
      setGeneratedImages(data.images);
      setModalOpened(true);
      setCurrentImageIndex(0);
    } catch (error) {
      console.error("Error generating images:", error);
      alert("An error occurred while generating images");
    } finally {
      setIsGenerating(false);
    }
  };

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
                        { value: "0", label: "January" },
                        { value: "1", label: "February" },
                        { value: "2", label: "March" },
                        { value: "3", label: "April" },
                        { value: "4", label: "May" },
                        { value: "5", label: "June" },
                        { value: "6", label: "July" },
                        { value: "7", label: "August" },
                        { value: "8", label: "September" },
                        { value: "9", label: "October" },
                        { value: "10", label: "November" },
                        { value: "11", label: "December" },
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
                      maxLength={100}
                      required
                    />
                  </Group>
                  <Group grow align="flex-start">
                    <Select
                      label="Month #2"
                      placeholder="Ex: June"
                      data={[
                        { value: "0", label: "January" },
                        { value: "1", label: "February" },
                        { value: "2", label: "March" },
                        { value: "3", label: "April" },
                        { value: "4", label: "May" },
                        { value: "5", label: "June" },
                        { value: "6", label: "July" },
                        { value: "7", label: "August" },
                        { value: "8", label: "September" },
                        { value: "9", label: "October" },
                        { value: "10", label: "November" },
                        { value: "11", label: "December" },
                      ]}
                      {...form.getInputProps("milestonesSlide.milestone2Date")}
                      required
                    />
                    <TextInput
                      label="Description"
                      placeholder="Ex: Promotion to senior developer"
                      maxLength={100}
                      {...form.getInputProps(
                        "milestonesSlide.milestone2Description"
                      )}
                      required
                    />
                  </Group>
                </Stack>
              </div>

              <div>
                <Title order={2} size="h3" mb="xs" style={{ color: "#089073" }}>
                  4. My objectives for 2026
                </Title>
                <Text size="sm" c="dimmed" mb="md">
                  Add between 3 and 12 objectives for 2026
                </Text>
                <Grid>
                  {form.values.bingoSlide.objectives.map((_, index) => (
                    <Grid.Col key={index} span={{ base: 12, md: 6 }}>
                      <TextInput
                        label={`Objective #${index + 1}`}
                        placeholder={`Ex: Learn a new technology, Build my side project...`}
                        {...form.getInputProps(
                          `bingoSlide.objectives.${index}`
                        )}
                        required={index < 3}
                      />
                    </Grid.Col>
                  ))}

                  {form.values.bingoSlide.objectives.length < 12 && (
                    <Grid.Col
                      span={{ base: 12, md: 6 }}
                      style={{ display: "flex", alignItems: "flex-end" }}
                    >
                      <Button
                        variant="light"
                        leftSection={<Plus size={20} />}
                        onClick={() => {
                          form.setFieldValue("bingoSlide.objectives", [
                            ...form.values.bingoSlide.objectives,
                            "",
                          ]);
                        }}
                      >
                        Add another objective
                      </Button>
                    </Grid.Col>
                  )}

                  {form.values.bingoSlide.objectives.length > 3 && (
                    <Group grow>
                      {form.values.bingoSlide.objectives.map((_, index) => (
                        <Button
                          key={`remove-${index}`}
                          variant="subtle"
                          color="red"
                          size="xs"
                          onClick={() => {
                            const newObjectives =
                              form.values.bingoSlide.objectives.filter(
                                (_, i) => i !== index
                              );
                            form.setFieldValue(
                              "bingoSlide.objectives",
                              newObjectives
                            );
                          }}
                          style={{ display: "none" }}
                        />
                      ))}
                    </Group>
                  )}
                </Grid>
              </div>
              <GitHubStatsButton
                onStatsRetrieved={setGithubStats}
                githubStats={githubStats}
              />

              <Button
                type="submit"
                size="lg"
                loading={isGenerating}
                leftSection={<Sparkles size={20} />}
                style={{
                  background: "#089073",
                }}
              >
                <Text size="md">
                  {isGenerating
                    ? "Generating your wrap..."
                    : "Generate my wrap"}
                </Text>
              </Button>
            </Stack>
          </form>

          {/* Modal for Generated Images */}
          <ImagesModal
            modalOpened={modalOpened}
            setModalOpened={setModalOpened}
            currentImageIndex={currentImageIndex}
            generatedImages={generatedImages}
            setCurrentImageIndex={setCurrentImageIndex}
          />
        </Paper>

        {/* Footer */}
        <Text ta="center" mt={60} style={{ color: "rgba(255,255,255,0.8)" }}>
          Made with ❤️ by Dre-Drey
        </Text>
      </Container>
    </div>
  );
}
