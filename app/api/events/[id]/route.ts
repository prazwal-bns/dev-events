import { Event } from "@/database";
import { connectToDatabase } from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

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

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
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

        const formData = await req.formData();
        let updatedEvent;

        try {
            updatedEvent = Object.fromEntries(formData.entries());
        }
        catch (err) {
            return NextResponse.json({ message: "Invalid Form Data" }, { status: 400 });
        }

        const file = formData.get("image") as File;
        if(!file) return NextResponse.json({ message: "Image file is required" }, { status: 400 });

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const uploadResult = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream({
                resource_type: "image",
                folder: "events",
            }, (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }).end(buffer);
        });

        updatedEvent.image = (uploadResult as { secure_url: string }).secure_url;

        const updated = await Event.findByIdAndUpdate(id, updatedEvent, { new: true });
        return NextResponse.json({ message: "Event updated successfully", event: updated }, { status: 200 });

    }
    catch(err){
        console.error(err);
        return NextResponse.json({ message: "Database connection failed", error: err instanceof Error ? err.message : "Unknown Error" }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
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

        await Event.findByIdAndDelete(id);
        return NextResponse.json({ message: "Event deleted successfully" }, { status: 200 });
    }
    catch(err){
        console.error(err);
        return NextResponse.json({ message: "Database connection failed", error: err instanceof Error ? err.message : "Unknown Error" }, { status: 500 });
    }
}