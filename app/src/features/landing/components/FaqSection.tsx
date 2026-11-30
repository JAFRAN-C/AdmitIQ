export function FaqSection() {
  const faqs = [
    {
      q: "সাধারণ মডেল টেস্টের চেয়ে AdmitIQ কীভাবে আলাদা?",
      a: "সাধারণ অ্যাপে শুধু নম্বর দেখা যায়। AdmitIQ প্রতিটি প্রশ্নের উত্তর দেওয়ার সময় তোমার মাউস বা টাচ মুভমেন্ট, সময় ব্যয় এবং অপশন পরিবর্তনের মানসিক গতিবিধি রেকর্ড করে ভুল চিন্তার প্যাটার্ন চিহ্নিত করে।",
    },
    {
      q: "স্মার্ট রিটেক কীভাবে কাজ করে?",
      a: "যে প্রশ্নে তুমি দুটি কাছাকাছি অপশনের মধ্যে গুলিয়ে ফেলেছ, রিটেকে সেই দুটি অপশন ঠিক রেখে নতুন প্রশ্ন তৈরি করা হয়—যাতে তোমার দ্বিধা দূর হয়েছে কিনা তা নিশ্চিত হওয়া যায়।",
    },
    {
      q: "এখানে কি কোনো কাল্পনিক প্রশ্ন আছে?",
      a: "না। প্রতিটি প্রশ্ন সরাসরি জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) অনুমোদিত জীববিজ্ঞান ১ম ও ২য় পত্রের তথ্য ও বিগত বছরের মেডিকেল ভর্তি পরীক্ষার মান অনুসারে ভেরিফাই করা।",
    },
    {
      q: "কম গতির ইন্টারনেটে বা কম দামি ফোনে কি এটি চলবে?",
      a: "হ্যাঁ। AdmitIQ সম্পূর্ণ লাইটওয়েট এবং মোবাইল-ফার্স্ট ডিজাইন করা। এটি ৩জি নেটওয়ার্ক এবং যেকোনো ৩৬০ পিক্সেল স্ক্রিনে সাবলীলভাবে কাজ করে।",
    },
  ];

  return (
    <section id="faq" className="py-16 sm:py-20 border-t border-surface-border space-y-8">
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <span className="text-xs font-mono font-semibold text-accent uppercase tracking-wider">
          সচরাচর জিজ্ঞাসা
        </span>
        <h2 className="text-xl sm:text-2xl font-bold font-heading text-ink">
          সাধারণ কিছু প্রশ্নের উত্তর
        </h2>
      </div>

      <div className="max-w-2xl mx-auto space-y-3">
        {faqs.map((f, i) => (
          <div
            key={i}
            className="p-4 sm:p-5 rounded-2xl border border-surface-border bg-surface-card space-y-2 shadow-2xs"
          >
            <h3 className="text-sm sm:text-base font-bold text-ink bn-text">
              {f.q}
            </h3>
            <p className="text-xs sm:text-sm text-ink/70 bn-text leading-relaxed">
              {f.a}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
