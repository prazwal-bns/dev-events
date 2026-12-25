import EventCard from "@/components/EventCard";
import ExploreBtn from "@/components/ExploreBtn";
import { IEvent } from "@/database";
import { getEvents } from "@/lib/events";
import { cacheLife, cacheTag } from "next/cache";

export const instant = false;

const Page = async() => {
  'use cache';
  cacheLife('hours');
  cacheTag('events');

  const events = await getEvents();
  return (
    <section>
      <h1 className="text-center">The Hub for every event you can&apos;t Miss</h1>
      <p className="text-center">
        Hackathons, Conferences, Meetups, and more...
      </p>

      <ExploreBtn />
      <div className="mt-20 space-y-7">
        <h3>Featured Events</h3>
        <ul className="events">
          {events && events.length > 0 && events.map((event: IEvent) => (
            <li key={event.title}>
              <EventCard {...event} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Page;
