import Link from "next/link";
import { notFound } from "next/navigation";
import { presentInboundAttribution } from "@/lib/inbound-attribution";
import { prisma } from "@/lib/prisma";

export default async function AdminInboundLeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await prisma.inboundLead.findUnique({ where: { id } });
  if (!lead) notFound();
  const attribution = presentInboundAttribution(lead);

  return (
    <div className="space-y-6">
      <p>
        <Link href="/admin/leads" className="text-sm underline">
          ← Späť na leady
        </Link>
      </p>
      <div>
        <h2 className="font-heading text-xl font-semibold">{lead.name}</h2>
        <p className="text-sm text-muted">
          {lead.email}
          {lead.company ? ` · ${lead.company}` : ""}
          {` · ${lead.createdAt.toLocaleString("sk-SK")}`}
        </p>
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Téma</dt>
          <dd>{lead.offer ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-muted">Jazyk</dt>
          <dd>{lead.locale}</dd>
        </div>
        <div>
          <dt className="text-muted">Stránka</dt>
          <dd>{lead.pagePath ?? "—"}</dd>
        </div>
        {attribution.map((field) => (
          <div key={field.label}>
            <dt className="text-muted">{field.label}</dt>
            <dd className="break-all">{field.value}</dd>
          </div>
        ))}
        <div>
          <dt className="text-muted">Interný e-mail</dt>
          <dd>
            {lead.emailSent
              ? "odoslaný na david@stredan.sk"
              : (lead.emailError ?? "neodoslaný")}
          </dd>
        </div>
      </dl>
      <section>
        <h3 className="mb-2 font-medium">Správa</h3>
        <p className="whitespace-pre-wrap text-sm">{lead.message}</p>
      </section>
    </div>
  );
}
