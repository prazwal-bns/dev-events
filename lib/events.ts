import { Event, type IEvent } from "@/database";
import { connectToDatabase } from "@/lib/mongodb";

// Reads events straight from MongoDB. Server components should call this instead of
// fetching their own /api routes: during `next build` there is no running server yet,
// so a request to NEXT_PUBLIC_BASE_URL fails and breaks the prerender.
export async function getEvents(): Promise<IEvent[]> {
  await connectToDatabase();
  const events = await Event.find().sort({ createdAt: -1 }).lean();

  // Convert ObjectId and Date values to plain JSON-safe values
  return JSON.parse(JSON.stringify(events)) as IEvent[];
}
