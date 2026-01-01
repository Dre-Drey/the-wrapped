import {
  Modal,
  ActionIcon,
  Paper,
  Group,
  Text,
  Button,
  Title,
  Flex,
} from "@mantine/core";
import { ChevronLeft, ChevronRight, Download, Share2, X } from "lucide-react";
import JSZip from "jszip";

type ImagesModalProps = {
  modalOpened: boolean;
  setModalOpened: (opened: boolean) => void;
  currentImageIndex: number;
  generatedImages: {
    id: number;
    url: string;
    name: string;
  }[];
  setCurrentImageIndex: (index: number | ((prev: number) => number)) => void;
};

export function ImagesModal({
  modalOpened,
  setModalOpened,
  currentImageIndex,
  generatedImages,
  setCurrentImageIndex,
}: ImagesModalProps) {
  const downloadImage = (url: string, name: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAllImages = async () => {
    try {
      const zip = new JSZip();
      const folder = zip.folder("wrapped-images");

      // Récupérer toutes les images et les ajouter au ZIP
      for (const img of generatedImages) {
        const response = await fetch(img.url);
        const blob = await response.blob();
        folder?.file(img.name, blob);
      }

      // Générer le fichier ZIP
      const content = await zip.generateAsync({ type: "blob" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(content);
      link.download = "wrapped-2025.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error("Error creating ZIP file:", error);
      alert("Error downloading images as ZIP");
    }
  };

  // const shareOnInstagram = () => {
  //   alert(
  //     "Download the images and share them on Instagram from your mobile app!"
  //   );
  // };

  // const shareOnLinkedIn = () => {
  //   window.open("https://www.linkedin.com/feed/", "_blank");
  //   alert("Your images are ready! Upload them to your LinkedIn post.");
  // };

  const goToNextImage = () => {
    setCurrentImageIndex((prev: number) =>
      prev < generatedImages.length ? prev + 1 : prev
    );
  };

  const goToPreviousImage = () => {
    setCurrentImageIndex((prev: number) => (prev > 0 ? prev - 1 : prev));
  };

  const isLastSlide = currentImageIndex === generatedImages.length;

  return (
    <Modal
      opened={modalOpened}
      onClose={() => setModalOpened(false)}
      withCloseButton={false}
      size="100%"
      radius="md"
      padding={0}
      styles={{
        content: {
          background: "transparent",
          border: "none",
          overflow: "hidden",
        },
        body: {
          padding: 0,
        },
      }}
    >
      <div
        style={{
          position: "relative",
          background: "rgba(0, 0, 0, 0.8)",
          borderRadius: "8px",
          padding: "20px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "600px",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        {!isLastSlide ? (
          <>
            {/* Navigation Arrows */}
            {currentImageIndex > 0 && (
              <ActionIcon
                variant="filled"
                color="dark"
                size="xl"
                radius="xl"
                style={{
                  position: "absolute",
                  left: 20,
                  zIndex: 100,
                }}
                onClick={goToPreviousImage}
              >
                <ChevronLeft size={24} />
              </ActionIcon>
            )}

            {/* Current Image */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
                padding: "40px 20px",
                width: "100%",
                maxWidth: "600px",
              }}
            >
              <Paper
                shadow="xl"
                radius="md"
                style={{
                  width: "100%",
                  maxWidth: "500px",
                  aspectRatio: "1 / 1",
                  overflow: "hidden",
                }}
              >
                <img
                  src={generatedImages[currentImageIndex]?.url}
                  alt={generatedImages[currentImageIndex]?.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </Paper>

              <Group gap="md" wrap="wrap" justify="center">
                <Text size="sm" c="white" fw={500}>
                  {currentImageIndex + 1} / {generatedImages.length}
                </Text>
                <Button
                  variant="light"
                  leftSection={<Download size={18} />}
                  onClick={() =>
                    downloadImage(
                      generatedImages[currentImageIndex].url,
                      generatedImages[currentImageIndex].name
                    )
                  }
                  styles={{
                    root: { flexShrink: 0 },
                  }}
                >
                  Download this image
                </Button>
              </Group>
            </div>

            {currentImageIndex < generatedImages.length && (
              <ActionIcon
                variant="filled"
                color="dark"
                size="xl"
                radius="xl"
                style={{
                  position: "absolute",
                  right: 20,
                  zIndex: 100,
                }}
                onClick={goToNextImage}
              >
                <ChevronRight size={24} />
              </ActionIcon>
            )}
          </>
        ) : (
          /* Final slide with all images and CTAs */
          <div
            style={{
              width: "100%",
              padding: "40px 20px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 30,
            }}
          >
            <Title order={2} c="white" ta="center">
              Your Wrapped is ready!
            </Title>

            {/* All images preview */}
            <div
              style={{
                width: "100%",
                maxWidth: "800px",
                overflowX: "auto",
                overflowY: "hidden",
              }}
            >
              <Flex
                wrap="nowrap"
                style={{
                  gap: "12px",
                  minWidth: "min-content",
                }}
              >
                {generatedImages.map((img, index) => (
                  <div
                    key={index}
                    style={{
                      flexShrink: 0,
                      width: "150px",
                      height: "150px",
                      position: "relative",
                      overflow: "hidden",
                      cursor: "pointer",
                      borderRadius: "8px",
                    }}
                    onClick={() => setCurrentImageIndex(index)}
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
                ))}
              </Flex>
            </div>

            {/* CTAs */}
            <Flex
              gap="md"
              direction={{ base: "column", sm: "row" }}
              style={{ width: "100%", maxWidth: "800px" }}
            >
              {/* <Button
                size="md"
                variant="gradient"
                gradient={{ from: "pink", to: "purple" }}
                leftSection={<Share2 size={20} />}
                fullWidth
                onClick={shareOnInstagram}
              >
                <Text size="md" style={{ whiteSpace: "normal" }}>
                  Share on Instagram
                </Text>
              </Button>
              <Button
                size="md"
                variant="gradient"
                gradient={{ from: "blue", to: "cyan" }}
                leftSection={<Share2 size={20} />}
                fullWidth
                onClick={shareOnLinkedIn}
              >
                <Text style={{ whiteSpace: "normal" }}>Share on LinkedIn</Text>
              </Button> */}
              <Button
                size="md"
                variant="filled"
                color="dark"
                leftSection={<Download size={20} />}
                fullWidth
                onClick={downloadAllImages}
              >
                <Text style={{ whiteSpace: "normal" }}>Download images</Text>
              </Button>
            </Flex>
          </div>
        )}

        {/* Close button */}
        <ActionIcon
          variant="filled"
          color="dark"
          size="lg"
          radius="xl"
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            zIndex: 1000,
          }}
          onClick={() => setModalOpened(false)}
        >
          <X size={20} />
        </ActionIcon>
      </div>
    </Modal>
  );
}
