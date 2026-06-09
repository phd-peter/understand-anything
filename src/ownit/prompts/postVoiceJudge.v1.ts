import { describeContext, type OwnItContext } from "../context";
import type { SourceModel } from "../schema/voicePacket.v1";

export function buildPostVoiceJudgePrompt(sourceModel: SourceModel, context: OwnItContext): string {
  return [
    "이제 방금 Voice Mode에서 나눈 대화 transcript를 기준으로 사용자의 이해도를 판정해주세요.",
    "",
    `상황: ${describeContext(context)}`,
    "판정 기준은 친절한 격려가 아니라 책임 가능한 이해입니다.",
    "",
    "반드시 확인할 것:",
    "- 사용자가 핵심 주장을 자기 말로 설명했는가",
    "- 왜 그런 판단을 하는지 인과와 근거를 말했는가",
    "- AI가 만든 표현을 그대로 반복하지 않았는가",
    "- 모르는 부분을 모른다고 표시했는가",
    "- 후속 질문에 방어 가능한 답을 했는가",
    "",
    "기준 source model:",
    `요약: ${sourceModel.summary}`,
    `핵심 주장: ${sourceModel.core_claims.join(" / ")}`,
    `취약 지점: ${sourceModel.weak_spots.join(" / ")}`,
    "",
    "출력 형식:",
    "1. Verdict: Ready to say it / Almost ready / Do not put your name on this yet",
    "2. 사용자가 실제로 이해한 것",
    "3. 아직 hand-wave한 것",
    "4. AI 문장처럼 들린 것",
    "5. 답하지 못한 why 질문",
    "6. 다음 리허설에서 다시 말해야 할 3문장",
  ].join("\n");
}
