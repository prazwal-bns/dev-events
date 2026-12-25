import { Event } from "@/database";
import { connectToDatabase } from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = { params: Promise<{ slug: string }> };

// Lowercase words separated by single hyphens, matching the slugs generated from event titles
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const { slug } = await params;

    // Reject missing or malformed slugs before touching the database
    if (!slug || !SLUG_PATTERN.test(slug)) {
      return NextResponse.json({ message: "Invalid slug" }, { status: 400 });
    }

    await connectToDatabase();
    const event = await Event.findOne({ slug }).lean();

    if (!event) {
      return NextResponse.json({ message: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Event fetched", event }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Failed to fetch event" }, { status: 500 });
  }
}
