export type dataForm = {
  // Slide 3: Réussites
  achievementSlide: {
    achievement1: string;
    achievement2: string;
    achievement3: string;
  };

  // Slide 4: Stats fun softskills
  softskillsSlide: {
    formations: number;
    talks: number;
    events: number;
    newsletters: number;
    articles: number;
  };

  // Slide 6: Milestones 2025
  milestonesSlide: {
    milestone1Date: string;
    milestone1Description: string;
    milestone2Date: string;
    milestone2Description: string;
    milestone3Date: string;
    milestone3Description: string;
  };

  // Slide 7: Bingo 2026
  bingoSlide: {
    objectives: string;
  };
};
