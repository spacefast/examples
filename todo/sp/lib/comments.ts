import { get_post } from "spacepress/server/wp";

/** How many WordPress comments a task has. */
export function commentCountFor(taskId: number): number {
  const post = get_post(taskId);
  if (!post) return 0;
  const n = Number.parseInt(post.comment_count, 10);
  return Number.isInteger(n) && n > 0 ? n : 0;
}
