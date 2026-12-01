"use client";

import { useEffect, useState } from "react";
import { fetchPublicStats, type PublicStats } from "@/services/publicService";

export function StatsSection() {
  const [stats, setStats] = useState<PublicStats | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicStats().then((data) => {
      if (active && data) setStats(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const items = [
    {
      value: stats ? stats.totalStudents.toLocaleString() : "—",
      label: "Students Registered",
    },
    {
      value: stats ? stats.totalCompanies.toLocaleString() : "—",
      label: "Partner Companies",
    },
    {
      value: stats ? stats.totalSeats.toLocaleString() : "—",
      label: "Internship Seats",
    },
    {
      value: stats ? `${stats.avgMatchScore}%` : "—",
      label: "Allocation Accuracy",
    },
  ];

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <dl className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
          {items.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center justify-center rounded-xl border border-border/50 bg-card p-6 text-center"
            >
              <dt className="text-3xl font-bold text-primary">{stat.value}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{stat.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
