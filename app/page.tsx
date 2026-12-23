import ExploreBtn from "@/components/ExploreBtn";

const page = () => {
  return (
    <section>
      <h1 className="text-center">The Hub for every event you can't Miss</h1>
      <p className="text-center">
        Hackathons, Conferences, Meetups, and more...
      </p>
      
      <ExploreBtn/>
      <div className="mt-20 space-y-7">
        <h3>Featured Events</h3>
        <ul className="events">
          {[1,2,3,4,5].map((event) => (
            <li key={event}>Event: {event}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default page