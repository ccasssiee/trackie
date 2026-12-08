export type Category = "food" | "book" | "screen" | "place";
export type Status = "backlog" | "done";

export interface Criterion { key: string; label: string; max: number }

// Each category is rated on its own terms, not one universal score.
export const CATEGORIES: Record<Category, { label: string; icon: string; doneLabel: string; backlogLabel: string; criteria: Criterion[] }> = {
  food: { label: "Eats", icon: "🍜", doneLabel: "Been", backlogLabel: "Want to go",
    criteria: [{ key: "food", label: "Food", max: 5 }, { key: "vibe", label: "Vibe", max: 5 }, { key: "value", label: "Value", max: 5 }] },
  book: { label: "Books", icon: "📖", doneLabel: "Read", backlogLabel: "To read",
    criteria: [{ key: "story", label: "Story", max: 5 }, { key: "writing", label: "Writing", max: 5 }] },
  screen: { label: "Watch", icon: "🎬", doneLabel: "Watched", backlogLabel: "To watch",
    criteria: [{ key: "overall", label: "Overall", max: 10 }] },
  place: { label: "Places", icon: "📍", doneLabel: "Done", backlogLabel: "Bucket list",
    criteria: [{ key: "experience", label: "Experience", max: 5 }, { key: "effort", label: "Worth the effort", max: 5 }] },
};

export interface Entry {
  id: string;
  category: Category;
  title: string;
  subtitle: string;
  image?: string;
  status: Status;
  ratings: Record<string, number>;
  notes: string;
  createdAt: number;
}
