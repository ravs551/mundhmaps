"use client";

import { Check, Clock } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { MapTools, MapView, Path, Pin } from "@/components/ui/map";
import { cn } from "@/lib/utils";
import { jobs, route } from "./data";

/** One crew's jobs in driving order. Finishing a job moves the van along. */
export default function CrewDay() {
  const [done, setDone] = useState(2);
  const next = jobs[done];

  return (
    <main className="flex h-dvh flex-col-reverse md:flex-row">
      <section className="flex min-h-0 flex-1 flex-col md:w-96 md:flex-none md:border-r">
        <header className="bg-secondary p-5">
          <h1 className="text-2xl font-extrabold tracking-tight">
            {next ? `Next: ${next.street}` : "All jobs done"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {next
              ? `${next.work} at ${next.time}`
              : `${jobs.length} jobs finished today`}
          </p>
          <div className="mt-4 flex gap-2">
            <Button disabled={!next} onClick={() => setDone(done + 1)}>
              Finish job
            </Button>
            <Button
              variant="outline"
              disabled={done === 0}
              onClick={() => setDone(done - 1)}
            >
              Undo
            </Button>
          </div>
        </header>
        <ol className="min-h-0 flex-1 overflow-y-auto p-5">
          {jobs.map((job, index) => (
            <li key={job.street} className="group flex gap-4">
              <div className="flex flex-col items-center">
                <StopNumber index={index} done={done} />
                <span className="bg-border w-0.5 flex-1 group-last:hidden" />
              </div>
              <div className={cn("pb-6", index < done && "opacity-60")}>
                <p className="leading-7 font-bold">{job.street}</p>
                <p className="text-muted-foreground text-sm">{job.work}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm tabular-nums">
                  <Clock className="size-3.5" aria-hidden />
                  {job.time}
                  {job.drive > 0 && `, ${job.drive} min drive`}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <MapView
        className="h-[45%] md:h-full md:flex-1"
        bounds={[
          [-122.335, 49.027],
          [-122.247, 49.068],
        ]}
        fitBoundsOptions={{ padding: 40 }}
      >
        <Path
          points={route}
          color="#8fb4c6"
          width={5}
          progress={jobs[Math.max(0, done - 1)].reached}
          done={{ color: "#c2187f" }}
        />
        {jobs.map((job, index) => (
          <Pin
            key={job.street}
            at={job.at}
            label={job.street}
            hint={job.street}
          >
            <StopNumber index={index} done={done} />
          </Pin>
        ))}
        <MapTools tools={["zoom", "locate"]} />
      </MapView>
    </main>
  );
}

function StopNumber({ index, done }: { index: number; done: number }) {
  return (
    <span
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm font-bold shadow-sm",
        index < done && "border-primary bg-primary text-primary-foreground",
        index === done && "border-primary bg-background text-primary",
        index > done && "bg-background",
      )}
    >
      {index < done ? (
        <Check className="size-4" aria-label="Done" />
      ) : (
        index + 1
      )}
    </span>
  );
}
