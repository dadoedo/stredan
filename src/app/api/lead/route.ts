import { handleLeadPost } from "@/lib/lead-handler";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleLeadPost(request, {
    saveLead: async (input) => {
      const row = await prisma.inboundLead.create({
        data: {
          name: input.name,
          email: input.email,
          company: input.company,
          message: input.message,
          offer: input.offer,
          locale: input.locale,
          pagePath: input.pagePath,
          utmSource: input.utmSource,
          utmMedium: input.utmMedium,
          utmCampaign: input.utmCampaign,
          utmTerm: input.utmTerm,
          utmContent: input.utmContent,
          gclid: input.gclid,
          fbclid: input.fbclid,
          msclkid: input.msclkid,
          landingPath: input.landingPath,
          referrer: input.referrer,
        },
      });
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        company: row.company,
        message: row.message,
        offer: row.offer,
        locale: row.locale,
        pagePath: row.pagePath,
        utmSource: row.utmSource,
        utmMedium: row.utmMedium,
        utmCampaign: row.utmCampaign,
        utmTerm: row.utmTerm,
        utmContent: row.utmContent,
        gclid: row.gclid,
        fbclid: row.fbclid,
        msclkid: row.msclkid,
        landingPath: row.landingPath,
        referrer: row.referrer,
      };
    },
    markEmailResult: async (id, result) => {
      await prisma.inboundLead.update({
        where: { id },
        data: {
          emailSent: result.sent,
          emailError: result.error ?? null,
        },
      });
    },
  });
}
