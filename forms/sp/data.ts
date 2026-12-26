import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

type Question = { key: string; kind: string; label: string; required: boolean; options: string[] };
type Answer = { key: string; kind: string; label: string; value: string };

export const questionnaires = table(
  { title: f.text().max(100), version: f.integer(), published: f.integer() },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

// Keep the public version stable while an editor works on the next draft.
// Concurrent saves of the same version collide on the unique index and roll back.
export const editions = table(
  {
    formId: f.integer(),
    version: f.integer(),
    title: f.text().max(100),
    description: f.text({ multiline: true }).max(500),
    questions: f.json<Question[]>(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
).index(["formId", "version"], { unique: true });

export const submissions = table(
  {
    formId: f.integer(),
    version: f.integer(),
    answers: f.json<Answer[]>(),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
).index(["formId", "id"]);

export const listForms = query({ access: "editor", agents: false }, async ({ db }, { offset }: { offset: number }) => {
  return db.questionnaires.list({ orderBy: { id: "desc" }, limit: 50, offset });
});

export const readForm = query({ access: "editor", agents: false }, async ({ db }, { id }: { id: number }) => {
  const form = await db.questionnaires.get(id);
  if (!form) throw new HttpError(404, "missing", "Form not found.");
  const edition = await db.editions.get({ formId: id, version: form.version });
  const count = await db.submissions.count({ where: { formId: id } });
  return { form, edition, count };
});

export const saveForm = mutation(
  { access: "editor", agents: false },
  async ({ db }, input: { id: number; version: number; title: string; description: string; questions: Question[]; intent: string }) => {
    const title = input.title.trim();
    const description = input.description.trim();
    if (!title || title.length > 100 || description.length > 500) {
      throw new HttpError(422, "invalid_title", "Enter a title up to 100 characters and a description up to 500.");
    }
    const { questions, intent } = input;
    if (!["draft", "publish", "close"].includes(intent) || questions.length > 20 || (intent === "publish" && !questions.length)) {
      throw new HttpError(422, "invalid_form", "Publish a form with 1 to 20 questions.");
    }
    const keys: string[] = [];
    for (const question of questions) {
      if (!/^[a-z0-9-]{1,40}$/.test(question.key) || keys.includes(question.key)) {
        throw new HttpError(422, "invalid_key", "Each question needs its own identifier.");
      }
      keys.push(question.key);
      if (!["text", "paragraph", "email", "choice", "rating"].includes(question.kind) ||
          !question.label.trim() || question.label.length > 140) {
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
    const published = intent === "publish" ? version : intent === "close" ? 0 : (current?.published ?? 0);
    const form = current
      ? await db.system.questionnaires.update(current.id, { title, version, published })
      : await db.system.questionnaires.create({ title, version, published });
    const edition = await db.system.editions.create({ formId: form.id, version, title, description, questions });
    return { form, edition };
  },
);

export const publishedForm = query(
  { access: "anyone", agents: false },
  async ({ db }, { id }: { id: number }) => {
    const form = await db.system.questionnaires.get(id);
    if (!form || !form.published) throw new HttpError(404, "closed", "This form isn’t accepting responses.");
    const edition = await db.system.editions.get({ formId: id, version: form.published });
    if (!edition) throw new HttpError(404, "closed", "This form isn’t accepting responses.");
    return {
      formId: id, version: form.published,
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
      const form = await ctx.db.system.questionnaires.get(input.id);
      if (!form || !form.published) throw new HttpError(404, "closed", "This form isn’t accepting responses.");
      const edition = await ctx.db.system.editions.get({ formId: form.id, version: form.published });
      if (!edition || input.version !== form.published || input.values.length !== edition.questions.length) {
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
      await ctx.db.system.submissions.create({ formId: form.id, version: form.published, answers });
      return { submitted: true };
    });
  },
);

export const formResponses = query(
  { access: "editor", agents: false },
  async ({ db }, { id, offset }: { id: number; offset: number }) => {
    return db.submissions.list({ where: { formId: id }, orderBy: { id: "asc" }, limit: 50, offset });
  },
);
