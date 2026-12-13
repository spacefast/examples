import { collection, f, table } from "spacepress";

export const workshops = collection(
  {
    title: f.text().min(1).max(120),
    slug: f.slug({ source: "title" }),
    open: f.boolean().default(false),
  },
  { access: { read: "anyone", create: "editor", update: "editor", delete: false } },
);

// Staff issue a booking. Only its student can see it. Confirmation goes through the mutation.
export const bookings = table(
  {
    workshopId: f.ref(workshops),
    studentId: f.integer(),
    confirmed: f.boolean().default(false),
  },
  {
    access: {
      read: ({ user }) => (user ? { studentId: user.id } : false),
      create: "editor",
      update: false,
      delete: false,
    },
  },
).index(["workshopId", "studentId"], { unique: true });
