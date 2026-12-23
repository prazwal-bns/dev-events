"use client";
import Image from "next/image";
import posthog from "posthog-js";

export default function ExploreBtn() {
  return (
    <button
      type="button"
      id="explore-btn"
      className="mt-7 mx-auto"
      onClick={() => {
        posthog.capture("explore_events_clicked");
        console.log("Explore button clicked!");
      }}
    >
      <a href="#events">
        Explore Events
        <Image
          src="/icons/arrow-down.svg"
          alt="Arrow Down"
          width={24}
          height={24}
        />
      </a>
    </button>
  );
}
