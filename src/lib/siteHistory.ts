import employment from "@/assets/images/blog/site-history/employment.webp";
import experience from "@/assets/images/blog/site-history/experience.webp";
import firstPost from "@/assets/images/blog/site-history/first-post.webp";
import cleanSlate from "@/assets/images/blog/site-history/clean-slate.webp";
import particles from "@/assets/images/blog/site-history/particles.webp";
import about from "@/assets/images/blog/site-history/about.webp";
import blog from "@/assets/images/blog/site-history/blog.webp";
import abstraction from "@/assets/images/blog/site-history/abstraction.webp";
import entropySerif from "@/assets/images/blog/site-history/entropy-serif.webp";
import curiosity from "@/assets/images/blog/site-history/curiosity.webp";
import tetris from "@/assets/images/blog/site-history/tetris.webp";
import posts from "@/assets/images/blog/site-history/posts.webp";
import entropyDark from "@/assets/images/blog/site-history/entropy-dark.webp";
import aboutProjects from "@/assets/images/blog/site-history/about-projects.webp";
import portrait from "@/assets/images/blog/site-history/portrait.webp";
import research from "@/assets/images/blog/site-history/research.webp";
import mobius from "@/assets/images/blog/site-history/mobius.webp";
import nyc from "@/assets/images/blog/site-history/nyc.webp";
import archive from "@/assets/images/blog/site-history/archive.webp";
import entropySummary from "@/assets/images/blog/site-history/entropy-summary.webp";
import gladiator from "@/assets/images/blog/site-history/gladiator.webp";
import coast from "@/assets/images/blog/site-history/coast.webp";
import writing from "@/assets/images/blog/site-history/writing.webp";
import bookshelf from "@/assets/images/blog/site-history/bookshelf.webp";
import poppies from "@/assets/images/blog/site-history/poppies.webp";
import papers from "@/assets/images/blog/site-history/papers.webp";
import reader from "@/assets/images/blog/site-history/reader.webp";
import entropy from "@/assets/images/blog/site-history/entropy.webp";
import night from "@/assets/images/blog/site-history/night.webp";

import scrollVideo from "@/assets/animations/site-history/first-site.mp4?url";
import firstPostVideo from "@/assets/animations/site-history/first-post.mp4?url";
import particlesVideo from "@/assets/animations/site-history/particles.mp4?url";
import blogVideo from "@/assets/animations/site-history/blog-about.mp4?url";
import tetrisVideo from "@/assets/animations/site-history/tetris.mp4?url";
import archiveVideo from "@/assets/animations/site-history/archive.mp4?url";
import booksVideo from "@/assets/animations/site-history/books.mp4?url";
import mobiusVideo from "@/assets/animations/site-history/mobius.mp4?url";
import budgetVideo from "@/assets/animations/site-history/budget.mp4?url";
import gladiatorVideo from "@/assets/animations/site-history/gladiator.mp4?url";
import poppiesVideo from "@/assets/animations/site-history/poppies.mp4?url";
import galleryVideo from "@/assets/animations/site-history/gallery.mp4?url";
import readingVideo from "@/assets/animations/site-history/reading.mp4?url";
import nightVideo from "@/assets/animations/site-history/night.mp4?url";

// Stills and recordings that share a date came from the same checkout.
const september = { date: "2024-09-06", commit: "bf0691016e64fe14b8583558604df32d32814720" };
const signifier = { date: "2024-12-21", commit: "707adcad6d77a8379caffb6107276e8edc7f78ca" };
const game = { date: "2025-10-25", commit: "9a8cd5cc76a2988330d8ffba3483274115596953" };
const summaries = { date: "2026-06-24", commit: "e29bfb45f271be4501d9ebfeac2b1821c45feec8" };
const paintings = { date: "2026-10-02", commit: "59b7722f1d296ed980c142ef1b9495327c2b464f" };
const dropCaps = { date: "2026-12-18", commit: "2b9b691b7c0276ad739baf9e4458f9716fbd436b" };

export const versions = [
  {
    date: "2022-03-19",
    commit: "7486d3fe1e9f6d3b0c8b3e80fbbc10bc740f6335",
    page: "Home",
    note: "You had to scroll a whole screen to get to my CV.",
    image: employment,
    thumbhash: "c9070604800886a9877887857977f16b997037",
    alt: "Employment and education on translucent panels over a sphere of white dots.",
    video: scrollVideo,
    action: "Scrolling through my first site",
    duration: "0:09",
  },
  {
    date: "2023-03-26",
    commit: "961e872ef45dc1df08966e2ac3276c6e0bfe626f",
    page: "Home",
    note: "Even the job titles got bigger.",
    image: experience,
    thumbhash: "c907060480089698867987857976f68a985077",
    alt: "The same dark CV with a larger Experience heading and monospaced job titles.",
  },
  {
    date: "2024-08-21",
    commit: "da6c76c3f18665c247ed9494f254763b6f0c8d0d",
    page: "Entropy",
    note: "Two posts on the blog. Three titles on this one.",
    image: firstPost,
    thumbhash: "c7f70504800b43a79c5676708c740baeb1d009",
    alt: "Three headings above two paragraphs. Entropy, Entropy by Lucas, The Law of Entropy.",
    video: firstPostVideo,
    action: "Opening Entropy from the first blog index",
    duration: "0:05",
  },
  {
    date: "2024-08-30",
    commit: "63e1669131b9726485ef558a7bd9284d5270a1c6",
    page: "Home",
    note: "I started again. Still 96px.",
    image: cleanSlate,
    thumbhash: "fb07060480e748887877877f7176f7888f7007",
    alt: "My name on two lines against a white background, with Home, Blog and About along the top.",
  },
  {
    date: "2024-09-02",
    commit: "a96e1f2d437d5d3e26602caf37b3f7633cff49a9",
    page: "Home",
    note: "I let you pick how many dots you wanted. Up to 100,000.",
    image: particles,
    thumbhash: "f7f7090480fa84577788786d9586e5af51fe1a",
    alt: "Black particles form a twisting loop around my name above a slider.",
    video: particlesVideo,
    action: "Turning up the dots and switching to dark mode",
    duration: "0:08",
  },
  {
    ...september,
    page: "About",
    note: "Robotics, energy, software. In that order.",
    image: about,
    thumbhash: "fcf7010480b1ef6a43c89c88788950540d45e5",
    alt: "Two short lists of interests and projects, with social icons underneath.",
    video: blogVideo,
    action: "Going from About to the blog and reading Entropy in dark mode",
    duration: "0:08",
  },
  {
    ...september,
    page: "Posts",
    note: "“This is just another blog.”",
    image: blog,
    thumbhash: "fcf7010480a1ef7a21d7af63989bf451481f95",
    alt: "Three underlined titles with italic dates, from three hours ago to 22 days ago.",
  },
  {
    ...signifier,
    page: "Home",
    note: "I replaced my name with three nouns in Signifier Italic.",
    image: abstraction,
    thumbhash: "f9f7050480f778677877887f8376e5af51fe0a",
    alt: "Scale, Abstraction, Curiosity in large italic serif type.",
  },
  {
    ...signifier,
    page: "Entropy",
    note: "Down to one title. I gave it 60px.",
    image: entropySerif,
    thumbhash: "fbf7010480f67a577599778c8487d0401e3bf4",
    alt: "Is the Law of Entropy Self-Evident? in large serif type above the same two paragraphs.",
  },
  {
    date: "2025-01-23",
    commit: "8641cb1033d3371f75c9dd2c4cb48309d81d0351",
    page: "Home",
    note: "I swapped the last two nouns. “defs sounds better”",
    image: curiosity,
    thumbhash: "f9f7050480f768677877878e7376e5af51fe1a",
    alt: "The last two words have swapped places. Scale, Curiosity, Abstraction.",
  },
  {
    ...game,
    page: "Home",
    note: "For nearly six months my homepage was Tetris.",
    image: tetris,
    thumbhash: "c5f701048009948876897666988af69e769fd7",
    alt: "A green piece drops onto a Tetris board surrounded by white particles.",
    video: tetrisVideo,
    action: "Playing Tetris on the homepage",
    duration: "0:16",
  },
  {
    ...game,
    page: "Posts",
    note: "“Toward escape velocity” seemed more ambitious.",
    image: posts,
    thumbhash: "fcf7010480d3cf15886787887787e065048e68",
    alt: "Monospaced titles, reading times and dates over a faint loop of particles.",
    video: archiveVideo,
    action: "Finding Entropy at the bottom of Posts, then visiting About",
    duration: "0:13",
  },
  {
    ...game,
    page: "Entropy",
    note: "I started counting. 125 words, one minute.",
    image: entropyDark,
    thumbhash: "c6f70104800976a8887787728b7ad340350c44",
    alt: "The post in dark mode with a back arrow above the title and a word count below it.",
  },
  {
    ...game,
    page: "About",
    note: "My publications were still tucked under my projects.",
    image: aboutProjects,
    thumbhash: "fbf7010480f68b46788778798679f2992e9fe8",
    alt: "A list of blue project links in monospace above a Publications heading.",
  },
  {
    date: "2026-04-17",
    commit: "985de5a324cdc4915b3b81858d83ea287a016f4f",
    page: "Home",
    note: "I moved my bio to the homepage.",
    image: portrait,
    thumbhash: "faf7050480f4ad2665b96a798788f6bdabfddc",
    alt: "A portrait, “Hey I’m Lucas.” and two columns of projects over a blurred loop.",
  },
  {
    date: "2026-05-04",
    commit: "08ad84de223f2eb589fab513696649f706130f8e",
    page: "Research",
    note: "Two papers got their own page.",
    image: research,
    thumbhash: "fcf7010480f59d467797798e6384f97baedaf8",
    alt: "The first Research page lists three interests and two citations under the floating menu.",
    video: booksVideo,
    action: "Opening Bookshelf from Research and unfolding my notes",
    duration: "0:10",
  },
  {
    date: "2026-06-01",
    commit: "b022c2d92d38788d567d99b9b0f835a5eb254625",
    page: "Möbius",
    note: "The Möbius strip got its own playground.",
    image: mobius,
    thumbhash: "b807060c80f4be16748a779c6689f4749be0a9",
    alt: "A glossy violet Möbius strip fills the page beneath the floating menu.",
    video: mobiusVideo,
    action: "Recolouring and rotating the Möbius strip",
    duration: "0:08",
  },
  {
    ...summaries,
    page: "NYC",
    note: "Meanwhile, my New York budget needed the entire screen.",
    image: nyc,
    thumbhash: "faf7010480e39954318695607b48766f39fe43",
    alt: "A full-width budget calculator with neighbourhood options and monthly cash flow charts.",
    video: budgetVideo,
    action: "Trying different budgets and switching from USD to AUD",
    duration: "0:10",
  },
  {
    ...summaries,
    page: "Posts",
    note: "I gave each post a one-line pitch.",
    image: archive,
    thumbhash: "fcf7010480e3ff0589777787788af56965cf67",
    alt: "Posts grouped by year, with a summary underneath each title and dates aligned on the right.",
  },
  {
    ...summaries,
    page: "Entropy",
    note: "“Entropy is just more possibilities.”",
    image: entropySummary,
    thumbhash: "fbf7010480f67a587b8578887787c3301349f3",
    alt: "A short summary set as a pull quote separates the date from the opening paragraph.",
  },
  {
    date: "2026-08-08",
    commit: "2d434c4ba909602e62b07aca0f4e906deedad437",
    page: "Home",
    note: "I put a Roman gladiator between two paragraphs.",
    image: gladiator,
    creditGladiator: true,
    thumbhash: "3b08060480f738b77788787886874779709007",
    alt: "A bronze gladiator with a trident stands between my bio and project list.",
    video: gladiatorVideo,
    action: "Spinning the gladiator",
    duration: "0:08",
  },
  {
    date: "2026-09-29",
    commit: "39a4f6147b9c3ad1ffb7d4212258b938ff174b30",
    page: "Home",
    note: "I cut my bio down to bullet points and hung a painting above it.",
    image: coast,
    thumbhash: "37f8090482978a6680887886768af46eb3093a",
    alt: "My portrait overlaps the edge of a painting of a rocky coastline.",
  },
  {
    ...paintings,
    page: "Writing",
    note: "Posts became Writing. Apollo took the top spot.",
    image: writing,
    thumbhash: "76080a1482988777807878847877667f7bf6b7",
    alt: "A painting of Apollo stretches across the page above the writing archive.",
  },
  {
    ...paintings,
    page: "Bookshelf",
    note: "Patroclus got the bookshelf.",
    image: bookshelf,
    thumbhash: "2f08160c82778877807678837787588f7bf7b7",
    alt: "A painting of the funeral of Patroclus above a list of expandable book titles.",
  },
  {
    date: "2026-12-16",
    commit: "71d59f8394acee232ebeb2cc2fe306ab01c74602",
    page: "Home",
    note: "I got the poppies to open while you read.",
    image: poppies,
    thumbhash: "f8f7050482a68a6670887885678afdb5a40839",
    alt: "Pale yellow and blue poppies bloom above my portrait and a short introduction.",
    video: poppiesVideo,
    action: "Watching the poppies bloom in the expanded banner",
    duration: "0:10",
  },
  {
    ...dropCaps,
    page: "Research",
    note: "Now you can recognise a paper by its first page.",
    image: papers,
    thumbhash: "31f8150c80667887708677738787a88f3b3f34",
    alt: "Page thumbnails sit beside each paper, below a painting of Orion.",
    video: galleryVideo,
    action: "Browsing Research, Bookshelf and the Lexicon",
    duration: "0:18",
  },
  {
    ...dropCaps,
    page: "Writing",
    note: "I finally let you pick the type.",
    image: reader,
    thumbhash: "f818020c8092ae45837c87bf3573fb7db9df97",
    alt: "The Paper theme on a Zig article with a table of contents on the left and reading settings on the right.",
    video: readingVideo,
    action: "Opening a post, changing its type and jumping to a section",
    duration: "0:17",
  },
  {
    ...dropCaps,
    page: "Entropy",
    note: "Same two paragraphs. Quite the S.",
    image: entropy,
    thumbhash: "75080a1482a88777806878837878666f7bf6b7",
    alt: "The title fits on one line. An ornamental S spans four lines of the first paragraph.",
  },
  {
    ...dropCaps,
    page: "Home",
    note: "Four posts on the homepage. A moon for dark mode.",
    image: night,
    thumbhash: "91e7051482f7b7a76978877484738870a74507",
    alt: "A crescent moon above the poppies, my portrait and four selected essays.",
    video: nightVideo,
    action: "Expanding the poppies and switching from day to night",
    duration: "0:14",
  },
];
