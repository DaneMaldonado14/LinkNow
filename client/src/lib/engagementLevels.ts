export interface EngagementLevel {
  level: number;
  name: string;
  minScore: number;
  maxScore: number;
  color: string;
  icon: string;
}

export const ENGAGEMENT_LEVELS: EngagementLevel[] = [
  {
    level: 1,
    name: "Newcomer",
    minScore: 0,
    maxScore: 29,
    color: "from-gray-400 to-gray-500",
    icon: "👋"
  },
  {
    level: 2,
    name: "Explorer",
    minScore: 30,
    maxScore: 79,
    color: "from-blue-400 to-blue-500",
    icon: "🔍"
  },
  {
    level: 3,
    name: "Connector",
    minScore: 80,
    maxScore: 149,
    color: "from-green-400 to-green-500",
    icon: "🤝"
  },
  {
    level: 4,
    name: "Networker",
    minScore: 150,
    maxScore: 249,
    color: "from-purple-400 to-purple-500",
    icon: "🌟"
  },
  {
    level: 5,
    name: "Influencer",
    minScore: 250,
    maxScore: 399,
    color: "from-orange-400 to-orange-500",
    icon: "🔥"
  },
  {
    level: 6,
    name: "Legend",
    minScore: 400,
    maxScore: Infinity,
    color: "from-primary to-chart-2",
    icon: "👑"
  }
];

export function getEngagementLevel(score: number): EngagementLevel {
  return ENGAGEMENT_LEVELS.find(
    level => score >= level.minScore && score <= level.maxScore
  ) || ENGAGEMENT_LEVELS[0];
}

export function getNextLevel(score: number): EngagementLevel | null {
  const currentLevel = getEngagementLevel(score);
  const currentIndex = ENGAGEMENT_LEVELS.findIndex(l => l.level === currentLevel.level);
  
  if (currentIndex < ENGAGEMENT_LEVELS.length - 1) {
    return ENGAGEMENT_LEVELS[currentIndex + 1];
  }
  
  return null;
}

export function getProgressToNextLevel(score: number): number {
  const currentLevel = getEngagementLevel(score);
  const nextLevel = getNextLevel(score);
  
  if (!nextLevel) return 100;
  
  const range = nextLevel.minScore - currentLevel.minScore;
  const progress = score - currentLevel.minScore;
  
  return Math.min(100, Math.round((progress / range) * 100));
}
