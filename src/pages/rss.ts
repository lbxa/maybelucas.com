import { getRssString } from "@astrojs/rss";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const GET: APIRoute = async ({ site }) => {
  const posts = (await getCollection("blog")).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  const feed = await getRssString({
    title: "Writing by Lucas Barbosa",
    description: "Essays on maths, software and life.",
    site: new URL("/writing", site),
    trailingSlash: false,
    xmlns: { atom: "http://www.w3.org/2005/Atom" },
    customData: `<language>en</language>
      <atom:link href="${new URL("/rss", site)}" rel="self" type="application/rss+xml" />`,
    items: posts.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.date,
      link: `/writing/${id}`,
    })),
  });

  return new Response(feed, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
