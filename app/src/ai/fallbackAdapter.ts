import { AiProvider, AiTutorRequest, AiTutorResponse } from "./types";

export class FallbackAdapter implements AiProvider {
  name = "offline_fallback";

  async generateStructuredJson(
    _systemPrompt?: string,
    _userPrompt?: string
  ): Promise<string> {
    throw new Error("AI_KEY_MISSING: এআই নোট তৈরি করতে GROQ_API_KEY প্রয়োজন");
  }

  async generateTutorExplanation(req: AiTutorRequest): Promise<AiTutorResponse> {
    const studentOption = req.options[req.studentChoiceIndex] || "তোমার নির্বাচিত অপশন";
    const correctOption = req.options[req.correctChoiceIndex] || "সঠিক অপশন";

    return {
      whyStudentChoiceWrong: `তুমি বেছে নিয়েছ "${studentOption}"। সাধারণত বিভ্রান্তিকর সাদৃশ্যের কারণে শিক্ষার্থীরা এই অপশনটি দাগায়, কিন্তু এই অধ্যায়ের নির্ধারিত বৈশিষ্ট্য অনুযায়ী এটি প্রযোজ্য নয়।`,
      keyDistinction: `সঠিক উত্তর "${correctOption}"। মূল পার্থক্য হলো: ${req.explanation || "পাঠ্যবইয়ের নির্দিষ্ট সংজ্ঞা ও উদাহরণ স্মরণ রাখতে হবে।"}`,
      examTip: `মেডিকেল ভর্তি পরীক্ষায় নেগেটিভ মার্কিং এড়াতে নিশ্চিত না হলে অনুমানে দ্রুত না দাগিয়ে অপশনগুলোর বৈসাদৃশ্য যাচাই করো।`,
      provider: "offline_fallback",
    };
  }
}
