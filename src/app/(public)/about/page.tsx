
"use client";

import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Ticket,
} from "lucide-react";

export default function AboutPage() {
  const pillars = [
    {
      number: "01",
      title: "What is TED?",
      description:
        "TED is a global platform dedicated to spreading ideas through short, powerful talks. Founded in 1984, TED started as a conference on Technology, Entertainment, and Design. Today, it covers science, business, arts, and much more. Through its mission of Ideas Worth Spreading, TED brings together remarkable people to share perspectives that can change the way we see the world.",
      cta: {
        label: "Explore TED Talks",
        href: "https://www.ted.com/talks",
        external: true,
      },
    },
    {
      number: "02",
      title: "What is TEDx?",
      description:
        "TEDx events are independently organized gatherings that bring the TED experience to local communities under a license from TED. Organized by passionate individuals and volunteers, these events create a space for sharing ideas, discovering new perspectives, and starting conversations that matter.",
      cta: null,
    },
    {
      number: "03",
      title: "About TEDxVSSUT",
      description:
        "TEDxVSSUT brings the spirit of TED to Veer Surendra Sai University of Technology, Burla. Our aim is to create a platform for inspiring voices, fresh ideas, and meaningful conversations. We bring together students, faculty, alumni, and thinkers to explore perspectives that challenge the ordinary and encourage people to think differently.",
      cta: {
        label: "Get Your Pass",
        href: "/passes",
        external: false,
      },
    },
  ];

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-black text-white">

      {/* HERO SECTION */}
      <section className="border-b border-zinc-900">
        <div className="mx-auto w-full max-w-6xl px-4 py-16
          sm:px-6 sm:py-20
          md:py-24
          lg:px-8 lg:py-32">

          <div className="max-w-3xl">

            <p className="mb-6 flex flex-wrap items-center gap-3
              text-[10px] font-semibold uppercase tracking-[0.2em]
              text-red-500
              sm:mb-8 sm:text-xs sm:tracking-[0.25em]">

              <span className="h-px w-6 bg-red-600 sm:w-8" />
              About the event
            </p>

            <h1 className="text-[clamp(3.2rem,10vw,7rem)]
              font-black leading-[0.95]
              tracking-[-0.06em]">

              Ideas.
              <br />

              <span className="text-red-600">
                Voices.
              </span>

              <br />

              Perspectives.
            </h1>

            <p className="mt-6 max-w-xl
              text-sm leading-7 text-zinc-400
              sm:mt-8 sm:text-base sm:leading-8
              lg:text-lg">

              A platform where different perspectives come together,
              conversations begin, and ideas find the stage they deserve.

            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2
              text-xs text-zinc-500
              sm:mt-9 sm:text-sm">

              <span className="h-px w-7 bg-zinc-700 sm:w-10" />

              <span>TEDxVSSUT 2027</span>

              <span className="text-zinc-700">/</span>

              <span>Dialects of Discovery</span>

            </div>

          </div>
        </div>
      </section>

      {/* ABOUT CONTENT */}
      <section className="mx-auto w-full max-w-6xl
        px-4 py-16
        sm:px-6 sm:py-20
        lg:px-8 lg:py-28">

        <div className="mb-10 flex flex-col gap-4
          sm:mb-12
          md:flex-row md:items-end md:justify-between
          md:gap-8
          lg:mb-14">

          <div>
            <p className="mb-3 text-[10px] font-semibold uppercase
              tracking-[0.2em] text-red-500
              sm:mb-4 sm:text-xs">

              Get to know us
            </p>

            <h2 className="text-2xl font-bold tracking-tight
              sm:text-3xl
              lg:text-4xl">

              The story behind TEDx.
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-zinc-500
            sm:text-base">

            From a global movement to a local stage,
            discover what makes these events special.

          </p>

        </div>

        {/* NUMBERED CONTENT */}
        <div className="border-t border-zinc-800">

          {pillars.map((item) => (
            <article
              key={item.number}
              className="group grid
                grid-cols-[32px_minmax(0,1fr)]
                gap-3
                border-b border-zinc-800
                py-8
                sm:grid-cols-[48px_minmax(0,1fr)]
                sm:gap-5 sm:py-10
                md:grid-cols-[70px_minmax(0,1fr)]
                md:gap-8
                lg:grid-cols-[100px_minmax(0,1fr)]
                lg:gap-10 lg:py-12"
            >

              {/* NUMBER */}
              <div className="pt-1 text-xs font-semibold
                tracking-widest text-red-600
                sm:text-sm">

                {item.number}

              </div>

              {/* CONTENT */}
              <div className="min-w-0 max-w-3xl">

                <h3 className="text-xl font-bold tracking-tight
                  transition-colors duration-200
                  group-hover:text-red-500
                  sm:text-2xl
                  lg:text-3xl">

                  {item.title}

                </h3>

                <p className="mt-4 text-sm leading-7 text-zinc-400
                  sm:mt-5 sm:text-base sm:leading-8">

                  {item.description}

                </p>

                {item.cta && (
                  <div className="mt-6 sm:mt-7">

                    {item.cta.external ? (

                      <a
                        href={item.cta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2
                          text-sm font-semibold text-white
                          transition-colors hover:text-red-500"
                      >

                        {item.cta.label}

                        <ExternalLink className="h-4 w-4 shrink-0" />

                      </a>

                    ) : (

                      <Link
                        href={item.cta.href}
                        className="inline-flex min-h-11 items-center
                          justify-center gap-2 rounded-lg
                          bg-red-600 px-5 py-3
                          text-sm font-semibold text-white
                          transition-colors hover:bg-red-500"
                      >

                        <Ticket className="h-4 w-4 shrink-0" />

                        {item.cta.label}

                        <ArrowRight className="h-4 w-4 shrink-0" />

                      </Link>

                    )}

                  </div>
                )}

              </div>

            </article>
          ))}

        </div>

      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto w-full max-w-6xl
        px-4 pb-16
        sm:px-6 sm:pb-20
        lg:px-8 lg:pb-24">

        <div className="rounded-xl border border-zinc-800
          p-5
          sm:rounded-2xl sm:p-8
          md:p-10
          lg:p-12">

          <p className="mb-5 text-[10px] font-semibold uppercase
            tracking-[0.2em] text-red-500
            sm:text-xs">

            Dialects of Discovery

          </p>

          <div className="flex flex-col gap-7
            lg:flex-row lg:items-end lg:justify-between lg:gap-10">

            <div className="min-w-0 max-w-xl">

              <h2 className="text-2xl font-bold tracking-tight
                leading-tight
                sm:text-3xl
                lg:text-5xl">

                Every idea starts with a conversation.

              </h2>

              <p className="mt-4 text-sm leading-7 text-zinc-400
                sm:mt-5 sm:text-base">

                Be a part of the experience. Listen, connect,
                discover, and share ideas worth spreading.

              </p>

            </div>

            <Link
              href="/passes"
              className="inline-flex min-h-12 w-full shrink-0
                items-center justify-center gap-3
                rounded-lg bg-red-600 px-6 py-4
                text-sm font-bold text-white
                transition-colors hover:bg-red-500
                sm:w-fit
                lg:min-w-[180px]"
            >

              Book Your Pass

              <ArrowRight className="h-4 w-4 shrink-0" />

            </Link>

          </div>

        </div>

      </section>

    </main>
  );
}
