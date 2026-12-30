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
  result: string;
  status: string;
  builtWith: string;
  problem: string;
  built: string[];
  proof: string[];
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
    line: "Ask your data in plain English. Validated SQL. Charts and insights.",
    says: "DataPilot. Ask in English, get charts.",
    result: "Version 1.0.0, released 19 October 2026",
    status: "Shipped. The live demo needs a login.",
    builtWith: "React, FastAPI and PostgreSQL",
    problem: "Business users need answers without writing SQL.",
    built: [
      "You ask a question in plain English. DataPilot writes the PostgreSQL query, checks that it only reads, runs it, and shows a number, chart or table with its SQL.",
      "Every answer is kept in History, can be saved as a report, and exports to PDF or PowerPoint.",
    ],
    proof: [
      "The v1.0.0 release is public on GitHub.",
      "The repo includes a benchmark of 25 business questions.",
      "The demo uses a fictional store with synthetic data.",
    ],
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
    outcome: "Live, and feature-complete for solo use.",
    line: "LinkedIn posts that sound like you wrote them.",
    says: "SoundLikeMe. Your voice, approved by you.",
    result: "Deployed and feature-complete for one user",
    status: "Live. The app opens on a sign-in page.",
    builtWith: "Next.js, TypeScript and PostgreSQL",
    problem: "It is hard to post consistently without sounding generic or auto-generated.",
    built: [
      "Give it a topic and it drafts a caption in your voice, with an image. You preview and edit both.",
      "Nothing is posted until you approve it. Then it goes out through the official LinkedIn API.",
    ],
    proof: [
      "The app is deployed at soundlikeme.vercel.app.",
      "Every post needs approval first.",
      "It was built for one user first, so there is no public sign-up yet.",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "PostgreSQL", "Better Auth", "Gemini", "Groq", "Vercel"],
    note: "File note: every post waits for approval.",
    demo: "https://soundlikeme.vercel.app",
  },
  {
    id: "routewise",
    name: "RouteWise",
    stamp: "Built",
    type: "Delivery routing app",
    year: 2026,
    outcome: "Built, and tested on a real Android phone.",
    line: "Delivery route planning for field teams.",
    says: "RouteWise. Routes, riders, status — filed.",
    result: "Phone-tested on Android, December 2026",
    status: "Deployed for synthetic-data testing. Not in real production use yet.",
    builtWith: "React, FastAPI and PostgreSQL",
    problem: "Daily delivery rounds need a clear route for each rider and a status for every stop.",
    built: [
      "Import the day’s orders from Excel, set up the riders, and get a road-based route for each one.",
      "Riders work from their phone: call, navigate, then mark the stop completed or postponed. A saved route opens without a connection, and status changes are sent once it is back.",
    ],
    proof: [
      "The phone test used made-up orders, not real customers.",
      "The source code is public on GitHub.",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "Vite", "FastAPI", "PostgreSQL"],
    note: "File note: made-up test orders, no real customers.",
    github: "https://github.com/satyamnirala187/RouteWise",
  },
];
