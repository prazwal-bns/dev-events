import { Schema, Types, model, models, type HydratedDocument, type Model } from "mongoose";
import { Event } from "./event.model";

export interface IBooking {
  eventId: Types.ObjectId;
  slug: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

// Requires a non-empty local part, an @, and a domain with a dot, with no whitespace
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BookingSchema = new Schema<IBooking>(
  {
    // Indexed so lookups of bookings by event stay fast
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    slug: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      match: [EMAIL_PATTERN, "Invalid email address"],
    },
  },
  { timestamps: true },
);

// Check the referenced event exists before saving, so bookings can't point at missing events
BookingSchema.pre<HydratedDocument<IBooking>>("save", async function () {
  if (!this.isNew && !this.isModified("eventId")) return;

  const exists = await Event.exists({ _id: this.eventId });
  if (!exists) {
    throw new Error(`Cannot create booking: event ${this.eventId.toString()} does not exist`);
  }
});

export const Booking: Model<IBooking> =
  (models.Booking as Model<IBooking> | undefined) ?? model<IBooking>("Booking", BookingSchema);
