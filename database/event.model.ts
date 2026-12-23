import { Schema, model, models, type HydratedDocument, type Model } from "mongoose";

export interface IEvent {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string; // Stored as YYYY-MM-DD
  time: string; // Stored as 24-hour HH:mm
  mode: string; // e.g. online, offline, hybrid
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i;

// Lowercase, strip punctuation, and join words with hyphens: "React Summit 2026!" -> "react-summit-2026"
function generateSlug(title: string): string {
  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!slug) throw new Error(`Cannot generate a slug from title "${title}"`);
  return slug;
}

// Accept YYYY-MM-DD or any string Date can parse, and always return YYYY-MM-DD
function normalizeDate(raw: string): string {
  const value = raw.trim();
  const isIso = ISO_DATE_PATTERN.test(value);
  const parsed = isIso ? new Date(`${value}T00:00:00Z`) : new Date(value);
  if (Number.isNaN(parsed.getTime())) throw new Error(`Invalid date "${raw}"`);

  // ISO strings are parsed as UTC, other strings as local time, so read the matching getters
  const year = isIso ? parsed.getUTCFullYear() : parsed.getFullYear();
  const month = (isIso ? parsed.getUTCMonth() : parsed.getMonth()) + 1;
  const day = isIso ? parsed.getUTCDate() : parsed.getDate();
  const normalized = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  // Reject ISO dates that rolled over, such as 2026-02-30
  if (isIso && normalized !== value) throw new Error(`Invalid date "${raw}"`);
  return normalized;
}

// Accept "HH:mm" or "h:mm AM/PM" and always return 24-hour HH:mm
function normalizeTime(raw: string): string {
  const match = TIME_PATTERN.exec(raw.trim());
  if (!match) throw new Error(`Invalid time "${raw}". Use "HH:mm" or "h:mm AM/PM"`);

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem) {
    if (hours < 1 || hours > 12) throw new Error(`Invalid time "${raw}"`);
    if (meridiem === "PM" && hours !== 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
  }

  if (hours > 23 || minutes > 59) throw new Error(`Invalid time "${raw}"`);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

// trim + required rejects empty and whitespace-only strings
const requiredString = {
  type: String,
  required: true,
  trim: true,
} as const;

// Mongoose's required check passes empty arrays, so require at least one item
const requiredStringArray = {
  type: [String],
  required: true,
  validate: {
    validator: (items: string[]) => items.some((item) => item.trim().length > 0),
    message: "{PATH} must contain at least one non-empty value",
  },
} as const;

const EventSchema = new Schema<IEvent>(
  {
    title: requiredString,
    // Not required here: it's generated in the pre-save hook, which runs after validation
    slug: { type: String, unique: true },
    description: requiredString,
    overview: requiredString,
    image: requiredString,
    venue: requiredString,
    location: requiredString,
    date: requiredString,
    time: requiredString,
    mode: requiredString,
    audience: requiredString,
    agenda: requiredStringArray,
    organizer: requiredString,
    tags: requiredStringArray,
  },
  { timestamps: true },
);

// Regenerate the slug only when the title changes, and normalize date and time before writing
EventSchema.pre<HydratedDocument<IEvent>>("save", function () {
  if (this.isModified("title")) {
    this.slug = generateSlug(this.title);
  }

  this.date = normalizeDate(this.date);
  this.time = normalizeTime(this.time);
});

export const Event: Model<IEvent> =
  (models.Event as Model<IEvent> | undefined) ?? model<IEvent>("Event", EventSchema);
