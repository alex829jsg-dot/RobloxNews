export type NewsCategory = "update" | "event" | "announcement" | "community";

export type Article = {
  id: string;
  title: string;
  excerpt: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  category: NewsCategory;
  gameName: string;
  gameSlug: string;
  imageUrl?: string;
  verified: boolean;
};

export type NewsSource = {
  name: string;
  feedUrl: string;
  category: NewsCategory;
  gameName: string;
  gameSlug: string;
  trusted: boolean;
};
