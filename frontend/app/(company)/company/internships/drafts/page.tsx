"use client";

import { PlusIcon, FileTextIcon, ArrowRightIcon } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { LinkButton } from "@/components/ui/button";
import { useCompany } from "@/hooks/useCompany";
import { formatStipendRange, formatDate } from "@/lib/formatters";
import { ROUTES } from "@/lib/constants";

export default function CompanyDraftInternshipsPage() {
  const { internships } = useCompany();
  const drafts = internships.filter((i) => i.status === "Draft");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Draft Internships"
        description={`You have ${drafts.length} saved draft internship${drafts.length !== 1 ? "s" : ""}.`}
      >
        <LinkButton
          href={ROUTES.company.createInternship}
          size="sm"
          className="gap-2 rounded-xl font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <PlusIcon className="size-4" /> Post New Internship
        </LinkButton>
      </PageHeader>

      {drafts.length === 0 ? (
        <EmptyState
          icon={FileTextIcon}
          title="No draft internships"
          description="All your created internships are already submitted or published."
        >
          <LinkButton href={ROUTES.company.internships} size="sm" variant="outline">
            View All Internships
          </LinkButton>
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {drafts.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-border/60 bg-card/80 p-5 shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-foreground">{item.title}</h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {item.sector} · {item.city}, {item.state}
                </p>
                <p className="text-xs text-muted-foreground">
                  Stipend: {formatStipendRange(item.stipendMin, item.stipendMax)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Duration: {formatDate(item.startDate)} – {formatDate(item.endDate)}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/50 flex justify-end">
                <LinkButton
                  href={`${ROUTES.company.internships}/${item.id}`}
                  size="sm"
                  variant="ghost"
                  className="gap-1 text-xs"
                >
                  Open Listing <ArrowRightIcon className="size-3.5" />
                </LinkButton>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
