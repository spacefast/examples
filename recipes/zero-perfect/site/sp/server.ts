import { wp } from "spacepress/server/wp";

// SignOut.tsx renders WordPress's login block, whose own label is "Log out".
export const signOutLabel = wp.filter("the_content", { priority: 20 }, (_ctx, content) =>
  content.replace(">Log out</a>", ">Sign out</a>"),
);
