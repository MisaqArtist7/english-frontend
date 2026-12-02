import type { CefrLevel, Language } from "@/types/common";

export type AiScenario =
  | "general_chat"
  | "ielts_speaking"
  | "german_embassy"
  | "writing_review";

export interface ScenarioConfig {
  id: AiScenario;
  title: string;
  description: string;
  starters: Record<Language, string[]>;
}

export const AI_SCENARIOS: ScenarioConfig[] = [
  {
    id: "general_chat",
    title: "مکالمه روزمره",
    description: "گفتگوی آزاد و اصلاح غلط‌های گرامری و لغوی به فارسی",
    starters: {
      english: [
        "Hi! Yesterday I go to the park and meet my old friend.",
        "Can we talk about my daily routine and hobbies?",
        "How can I sound more natural when ordering coffee?",
      ],
      german: [
        "Hallo! Gestern ich bin ins Kino gegangen mit mein Freund.",
        "Können wir über meinen Alltag sprechen?",
        "Ich möchte im Café in Berlin einen Kaffee bestellen.",
      ],
    },
  },
  {
    id: "ielts_speaking",
    title: "مصاحبه Speaking آیلتس",
    description: "شبیه‌سازی ممتحن آیلتس (Part 1, 2, 3) با بازخورد تخصصی",
    starters: {
      english: [
        "Let's start an IELTS Speaking Part 1 interview about my hometown.",
        "Give me a Cue Card for IELTS Speaking Part 2 about a memorable trip.",
        "Ask me a Part 3 abstract question about technology and education.",
      ],
      german: [
        "Lass uns eine mündliche Prüfung (Goethe) über Reisen üben.",
        "Stell mir bitte Fragen zum Thema Arbeit und Beruf.",
        "Wie kann ich meine Meinung auf Deutsch besser begründen?",
      ],
    },
  },
  {
    id: "german_embassy",
    title: "مصاحبه سفارت و مهاجرت",
    description: "تمرین سوالات مصاحبه ویزای تحصیلی و کاری",
    starters: {
      english: [
        "Ask me visa interview questions about why I chose this university.",
        "How should I explain my study plan clearly in an interview?",
        "Let's practice a job interview introduction for a software role.",
      ],
      german: [
        "Stellen Sie mir bitte typische Fragen für das Botschaftsinterview.",
        "Warum möchten Sie in Deutschland studieren? Lass uns meine Antwort üben.",
        "Ich möchte mich auf ein Vorstellungsgespräch in Deutschland vorbereiten.",
      ],
    },
  },
  {
    id: "writing_review",
    title: "تصحیح متن و Writing",
    description: "ارسال پاراگراف برای بررسی گرامر، واژگان و نسخه ارتقایافته",
    starters: {
      english: [
        "Please review my paragraph: Nowadays many people prefers working from home because it save time and reduce stress.",
        "Check this email: Dear Sir, I am write to apply for the position of frontend developer.",
        "Help me rewrite this sentence at a C1 academic level: Learning languages is very good for your brain.",
      ],
      german: [
        "Bitte korrigiere meinen Text: Ich lerne Deutsch seit ein Jahr weil ich möchte in Deutschland arbeiten.",
        "Überprüfe diese E-Mail: Sehr geehrte Damen und Herren, ich interessiere mich für die Stelle.",
        "Wie kann ich diesen Satz formeller schreiben?",
      ],
    },
  },
];

export interface AiTutorConfig {
  language: Language;
  level: CefrLevel;
  scenario: AiScenario;
}
