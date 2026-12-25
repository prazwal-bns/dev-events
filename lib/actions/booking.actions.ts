'use server';
import { Booking } from "@/database/booking.model";
import { connectToDatabase } from "../mongodb";

export const createBooking = async ({ eventId, slug, email }: { eventId: string; slug: string; email: string }) => {
    try {
        await connectToDatabase();
        await Booking.create({ eventId, slug, email });
        return { success: true};
    }
    catch (error) {
        console.error('Error creating booking:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Something went wrong',
        };
    }
}