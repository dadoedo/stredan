export const PUBLIC_OFFERS = [
  {
    slug: "pilot-agent",
    code: "B",
    ctaKind: "booking" as const,
    name: {
      sk: "Jeden AI agent na jeden proces",
      en: "One AI agent for one process",
    },
    description: {
      sk: "Jednorazovo nasadíme jedného agenta na jednu konkrétnu prácu vo firme. Konzultácia patrí k implementácii. Model, API, hosting a podpora sú osobitne.",
      en: "A one-off deployment of one agent for one concrete job in the company. Consultation is part of the implementation. Model, API, hosting, and support are separate.",
    },
    body: {
      sk: "Najmenší rozsah, v ktorom sa dá začať. Najprv pomenujeme proces: čo doň vstupuje, čo z neho má vyjsť a kto to dnes robí. Potom agenta postavíme a odovzdáme v prevádzke. Predplatné modelu, API, hosting a prípadná ďalšia podpora nie sú v cene implementácie.",
      en: "The smallest scope to start with. First we name the process: what goes in, what should come out, and who does it today. Then we build the agent and hand it over running. Model subscriptions, API use, hosting, and any later support are not inside the implementation fee.",
    },
    cta: {
      sk: "Vybrať termín hovoru s Dávidom",
      en: "Pick a time to talk to Dávid",
    },
    forWhom: {
      sk: "Pre firmu, ktorá vie ukázať jednu opakovanú prácu a chce ju dať jednému agentovi.",
      en: "A company that can point to one repeated job and wants one agent on it.",
    },
    notFor: {
      sk: "Pre koho ešte nevie, ktorý proces zobrať. Vtedy sa začína rozborom procesov.",
      en: "Anyone who cannot yet name the process. That starts with a process review.",
    },
  },
  {
    slug: "ai-audit",
    code: "A",
    ctaKind: "email" as const,
    mailSubject: "Rozbor procesov",
    name: {
      sk: "Rozbor procesov, keď neviete, kde začať",
      en: "A process review when you don’t know where to start",
    },
    description: {
      sk: "Prejdeme vaše procesy a povieme, kde AI pomôže, kde stačí lepšie nastavenie a kde nesedí. Inde tomu hovoria AI audit.",
      en: "We go through your processes and say where AI helps, where better setup is enough, and where it does not fit. Elsewhere this is called an AI audit.",
    },
    body: {
      sk: "Inde tomu hovoria AI audit. U nás je to rozbor procesov a robí ho ten, kto to potom vie aj postaviť. Napíšete, čo vás brzdí. Prejdeme, čo do procesu vstupuje, čo z neho má vyjsť a kto to dnes robí ručne. Povieme, či má zmysel ísť ďalej, alebo či AI nie je správna cesta. Rozbor na tejto stránke nemá cenu a tlačidlo iba otvorí e-mail.",
      en: "Elsewhere this is called an AI audit. Here it is a process review, done by the people who can then build it. You write what is slowing you down. We go through what enters the process, what should come out, and who does it by hand today. We say whether it is worth going further, or whether AI is the wrong tool. This page does not price the review, and the button only opens an email.",
    },
    cta: {
      sk: "Napísať ohľadom rozboru",
      en: "Write about a review",
    },
    forWhom: {
      sk: "Pre firmu, ktorá cíti, že sa práca niekde zasekáva, a ešte nevie, kde s AI začať.",
      en: "A company that feels work getting stuck somewhere and does not yet know where to start with AI.",
    },
    notFor: {
      sk: "Pre koho už vie, ktorý proces chce riešiť. Vtedy stačí úvodný hovor.",
      en: "Anyone who already knows which process to work on. An intro call is enough.",
    },
  },
  {
    slug: "custom-ai-app",
    code: "E",
    ctaKind: "email" as const,
    mailSubject: "Vlastný softvér",
    name: {
      sk: "Vlastní agenti a interné nástroje",
      en: "Custom agents and internal tools",
    },
    description: {
      sk: "Keď proces potrebuje vlastného agenta alebo internú aplikáciu, nie len nastavenie toho, čo už máte.",
      en: "For when a process needs its own agent or internal application, not only better setup of what you already have.",
    },
    body: {
      sk: "Vlastného agenta alebo interný nástroj staviame, keď je jasné, čo má robiť. Napojíme ho na systémy, ktoré odsúhlasíte, a odovzdáme v prevádzke. Nie je to mesačný prenájom tímu. Napíšte, čo by mal systém zvládnuť.",
      en: "We build a custom agent or internal tool once it is clear what it must do. We connect it to the systems you approve and hand it over running. It is not a monthly team rental. Write what the system would need to handle.",
    },
    cta: {
      sk: "Napísať ohľadom vlastného softvéru",
      en: "Write about custom software",
    },
    forWhom: {
      sk: "Keď existujúci nástroj nestačí a viete pomenovať, čo má nový systém robiť.",
      en: "When the current tool is not enough and you can name what the new system must do.",
    },
    notFor: {
      sk: "Pre prácu, ktorú zvládne jeden agent nad tým, čo už používate.",
      en: "A job that one agent can do on top of what you already use.",
    },
  },
  {
    slug: "shadow-ai",
    code: "C",
    ctaKind: "booking" as const,
    name: {
      sk: "Prístup a dáta pri nasadení",
      en: "Access and data in the deployment",
    },
    description: {
      sk: "Súčasť každého nasadenia, nie samostatný balík.",
      en: "Part of every deployment, not a separate package.",
    },
    body: {
      sk: "Pri každej implementácii si povieme, ktoré systémy AI číta, kam idú dáta a kto drží kľúče. Prístupy zostávajú u vás. Nie je to oddelený produkt s vlastnou cenou na tejto stránke.",
      en: "In every implementation we say which systems the AI reads, where the data goes, and who holds the keys. Access stays with you. This is not a separate product with its own price on this page.",
    },
    cta: {
      sk: "Vybrať termín hovoru s Dávidom",
      en: "Pick a time to talk to Dávid",
    },
    forWhom: {
      sk: "Keď vás pri AI zaujíma, kto má prístup a kam dáta idú.",
      en: "When what matters is who has access and where the data goes.",
    },
    notFor: {
      sk: "Pre hľadanie sľubu, že dáta nikdy neopustia firmu. To závisí od procesu a modelu a povieme to vopred.",
      en: "Anyone looking for a promise that data never leaves the company. That depends on the process and the model, and we say so up front.",
    },
  },
  {
    slug: "ai-integration",
    code: "D",
    ctaKind: "booking" as const,
    name: {
      sk: "Napojenie na to, čo už používate",
      en: "Connecting what you already use",
    },
    description: {
      sk: "AI zapojíme do nástrojov a postupov, ktoré už máte. Napájame len to, čo k práci patrí a čo odsúhlasíte.",
      en: "We build AI into the tools and routines you already have. We connect only what the work needs and what you approve.",
    },
    body: {
      sk: "Nie je to ďalší softvér v cenníku. Ak práca sedí v pošte, tabuľke alebo v systéme, ktorý už máte, napojíme to, čo k nej patrí. Čo neodsúhlasíte, nenapájame.",
      en: "This is not another product on a price list. If the job lives in email, a spreadsheet, or a system you already have, we connect what belongs to it. What you don’t approve, we don’t connect.",
    },
    cta: {
      sk: "Vybrať termín hovoru s Dávidom",
      en: "Pick a time to talk to Dávid",
    },
    forWhom: {
      sk: "Pre proces, ktorý už má svoje nástroje a nechcete kvôli nemu novú aplikáciu.",
      en: "A process that already has its tools, when you don’t want a new application for it.",
    },
    notFor: {
      sk: "Pre stavanie systému od nuly. Na to je rozhovor o vlastnom softvéri.",
      en: "Building a system from nothing. That is a conversation about custom software.",
    },
  },
] as const;

export function offerBySlug(slug: string) {
  return PUBLIC_OFFERS.find((offer) => offer.slug === slug) ?? null;
}
