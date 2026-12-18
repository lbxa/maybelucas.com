import type { APIRoute } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";

const pageDetails: Partial<Record<string, [title: string, description: string]>> = {
  "/": ["Home and biography", "Lucas’s background, projects and contact links."],
  "/bookshelf": ["Bookshelf", "Reading notes and book recommendations."],
  "/coding": ["Coding", "Skills Lucas uses with coding agents."],
  "/lexicon": ["Lexicon", "Words, definitions and examples."],
  "/musings": ["Musings", "Short observations and ideas."],
  "/nyc": ["NYU CS master’s budget model", "Compare the costs of studying and living in New York City."],
  "/questions": ["Questions", "Questions Lucas is thinking about."],
  "/research": ["Research", "Papers, works in progress and research interests."],
  "/writing": ["Writing archive", "Essays with summaries and reading times."],
};

// Dynamic routes come from their collections. Skip aliases, unindexed pages and placeholders.
const pages = Object.keys(
  import.meta.glob([
    "./**/*.{astro,md,mdx}",
    "!./{404,blurb,mobius,lab,notes,projects}.astro",
  ]),
)
  .filter((file) => !file.includes("[") && !file.includes("/_"))
  .map((file) => file.slice(1).replace(/\.(astro|mdx?)$/, "").replace(/\/index$/, "") || "/")
  .sort();

function singleLine(text: string) {
  return text.trim().replace(/\s+/g, " ");
}

export const GET: APIRoute = async ({ site }) => {
  const [writing, problems] = await Promise.all([
    getCollection("blog"),
    getCollection("problems"),
  ]);

  function link(path: string, title: string, description = "") {
    const label = singleLine(title).replace(/[\\[\]]/g, "\\$&");
    const url = new URL(path, site).href;
    return `- [${label}](${url})${description ? `: ${singleLine(description)}` : ""}`;
  }

  function entries(section: string, posts: CollectionEntry<"blog" | "problems">[]) {
    return posts
      .sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id))
      .map(({ id, data }) => link(`/${section}/${id}`, data.title, data.description));
  }

  const lines = [
    "# Lucas Barbosa",
    "",
    "> Lucas Barbosa is an engineer, researcher and product designer who writes about maths, software, AI, robotics and life.",
    "",
    "## Site",
    "",
    ...pages.map((path) => {
      const details = pageDetails[path];
      if (details) return link(path, ...details);
      const name = path.slice(1).replaceAll("-", " ").replaceAll("/", " / ");
      return link(path, name.charAt(0).toUpperCase() + name.slice(1));
    }),
    "",
    "## Writing",
    "",
    ...entries("writing", writing),
    "",
    "## Problems",
    "",
    link("https://xyzmaths.org/pow/", "Problem of the Week on XYZ Maths", "Problems, solutions and editorials."),
    ...entries("problems", problems),
    "",
    "## Optional",
    "",
    link("/rss", "RSS feed", "New writing and links to each essay."),
    link("https://github.com/lbxa", "GitHub profile", "Lucas’s public repositories."),
    link("https://github.com/lbxa/maybelucas.com", "Website source"),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
