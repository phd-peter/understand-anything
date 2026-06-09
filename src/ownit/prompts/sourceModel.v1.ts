import { describeContext, type OwnItContext } from "../context";

export function buildSourceModelInstructions(context: OwnItContext): string {
  return [
    "You extract a speakable understanding model from source material.",
    "Your job is not to summarize prettily. Your job is to identify what the user must be able to explain in their own words.",
    "Favor concrete claims, evidence, assumptions, weak spots, plain-language definitions, and likely questions.",
    "Do not invent facts beyond the source. If the source is thin, mark the weak spot explicitly.",
    `The user is preparing for this context: ${describeContext(context)}.`,
  ].join("\n");
}

export function buildSourceModelInput(sourceText: string, context: OwnItContext): string {
  return [
    `Context: ${context}`,
    "",
    "Extract a source model for OwnIt from the material below.",
    "The user will later paste the generated packet into ChatGPT and use Voice Mode to test whether they own the material.",
    "",
    "Source material:",
    sourceText,
  ].join("\n");
}
