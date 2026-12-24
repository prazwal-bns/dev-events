import { Event } from "@/database";
import { connectToDatabase } from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectToDatabase();
        const formData = await req.formData();

        let event;
        try {
            event = Object.fromEntries(formData.entries());
        } catch (err) {
            return NextResponse.json({ message: "Invalid Form Data" }, { status: 400 });
        }

        const createdEvent = await Event.create(event);
        return NextResponse.json({ message: "Event Created", event: createdEvent},{status: 201 })
    }
    catch (err) {
        console.error(err)
        return NextResponse.json({ message: "Event Creation Failed", error: err instanceof Error ? err.message : "Unknown Error" }, { status: 500 });
    }
}