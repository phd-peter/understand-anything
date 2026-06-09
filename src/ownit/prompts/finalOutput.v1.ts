import { describeContext, type OwnItContext } from "../context";

export function buildFinalOutputPrompt(context: OwnItContext): string {
  return [
    "이제 사용자가 Voice Mode 검증을 통과했거나 약점을 수정했습니다.",
    "",
    `최종 산출물 상황: ${describeContext(context)}`,
    "방금 확인된 이해를 바탕으로 최종 결과물을 작성해주세요.",
    "",
    "작성 원칙:",
    "- 사용자가 실제로 설명할 수 있는 내용만 사용하세요.",
    "- 불확실한 부분은 확정적인 문장으로 포장하지 마세요.",
    "- 필요한 경우 '확인 필요'를 명시하세요.",
    "- 문장은 매끈하게 만들되, 사용자가 방금 말한 자기 언어를 보존하세요.",
    "",
    "출력 전 마지막으로 스스로 확인하세요:",
    "이 결과물에 사용자의 이름이나 목소리를 붙여도 되는가?",
  ].join("\n");
}
