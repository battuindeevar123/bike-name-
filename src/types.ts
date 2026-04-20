export interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  cover: string;
}

export interface GameState {
  score: number;
  isGameOver: boolean;
  isStarted: boolean;
}
