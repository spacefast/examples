import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

export const comments = table(
  {
    nickname: f.text().min(1).max(32),
    message: f.text({ multiline: true }).min(1).max(280),
  },
  { access: { read: "anyone", create: false, update: false, delete: false } },
);

export const addComment = mutation(
  { access: "anyone", rateLimit: "5/min" },
  async (ctx, input: { nickname: string; message: string }) => {
    const nickname = input.nickname.trim();
    const message = input.message.trim();
    if (!nickname || nickname.length > 32) {
      throw new HttpError(
        422,
        "invalid_input",
        "Use a nickname of 1 to 32 characters.",
        "/nickname",
      );
    }
    if (!message || message.length > 280) {
      throw new HttpError(422, "invalid_input", "Write a note of 1 to 280 characters.", "/message");
    }

    // Only the two validated fields cross the table's write boundary.
    const row = await ctx.db.system.comments.create({ nickname, message });
    return { id: row.id };
  },
);
