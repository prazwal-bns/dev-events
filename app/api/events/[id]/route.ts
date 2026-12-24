import { Event } from "@/database";
import { connectToDatabase } from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try{
        await connectToDatabase();
        const {id} = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { message: "Invalid Event ID" },
                { status: 400 }
            );
        }

        const event = await Event.findById(id);
        if (!event) {
            return NextResponse.json(
                { message: "Event not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ message: "Event fetched successfully", event }, { status: 200 });

    }
    catch(err){
        console.error(err);
        return NextResponse.json({ message: "Database connection failed", error: err instanceof Error ? err.message : "Unknown Error" }, { status: 500 });
    }
}