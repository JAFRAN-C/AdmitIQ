-- AdmitIQ Plans Seed (Free & Pro)

INSERT INTO public.plans (id, slug, name_bn, name_en, price_bdt, billing_cycle, features_json, is_active) VALUES
(1, 'free', 'ফ্রি প্ল্যান', 'Free Plan', 0, 'lifetime', '[
  "অধ্যায়ভিত্তিক বেসিক ডায়াগনস্টিক পরীক্ষা",
  "নীরব আচরণ বিশ্লেষণ ও স্কোর",
  "প্রাথমিক ভুল ট্র্যাকিং"
]'::jsonb, true),
(2, 'pro', 'প্রো প্রিপারেশন', 'Pro Admission Pass', 499, 'single_admission_cycle', '[
  "সম্পূর্ণ প্যাটার্ন ম্যাপ ও বিশদ রিপোর্ট",
  "৭টি বিশেষ প্যাটার্ন স্টাডি নোট (তুলনামূলক ছক ও ফাঁদ সতর্কবার্তা)",
  "অ্যাডাপটিভ স্মার্ট রিটেক রুম (দ্বিধা দূর না হওয়া পর্যন্ত)",
  "টপিক ভিত্তিক আয়ত্ত রেকর্ড ও টাইট স্পিড ড্রিল",
  "পরীক্ষা পর্যন্ত আনলিমিটেড অ্যাক্সেস"
]'::jsonb, true)
ON CONFLICT (slug) DO NOTHING;
