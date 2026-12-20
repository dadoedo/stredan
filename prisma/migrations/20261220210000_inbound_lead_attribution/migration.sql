-- First-touch attribution on website inquiries. Safe to re-run.

ALTER TABLE "InboundLead" ADD COLUMN IF NOT EXISTS "utmTerm" TEXT;
ALTER TABLE "InboundLead" ADD COLUMN IF NOT EXISTS "utmContent" TEXT;
ALTER TABLE "InboundLead" ADD COLUMN IF NOT EXISTS "gclid" TEXT;
ALTER TABLE "InboundLead" ADD COLUMN IF NOT EXISTS "fbclid" TEXT;
ALTER TABLE "InboundLead" ADD COLUMN IF NOT EXISTS "msclkid" TEXT;
ALTER TABLE "InboundLead" ADD COLUMN IF NOT EXISTS "landingPath" TEXT;
ALTER TABLE "InboundLead" ADD COLUMN IF NOT EXISTS "referrer" TEXT;
