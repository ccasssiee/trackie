import type { Category } from "./types";

export interface Hit { title: string; subtitle: string; image?: string }

const getJSON = async (url: string, signal: AbortSignal) => {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};
const year = (d?: string) => (d ? d.slice(0, 4) : "");
const join = (...p: (string | undefined)[]) => p.filter(Boolean).join(" · ");

// Free, key-less APIs: Open Library (books), TVMaze + iTunes (TV/movies), OpenStreetMap Nominatim (places/food).
export async function search(cat: Category, q: string, signal: AbortSignal): Promise<Hit[]> {
  const e = encodeURIComponent(q);
  if (cat === "book") {
    const d = await getJSON(`https://openlibrary.org/search.json?q=${e}&limit=6&fields=title,author_name,first_publish_year,cover_i`, signal);
    return d.docs.map((b: any) => ({
      title: b.title,
      subtitle: join(b.author_name?.[0], b.first_publish_year && String(b.first_publish_year)),
      image: b.cover_i ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg` : undefined,
    }));
  }
  if (cat === "screen") {
    const [tv, mv] = await Promise.allSettled([
      getJSON(`https://api.tvmaze.com/search/shows?q=${e}`, signal),
      getJSON(`https://itunes.apple.com/search?media=movie&limit=5&term=${e}`, signal),
    ]);
    const shows: Hit[] = tv.status === "fulfilled" ? tv.value.slice(0, 4).map((x: any) => ({
      title: x.show.name, subtitle: join("Series", year(x.show.premiered)), image: x.show.image?.medium?.replace("http:", "https:"),
    })) : [];
    const movies: Hit[] = mv.status === "fulfilled" ? mv.value.results.map((m: any) => ({
      title: m.trackName, subtitle: join("Movie", year(m.releaseDate), m.primaryGenreName), image: m.artworkUrl100,
    })) : [];
    return [...movies, ...shows];
  }
  const d = await getJSON(`https://nominatim.openstreetmap.org/search?q=${e}&format=json&limit=6`, signal);
  return d.map((p: any) => {
    const parts = String(p.display_name).split(", ");
    return { title: p.name || parts[0], subtitle: parts.slice(1, 4).join(", ") };
  });
}
