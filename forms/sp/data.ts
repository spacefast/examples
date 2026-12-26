import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

type Question = { key: string; kind: "text" | "email" | "paragraph" | "choice" | "rating"; label: string; required: boolean; options: string[] };
type Answer = { key: string; kind: string; label: string; value: string };

// Keep writes behind the validation and version checks in our mutations.
const api = { create: false, update: false, delete: false };
export const questionnaires = table(
  { title: f.text().max(100), version: f.integer() },
  { agents: false, api, access: { read: "editor", create: "editor", update: "editor", delete: false } },
);

// Keep the public version stable while an editor works on the next draft.
// Concurrent saves of the same version collide on the unique index and roll back.
export const editions = table(
  {
    formId: f.ref(questionnaires),
    version: f.integer(),
    title: f.text().max(100),
    description: f.text({ multiline: true }).max(500),
    questions: f.json<Question[]>(),
    live: f.boolean().default(false),
  },
  {
    agents: false,
    ui: { hidden: true },
    api: { ...api, list: false, get: false },
    access: {
      read: ({ user }) => user && (user.role === "admin" || user.role === "editor") ? true : { live: true },
      create: "editor", update: "editor", delete: false,
    },
  },
).index(["formId", "version"], { unique: true });

export const submissions = table(
  {
    formId: f.integer(),
    editionId: f.ref(editions),
    version: f.integer(),
    answers: f.json<Answer[]>(),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, api, access: { read: "editor", create: "anyone", update: false, delete: false } },
).index(["formId", "id"]);

export const readForm = query({ access: "editor", agents: false }, async ({ db }, { id }: { id: number }) => {
  const form = await db.questionnaires.get(id);
  if (!form) throw new HttpError(404, "missing", "Form not found.");
  const edition = await db.editions.get({ formId: id, version: form.version });
  if (!edition) throw new HttpError(404, "missing", "Form edition not found.");
  const live = await db.editions.get({ formId: id, live: true });
  return { form, edition, published: live?.version ?? 0 };
});

export const saveForm = mutation(
  { access: "editor", agents: false },
  async ({ db }, input: { id: number; version: number; title: string; description: string; questions: Question[]; intent: "draft" | "publish" | "close" }) => {
    const title = input.title.trim();
    const description = input.description.trim();
    if (!title || title.length > 100 || description.length > 500) {
      throw new HttpError(422, "invalid_title", "Enter a title up to 100 characters and a description up to 500.");
    }
    const { questions, intent } = input;
    if (questions.length > 20 || (intent === "publish" && !questions.length)) {
      throw new HttpError(422, "invalid_form", "Publish a form with 1 to 20 questions.");
    }
    const keys: string[] = [];
    for (const question of questions) {
      if (!/^[a-z0-9-]{1,40}$/.test(question.key) || keys.includes(question.key)) {
        throw new HttpError(422, "invalid_key", "Each question needs its own identifier.");
      }
      keys.push(question.key);
      if (!question.label.trim() || question.label.length > 140) {
        throw new HttpError(422, "invalid_question", "Give each question a type and a label up to 140 characters.");
      }
      const choices: string[] = [];
      for (const option of question.options) {
        if (!option.trim() || option !== option.trim() || option.length > 80 || choices.includes(option)) {
          throw new HttpError(422, "invalid_choice", "Use unique choices up to 80 characters each.");
        }
        choices.push(option);
      }
      if (question.kind === "choice" ? choices.length < 2 || choices.length > 12 : choices.length !== 0) {
        throw new HttpError(422, "invalid_choices", "Give each multiple choice question 2 to 12 choices.");
      }
    }
    const current = input.id ? await db.questionnaires.get(input.id) : null;
    if (input.id && !current) throw new HttpError(404, "missing", "Form not found.");
    if (input.version !== (current?.version ?? 0)) {
      throw new HttpError(409, "stale_form", "This form changed in another window. Reload before saving.");
    }
    const version = input.version + 1;
    const form = current
      ? await db.questionnaires.update(current.id, { title, version })
      : await db.questionnaires.create({ title, version });
    const previous = await db.editions.get({ formId: form.id, live: true });
    if (previous && intent !== "draft") await db.editions.update(previous.id, { live: false });
    const edition = await db.editions.create({
      formId: form.id, version, title, description, questions, live: intent === "publish",
    });
    const published = intent === "publish" ? version : intent === "close" ? 0 : (previous?.version ?? 0);
    return { form, edition, published };
  },
);

export const publishedForm = query(
  { access: "anyone", agents: false },
  async ({ db }, { id }: { id: number }) => {
    const edition = await db.editions.get({ formId: id, live: true });
    if (!edition) throw new HttpError(404, "closed", "This form isn’t accepting responses.");
    return {
      formId: id, version: edition.version,
      title: edition.title, description: edition.description, questions: edition.questions,
    };
  },
);

export const submitForm = mutation(
  { access: "anyone", agents: false, rateLimit: "10/min" },
  async (ctx, input: { id: number; version: number; values: string[]; submissionId: string }) => {
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_id", "Reload the form and try again.");
    }
    return ctx.once(`answer:${input.id}:${input.submissionId}`, async () => {
      const edition = await ctx.db.editions.get({ formId: input.id, live: true });
      if (!edition) throw new HttpError(404, "closed", "This form isn’t accepting responses.");
      if (input.version !== edition.version || input.values.length !== edition.questions.length) {
        throw new HttpError(409, "changed", "The form has changed. Reload to see the latest questions.");
      }
      const answers: Answer[] = [];
      for (const question of edition.questions) {
        const value = input.values[answers.length].trim();
        if (!value && question.required) throw new HttpError(422, "required", `Answer “${question.label}”.`);
        if (value && (value.length > (question.kind === "paragraph" ? 2000 : 200) ||
            (question.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
            (question.kind === "choice" && !question.options.includes(value)) ||
            (question.kind === "rating" && !["1", "2", "3", "4", "5"].includes(value)))) {
          throw new HttpError(422, "invalid_answer", `Check the answer to “${question.label}”.`);
        }
        answers.push({ key: question.key, label: question.label, kind: question.kind, value });
      }
      await ctx.db.submissions.create({ formId: input.id, editionId: edition.id, version: edition.version, answers });
      return { submitted: true };
    });
  },
);
