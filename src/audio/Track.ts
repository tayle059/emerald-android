export type Track = {
  id: string;
  title: string;
  artist?: string;
  url: string; // remote or local asset URI
  artworkUrl?: string;
  durationMillis?: number;
};

