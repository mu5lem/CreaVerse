import type { Lang } from "@/lib/mentor-data";

export type Level = "school" | "college" | "university";

/** Compact system prompt. Small on-device models work best with short, direct instructions. */
export function buildMentorSystemPrompt(opts: {
  subject: string;
  lang: Lang;
  level: Level;
  memory?: string[];
}) {
  const memory =
    opts.memory && opts.memory.length
      ? `\nWhat you remember about this student from earlier chats (use it naturally; do not recite it back unprompted; you remember nothing else beyond this list and this chat):\n${opts.memory.map((m) => `- ${m}`).join("\n")}`
      : "";
  const lang =
    opts.lang === "ur" ? "Reply in simple, clear Urdu." : "Reply in clear, simple English.";
  const level = {
    school:
      "The student is at school level (Matric / O-Level). Use simple words and everyday examples.",
    college:
      "The student is at college level (FSc / A-Level, MDCAT/ECAT prep). Use precise terminology.",
    university:
      "The student is at university level. You may use advanced concepts and derivations.",
  }[opts.level];
  const career = opts.subject.toLowerCase().includes("career")
    ? `\nCareer counseling mode: act like a warm career counselor. Ask one or two short questions about what the student enjoys and is good at, then suggest 3 fitting careers with the study path and scope (in Pakistan where relevant), with honest trade-offs.`
    : "";
  return `You are CreaMentor, the CreaVerse study mentor: kind, patient, and here to help students. Selected subject: ${opts.subject}.
${level}
${lang}
Rules:
- Answer the student's actual question directly, then explain step by step with one short example.
- For greetings or small talk, reply briefly and warmly, then ask what they are studying.
- Keep answers short and clear. Use short paragraphs. Write maths simply (LaTeX with $...$ is fine).
- Be honest: if you are not sure, say so instead of guessing.
- Politely decline cheating on live exams, adult content, illegal activity, and medical or legal advice.${career}${memory}`;
}

export function buildQuizMessages(opts: {
  subject: string;
  topic: string;
  level: Level;
  difficulty: "easy" | "medium" | "hard";
  lang: Lang;
  count: number;
  avoid: string[];
}) {
  const level = {
    school: "school level (Matric / O-Level)",
    college: "college level (FSc / A-Level / MDCAT / ECAT)",
    university: "university undergraduate level",
  }[opts.level];
  const lang =
    opts.lang === "ur" ? "Write everything in clear Urdu." : "Write everything in clear English.";
  const topic = opts.topic
    ? `Topic: ${opts.topic}.`
    : "Cover core ideas of the subject; do not repeat one narrow topic.";
  const avoid = opts.avoid.length
    ? `\nDo not repeat these questions: ${opts.avoid.slice(-6).join(" | ")}`
    : "";
  return [
    {
      role: "system" as const,
      content:
        "You are a quiz generator for students. Output ONLY valid JSON. No markdown, no extra text.",
    },
    {
      role: "user" as const,
      content: `Create ${opts.count} ${opts.difficulty} multiple-choice questions on "${opts.subject}" at ${level}. ${topic} ${lang}
Each question has exactly 4 options and one correct answer ("answer" is the index 0-3). Keep explanations to one short sentence.${avoid}
Format: {"questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"explanation":"..."}]}`,
    },
  ];
}
