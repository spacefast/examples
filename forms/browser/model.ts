import type { SaveFormInput } from "../sp/_generated/client/types";

export type Question = SaveFormInput["questions"][number];
export type Sheet = Pick<SaveFormInput, "title" | "description" | "questions">;

export const blank: Sheet = { title: "", description: "", questions: [] };

export const example: Sheet = {
  title: "Print studio open day",
  description: "Join us at Studio West for a tour of our letterpress workshop. Pick a session and we’ll save you a place.",
  questions: [
    { key: "name", label: "Full name", kind: "text", required: true, options: [] },
    { key: "email", label: "Email address", kind: "email", required: true, options: [] },
    { key: "session", label: "Which session works for you?", kind: "choice", required: true, options: ["Morning, 10 am", "Afternoon, 2 pm", "Evening, 6 pm"] },
    { key: "experience", label: "How familiar are you with letterpress?", kind: "rating", required: false, options: [] },
    { key: "note", label: "Anything we should know?", kind: "paragraph", required: false, options: [] },
  ],
};

export function describe(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
