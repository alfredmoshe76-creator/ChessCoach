/**
 * Coach definitions for the chess coaching platform.
 * Each coach has a name, skill level (ELO range), and AI configuration.
 */

export interface Coach {
  id: string;
  name: string;
  title: string;
  avatar: string;
  elo: string;
  level: number; // 1-10
  depth: number; // AI search depth
  randomness: number; // 0-1, higher = more random moves
  aggression: number; // 0-1, how aggressive the AI plays
  description: string;
  specialty: string;
  color: string;
}

export const coaches: Coach[] = [
  {
    id: "beginner-pete",
    name: "Beginner Pete",
    title: "Novice Coach",
    avatar: "🐣",
    elo: "200-400",
    level: 1,
    depth: 1,
    randomness: 0.6,
    aggression: 0.1,
    description: "Perfect for your very first games. Pete plays slowly and makes frequent mistakes so you can practice basic tactics.",
    specialty: "Teaching basics",
    color: "from-green-400 to-emerald-500",
  },
  {
    id: "learner-lisa",
    name: "Learner Lisa",
    title: "Beginner Coach",
    avatar: "🌱",
    elo: "400-600",
    level: 2,
    depth: 1,
    randomness: 0.45,
    aggression: 0.15,
    description: "Lisa helps you learn piece values and basic checkmate patterns. She'll occasionally miss simple threats.",
    specialty: "Piece development",
    color: "from-lime-400 to-green-500",
  },
  {
    id: "student-sam",
    name: "Student Sam",
    title: "Elementary Coach",
    avatar: "📚",
    elo: "600-800",
    level: 3,
    depth: 2,
    randomness: 0.3,
    aggression: 0.2,
    description: "Sam knows basic tactics and will punish obvious blunders. Good practice for beginners ready for a challenge.",
    specialty: "Basic tactics",
    color: "from-teal-400 to-cyan-500",
  },
  {
    id: "intermediate-iris",
    name: "Intermediate Iris",
    title: "Club Player Coach",
    avatar: "♟️",
    elo: "800-1000",
    level: 4,
    depth: 2,
    randomness: 0.2,
    aggression: 0.3,
    description: "Iris plays like a solid club player. She understands positional play and will find tactical shots.",
    specialty: "Positional play",
    color: "from-blue-400 to-indigo-500",
  },
  {
    id: "tactical-tom",
    name: "Tactical Tom",
    title: "Advanced Coach",
    avatar: "⚡",
    elo: "1000-1300",
    level: 5,
    depth: 3,
    randomness: 0.15,
    aggression: 0.5,
    description: "Tom loves tactics! He'll find forks, pins, and skewers consistently. Great for sharpening your tactical vision.",
    specialty: "Tactical puzzles",
    color: "from-purple-400 to-violet-500",
  },
  {
    id: "strategic-sara",
    name: "Strategic Sara",
    title: "Expert Coach",
    avatar: "🧠",
    elo: "1300-1600",
    level: 6,
    depth: 3,
    randomness: 0.1,
    aggression: 0.35,
    description: "Sara excels at strategic planning and long-term positional advantages. She'll outplay you in the endgame.",
    specialty: "Endgame technique",
    color: "from-orange-400 to-amber-500",
  },
  {
    id: "master-max",
    name: "Master Max",
    title: "Candidate Master Coach",
    avatar: "🏆",
    elo: "1600-1900",
    level: 7,
    depth: 4,
    randomness: 0.05,
    aggression: 0.4,
    description: "Max plays at a Candidate Master level with deep positional understanding and precise calculation.",
    specialty: "Opening theory",
    color: "from-red-400 to-rose-500",
  },
  {
    id: "fm-fiona",
    name: "FM Fiona",
    title: "FIDE Master Coach",
    avatar: "👑",
    elo: "1900-2200",
    level: 8,
    depth: 4,
    randomness: 0.03,
    aggression: 0.45,
    description: "Fiona is a titled FIDE Master who combines deep calculation with practical play. A serious challenge for most players.",
    specialty: "Practical play",
    color: "from-pink-400 to-fuchsia-500",
  },
  {
    id: "gm-greg",
    name: "GM Greg",
    title: "Grandmaster Coach",
    avatar: "🌟",
    elo: "2200-2500",
    level: 9,
    depth: 5,
    randomness: 0.01,
    aggression: 0.5,
    description: "Greg is a Grandmaster-level coach with exceptional calculation and deep understanding of all positions.",
    specialty: "Deep calculation",
    color: "from-yellow-400 to-orange-500",
  },
  {
    id: "super-stockfish",
    name: "Super Stockfish",
    title: "Engine Coach",
    avatar: "🤖",
    elo: "2500+",
    level: 10,
    depth: 5,
    randomness: 0,
    aggression: 0.6,
    description: "The ultimate challenge. Playing at engine strength with perfect tactical vision. Only try this if you're very brave!",
    specialty: "Perfect play",
    color: "from-slate-500 to-gray-700",
  },
];

export function getCoachById(id: string): Coach | undefined {
  return coaches.find((c) => c.id === id);
}
