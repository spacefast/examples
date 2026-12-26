import { collection, f, mutation } from "spacepress";

export const articles = collection(
  {
    title: f.text().min(1).max(120),
    slug: f.slug({ source: "title" }),
    summary: f.text().min(1).max(220).searchable(),
    content: f.richText(),
  },
  {
    label: "Workshop help",
    ui: { singularLabel: "Article", icon: "book", defaultColumns: ["title", "summary"] },
    sync: "content/help/*.md",
    agents: false,
    access: { read: "anyone", create: "editor", update: "editor", delete: false },
  },
);

// This separate, opt-in import never copies a customer conversation into public content.
export const addHelpArticles = mutation(
  { access: "editor", agents: false },
  async ({ db, once }) => {
    return await once("tandem-workshop-help", async () => {
      if (await db.articles.count()) return { added: false };
      await db.articles.create({
        title: "Pick up a bike after a repair",
        slug: "bike-collection",
        summary: "Check when your bike is ready and arrange collection for someone else.",
        content: `<!-- wp:paragraph -->
<p>Open the request for your repair. Wait for a message confirming the bike is ready before you travel. A quote or an estimate of the finish date does not confirm collection.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">If a friend is collecting</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Reply in the same request with their name and the day they plan to visit. Wait for the workshop to confirm. Give your friend the repair number and ask them to bring a lock for the ride home.</p>
<!-- /wp:paragraph -->`,
        status: "published",
      });
      await db.articles.create({
        title: "Find the right inner tube",
        slug: "inner-tubes",
        summary: "Read the tyre size and identify the valve before ordering a spare.",
        content: `<!-- wp:paragraph -->
<p>Look on the side of your tyre for a pair of numbers such as <strong>37-622</strong>. The first number gives the width in millimetres. The second gives the rim diameter where the tyre sits.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Check the valve</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>A Presta valve is narrow and has a small screw at the tip. A Schrader valve looks like a car tyre valve. Send the workshop both tyre numbers and the valve type. For deep rims, include the length of the existing valve.</p>
<!-- /wp:paragraph -->`,
        status: "published",
      });
      await db.articles.create({
        title: "Change a fitting appointment",
        slug: "change-a-fitting",
        summary: "Send the workshop your existing time and two alternatives.",
        content: `<!-- wp:paragraph -->
<p>Reply in your original request. Include the date and time you booked, plus two new times that work for you. Keep your original appointment until you receive confirmation of a new time.</p>
<!-- /wp:paragraph -->`,
        status: "draft",
      });
      return { added: true };
    });
  },
);
