"use client";
import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import posthog from 'posthog-js'

const NavBar = () => {
  return (
    <header>
      <nav>
        <Link href="/" className="logo">
          <Image src="/icons/logo.png" alt="Logo" width={24} height={24} />

          <p>DevEvent</p>
        </Link>
          <ul>
            <Link href="/">Home</Link>
            <Link href="/">Events</Link>
            <Link href="/" onClick={() => posthog.capture("create_event_clicked")}>Create Event</Link>
          </ul>
      </nav>
      
          <button
            onClick={() => {
              throw new Error("Test error for PostHog instrumentation");
            }}
          >
            Test error
          </button>
    </header>
  );
}

export default NavBar