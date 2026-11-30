export interface AiTutorRequest {
  questionText: string;
  options: string[];
  studentChoiceIndex: number;
  correctChoiceIndex: number;
  topic: string;
  explanation: string;
}

export interface AiTutorResponse {
  whyStudentChoiceWrong: string;
  keyDistinction: string;
  examTip: string;
  provider: "groq" | "offline_fallback";
}

export interface AiProvider {
  name: string;
  generateTutorExplanation(req: AiTutorRequest): Promise<AiTutorResponse>;
  generateStructuredJson(systemPrompt: string, userPrompt: string): Promise<string>;
}
