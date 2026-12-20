-- Inbound website leads. Does not alter the outbound Lead/Company pipeline.

CREATE TABLE IF NOT EXISTS "InboundLead" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT,
    "message" TEXT NOT NULL,
    "offer" TEXT,
    "locale" TEXT NOT NULL DEFAULT 'sk',
    "pagePath" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "emailSent" BOOLEAN NOT NULL DEFAULT false,
    "emailError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InboundLead_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "InboundLead_createdAt_idx" ON "InboundLead"("createdAt");
CREATE INDEX IF NOT EXISTS "InboundLead_email_idx" ON "InboundLead"("email");
