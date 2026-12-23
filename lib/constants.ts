export interface DeveloperEvent {
  image: string;
  title: string;
  slug: string;
  location: string;
  date: string;
  time: string;
}

export const events: DeveloperEvent[] = [
  {
    image: "/images/event1.png",
    title: "Google I/O 2026",
    slug: "google-io-2026",
    location: "Mountain View, CA",
    date: "2026-05-19",
    time: "10:00 AM",
  },
  {
    image: "/images/event2.png",
    title: "Microsoft Build 2026",
    slug: "microsoft-build-2026",
    location: "San Francisco, CA",
    date: "2026-06-02",
    time: "9:00 AM",
  },
  {
    image: "/images/event3.png",
    title: "React Summit 2026",
    slug: "react-summit-2026",
    location: "Amsterdam, Netherlands",
    date: "2026-06-12",
    time: "9:30 AM",
  },
  {
    image: "/images/event4.png",
    title: "HackMIT 2026",
    slug: "hackmit-2026",
    location: "Cambridge, MA",
    date: "2026-09-19",
    time: "10:00 AM",
  },
  {
    image: "/images/event5.png",
    title: "GitHub Universe 2026",
    slug: "github-universe-2026",
    location: "San Francisco, CA",
    date: "2026-10-28",
    time: "7:30 AM",
  },
  {
    image: "/images/event6.png",
    title: "AWS re:Invent 2026",
    slug: "aws-reinvent-2026",
    location: "Las Vegas, NV",
    date: "2026-11-30",
    time: "8:00 AM",
  },
];
