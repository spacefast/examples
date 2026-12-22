import { mutation } from "spacepress";
import { HttpError } from "spacepress/server";

// A mutation runs on the server. A <form action={greet}> posts straight to it,
// and the handler's second parameter type is the form's fields.
export const greet = mutation({ access: "anyone" }, async (_ctx, { name }: { name: string }) => {
  if (name.trim() === "" || name.length > 60) {
    throw new HttpError(422, "invalid_input", "Enter a name up to 60 characters.", "/name");
  }
  return { message: `Hello, ${name}.` };
});
