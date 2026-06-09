export const ownItContexts = ["meeting", "camera", "email", "report", "qa"] as const;

export type OwnItContext = (typeof ownItContexts)[number];

const contextLabels: Record<OwnItContext, string> = {
  meeting: "meeting with a boss, partner, client, professor, or colleague",
  camera: "camera-facing explanation for a video or recorded talk",
  email: "email or written response that may be questioned later",
  report: "report, memo, or document that may carry the user's name",
  qa: "question-and-answer session where the user must explain the material",
};

export function parseOwnItContext(value: string | undefined): OwnItContext {
  if (!value || !ownItContexts.includes(value as OwnItContext)) {
    throw new Error(`Invalid context: ${value ?? "(missing)"}`);
  }

  return value as OwnItContext;
}

export function isOwnItContext(value: string | undefined): value is OwnItContext {
  return Boolean(value && ownItContexts.includes(value as OwnItContext));
}

export function describeContext(context: OwnItContext): string {
  return contextLabels[context];
}

export function allowedContextsText(): string {
  return ownItContexts.join(", ");
}
