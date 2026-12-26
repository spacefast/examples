export type Question = {
  key: string;
  kind: "text" | "email" | "paragraph" | "choice" | "rating";
  label: string;
  required: boolean;
  options: string[];
};
export type Sheet = { title: string; description: string; questions: Question[] };
export type FormInfo = { id: number; title: string; version: number; published: number };
export type EditorData = { form: FormInfo; edition: Sheet; count: number };
export type Published = Sheet & { formId: number; version: number };
export type Answer = Pick<Question, "key" | "kind" | "label"> & { value: string };
export type Entry = { id: number; version: number; createdAt: string; answers: Answer[] };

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
