import { mutation, query } from "spacepress";
import { HttpError } from "spacepress/server";

export const findWorkshops = query(
  { access: "anyone" },
  async ({ db }, { term }: { term: string }) => {
    return db.workshops.list({
      where: { status: "published" },
      search: term,
      columns: { title: true, slug: true },
      limit: 10,
    });
  },
);

export const confirmBooking = mutation(
  { access: "authenticated" },
  async ({ db, user }, { bookingId }: { bookingId: number }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const booking = await db.bookings.get(bookingId);
    if (!booking || booking.studentId !== user.id) {
      throw new HttpError(404, "not_found", "Booking not found.");
    }
    const workshop = await db.workshops.get(booking.workshopId);
    if (!workshop || workshop.status !== "published" || !workshop.open) {
      throw new HttpError(409, "closed", "Registration is closed.");
    }
    if (!booking.confirmed) {
      await db.system.bookings.update(booking.id, { confirmed: true });
    }
    return { confirmed: true };
  },
);
