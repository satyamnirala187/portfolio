import type { StaticImageData } from "next/image";
import datapilotChart from "@/assets/datapilot-chart-screen.webp";
import datapilot from "@/assets/datapilot-screen.webp";
import routewisePlan from "@/assets/routewise-plan-screen.webp";
import routewise from "@/assets/routewise-screen.webp";
import soundlikeme from "@/assets/soundlikeme-compose.webp";

export type Print = { src: StaticImageData; alt: string };

// The case files, in filing order. Every line here must be true and checkable: no invented results.
export type CaseFile = {
  id: string;
  name: string;
  stamp: string;
  type: string;
  year: number;
  outcome: string; // the bold line on the cover
  line: string;
  says: string; // Mr. Clock, when this folder is open
  tips: Record<"cover" | "glance" | "problem" | "built" | "proof" | "screen" | "stack", string> & { demo?: string; github?: string }; // and when he is asked about a part of it
  result: string;
  status: string;
  builtWith: string;
  problem: string;
  built: string[];
  proof: string[];
  screen?: Print & { caption: string }; // a real one, cropped and never redrawn. Without it the mount stays empty
  detail?: Print; // a second one under the same caption, in the open folder only
  stack: string[];
  note?: string; // typed at the foot of a short left page. It repeats a fact from this file, never a new claim.
  demo?: string;
  github?: string;
};

export const files: CaseFile[] = [
  {
    id: "datapilot",
    name: "DataPilot",
    stamp: "Shipped",
    type: "Data analysis tool",
    year: 2026,
    outcome: "Version 1.0.0 is released, with a live demo.",
    line: "Ask a question in plain English. Get a chart, and the SQL behind it.",
    says: "DataPilot. Ask in English, get charts.",
    tips: {
      cover: "Ask in plain English, get a chart and its SQL. Version 1.0.0 is out, with a live demo.",
      glance: "The short version: released in October 2026 and online, behind a login.",
      problem: "The numbers sit in a database, and most people who need them do not write SQL.",
      built: "It writes the query, checks that it only reads, then runs it. The SQL stays on show.",
      proof: "You can check this yourself. The code and the first release are on GitHub.",
      screen: "Real screens from the live app. The store and its numbers are made up.",
      stack: "React in front, FastAPI and PostgreSQL behind, and SQLGlot to read the SQL.",
      demo: "The live app. It asks for a login first.",
      github: "All of the code, the v1.0.0 release and the 25 benchmark questions.",
    },
    result: "First release, October 2026",
    status: "Online. The demo needs a login.",
    builtWith: "React, FastAPI and PostgreSQL",
    problem: "Business users need answers without writing SQL.",
    built: [
      "You ask a question in plain English. DataPilot writes the PostgreSQL query, checks that it only reads, runs it, and shows a number, chart or table with its SQL.",
      "Every answer is kept in History, can be saved as a report, and exports to PDF or PowerPoint.",
    ],
    proof: [
      "The code and the v1.0.0 release are public on GitHub.",
      "The repo includes a benchmark of 25 business questions.",
    ],
    screen: {
      src: datapilot,
      alt: "DataPilot answering “What is the profit for each product in the Electronics category?” with cards for the highest, lowest, total and average, beside a bar chart of profit by product.",
      caption: "The live app. The store and its numbers are made up.",
    },
    detail: {
      src: datapilotChart,
      alt: "The bar chart from the same answer, profit by product name: Orvexa Bluetooth Speaker is far ahead of Nuvaro Smart TV and two pairs of wireless headphones.",
    },
    stack: ["React", "Vite", "FastAPI", "PostgreSQL", "SQLGlot", "Gemini", "GroqCloud"],
    demo: "https://data-pilot-flax.vercel.app",
    github: "https://github.com/satyamnirala187/DataPilot",
  },
  {
    id: "soundlikeme",
    name: "SoundLikeMe",
    stamp: "Live",
    type: "Writing tool",
    year: 2026,
    outcome: "Live. Nothing is posted without approval.",
    line: "LinkedIn posts that sound like you wrote them.",
    says: "SoundLikeMe. Your voice, approved by you.",
    tips: {
      cover: "It drafts LinkedIn posts from your own writing. Nothing goes out until you approve it.",
      glance: "The short version: it is online, for one user so far.",
      problem: "Posting often is hard. Posting often and still sounding like yourself is harder.",
      built: "You bring the topic and the facts, it writes a draft. You edit and approve, then it posts.",
      proof: "The app is online. Its code is private, so I will not send you to a GitHub page.",
      screen: "The real compose screen, before anything is written.",
      stack: "Next.js and TypeScript, with PostgreSQL behind and Gemini and Groq for the drafts.",
      demo: "The live app. You will see its sign-in page, because it was made for one user.",
    },
    result: "From a topic to an approved LinkedIn post",
    status: "Online, for one user. Visitors see a sign-in page.",
    builtWith: "Next.js, TypeScript and PostgreSQL",
    problem: "It is hard to post consistently without sounding generic or auto-generated.",
    built: [
      "Give it a topic and the facts to use. It drafts a post, guided by your own writing. You edit the text and pick an image.",
      "Once you approve it, it goes out through the official LinkedIn API.",
    ],
    proof: [
      "The app is online at soundlikeme.vercel.app.",
      "It was built for one user first, so there is no public sign-up.",
      "The code is private, so there is no GitHub link.",
    ],
    screen: {
      src: soundlikeme,
      alt: "SoundLikeMe’s empty “New post” form: a topic, notes with the facts to use, a pillar, and a Generate button.",
      caption: "Compose screen. Nothing is posted without approval.",
    },
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "PostgreSQL", "Better Auth", "Gemini", "Groq", "Vercel"],
    demo: "https://soundlikeme.vercel.app",
  },
  {
    id: "routewise",
    name: "RouteWise",
    stamp: "Built",
    type: "Delivery routing app",
    year: 2026,
    outcome: "Built, and tested on a real Android phone.",
    line: "Plans a delivery round and gives each rider a route.",
    says: "RouteWise. Routes, riders, status — filed.",
    tips: {
      cover: "Orders come in from Excel, a road route for each rider comes out. Tested on a real phone.",
      glance: "The short version: it is built and tested with made-up orders, and not in real use yet.",
      problem: "Every day someone decides who goes where, and has to know which stops are done.",
      built: "Each rider gets a route on real roads. Once saved, it opens without a connection too.",
      proof: "Tested on a real phone on 23 December 2026. The orders were made up, the phone was not.",
      screen: "Real screens with made-up orders. On the phone, two changes wait for a connection.",
      stack: "React and TypeScript in front, FastAPI and PostgreSQL behind.",
      github: "The code and the test reports. There is no public demo of this one.",
    },
    result: "From an Excel order list to a route per rider",
    status: "Deployed for synthetic-data testing. Not in real production use yet.",
    builtWith: "React, FastAPI and PostgreSQL",
    problem: "Daily delivery rounds need a clear route for each rider and a status for every stop.",
    built: [
      "Import the day’s orders from Excel, set up the riders, and get a road-based route for each one.",
      "Riders work from their phone: call, navigate, then mark the stop completed or postponed. A saved route opens without a connection, and status changes are sent once it is back.",
    ],
    proof: [
      "Phone test: 23 December 2026, with made-up orders.",
      "The code and the test reports are public on GitHub.",
    ],
    screen: {
      src: routewise,
      alt: "A RouteWise rider’s route on the phone, 1 of 3 stops done: P2 Customer 7 is Completed, P2 Customer 5 is Next and P2 Customer 8 is Postponed. Two of the changes are waiting to sync.",
      caption: "Made-up test orders. Road data © OpenStreetMap contributors.",
    },
    detail: {
      src: routewisePlan,
      alt: "RouteWise plan for one rider, Asha, on a scooter: 5.2 km, about 10 minutes, and five numbered stops from the office, all synthetic parcels.",
    },
    stack: ["React", "TypeScript", "Tailwind CSS", "Vite", "FastAPI", "PostgreSQL"],
    note: "File note: made-up test orders, no real customers.",
    github: "https://github.com/satyamnirala187/RouteWise",
  },
];
