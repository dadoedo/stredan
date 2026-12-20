import Link from "next/link";
import { inboundAttributionSummary } from "@/lib/inbound-attribution";
import { prisma } from "@/lib/prisma";

export async function InboundLeadsPanel() {
  let rows: Awaited<ReturnType<typeof prisma.inboundLead.findMany>> = [];
  let missingTable = false;

  try {
    rows = await prisma.inboundLead.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  } catch {
    missingTable = true;
  }

  return (
    <section>
      <h3 className="font-heading text-lg font-semibold">Dopyty z webu</h3>
      <p className="mt-1 mb-4 text-sm text-muted">
        Správy z formulára na stredan.sk. Nie sú v outbound pipeline a automaticky
        sa nikomu neposielajú.
      </p>

      {missingTable ? (
        <p className="rounded border border-border p-4 text-sm text-muted">
          Tabuľka InboundLead ešte v databáze nie je. Po migrácii sa tu dopyty
          objavia.
        </p>
      ) : rows.length === 0 ? (
        <p className="py-4 text-sm text-muted">Zatiaľ žiadne dopyty z webu.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] border-collapse text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="border-b border-border px-3 py-2 font-medium">Kedy</th>
                <th className="border-b border-border px-3 py-2 font-medium">Meno</th>
                <th className="border-b border-border px-3 py-2 font-medium">E-mail</th>
                <th className="border-b border-border px-3 py-2 font-medium">Firma</th>
                <th className="border-b border-border px-3 py-2 font-medium">Téma</th>
                <th className="border-b border-border px-3 py-2 font-medium">Jazyk</th>
                <th className="border-b border-border px-3 py-2 font-medium">Zdroj</th>
                <th className="border-b border-border px-3 py-2 font-medium">Mail</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-surface-2/40">
                  <td className="border-b border-border px-3 py-2 text-muted whitespace-nowrap">
                    {row.createdAt.toLocaleString("sk-SK")}
                  </td>
                  <td className="border-b border-border px-3 py-2">
                    <Link
                      href={`/admin/leads/inbound/${row.id}`}
                      className="font-medium hover:underline"
                    >
                      {row.name}
                    </Link>
                  </td>
                  <td className="border-b border-border px-3 py-2">{row.email}</td>
                  <td className="border-b border-border px-3 py-2 text-muted">
                    {row.company ?? "—"}
                  </td>
                  <td className="border-b border-border px-3 py-2 text-muted">
                    {row.offer ?? "—"}
                  </td>
                  <td className="border-b border-border px-3 py-2 text-muted">
                    {row.locale}
                  </td>
                  <td className="border-b border-border px-3 py-2 text-muted">
                    {inboundAttributionSummary(row) || "—"}
                  </td>
                  <td className="border-b border-border px-3 py-2 text-muted">
                    {row.emailSent ? "odoslaný" : row.emailError ? "chyba" : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
