-- AdmitIQ Official NCTB HSC Biology Syllabus Seed
-- 2 Papers and 24 Full Chapters (12 Botany + 12 Zoology)

INSERT INTO public.papers (id, paper_code, name_bn, name_en) VALUES
(1, '1st_paper', 'উদ্ভিদবিজ্ঞান (১ম পত্র)', 'Botany (1st Paper)'),
(2, '2nd_paper', 'প্রাণিবিজ্ঞান (২য় পত্র)', 'Zoology (2nd Paper)')
ON CONFLICT (paper_code) DO NOTHING;

INSERT INTO public.chapters (id, paper_id, chapter_no, name_bn, name_en, subject, high_yield_weight, min_approved_required) VALUES
(1, 1, 1, 'কোষ ও এর গঠন', 'Cell & Its Structure', 'botany', 1.30, 30),
(2, 1, 2, 'কোষ বিভাজন', 'Cell Division', 'botany', 1.20, 30),
(3, 1, 3, 'কোষ রসায়ন', 'Cell Chemistry', 'botany', 1.10, 30),
(4, 1, 4, 'অণুজীব', 'Microorganisms', 'botany', 1.30, 30),
(5, 1, 5, 'শৈবাল ও ছত্রাক', 'Algae & Fungi', 'botany', 1.00, 30),
(6, 1, 6, 'ব্রায়োফাইটা ও টেরিডোফাইটা', 'Bryophyta & Pteridophyta', 'botany', 1.00, 30),
(7, 1, 7, 'নগ্নবীজী ও আবৃতবীজী উদ্ভিদ', 'Gymnosperms & Angiosperms', 'botany', 1.15, 30),
(8, 1, 8, 'টিস্যু ও টিস্যুতন্ত্র', 'Tissue & Tissue Systems', 'botany', 1.15, 30),
(9, 1, 9, 'উদ্ভিদ শারীরতত্ত্ব', 'Plant Physiology', 'botany', 1.35, 30),
(10, 1, 10, 'উদ্ভিদ প্রজনন', 'Plant Reproduction', 'botany', 1.00, 30),
(11, 1, 11, 'জীবপ্রযুক্তি', 'Biotechnology', 'botany', 1.25, 30),
(12, 1, 12, 'জীবের পরিবেশ, বিস্তার ও সংরক্ষণ', 'Ecosystem & Conservation', 'botany', 1.00, 30),
(13, 2, 1, 'প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস', 'Animal Diversity & Classification', 'zoology', 1.25, 30),
(14, 2, 2, 'প্রাণীর পরিচিতি (হাইড্রা, রুই মাছ, ঘাসফড়িং)', 'Animal Identification', 'zoology', 1.30, 30),
(15, 2, 3, 'মানব শারীরতত্ত্ব: পরিপাক ও শোষণ', 'Digestion & Absorption', 'zoology', 1.35, 30),
(16, 2, 4, 'মানব শারীরতত্ত্ব: রক্ত ও সংবহন', 'Blood & Circulation', 'zoology', 1.35, 30),
(17, 2, 5, 'মানব শারীরতত্ত্ব: শ্বাসক্রিয়া ও শ্বসন', 'Respiration', 'zoology', 1.15, 30),
(18, 2, 6, 'মানব শারীরতত্ত্ব: বর্জ্য ও নিষ্কাশন', 'Excretion', 'zoology', 1.15, 30),
(19, 2, 7, 'মানব শারীরতত্ত্ব: চলন ও অঙ্গচালনা', 'Locomotion & Movement', 'zoology', 1.10, 30),
(20, 2, 8, 'মানব শারীরতত্ত্ব: সমন্বয় ও নিয়ন্ত্রণ', 'Coordination & Control', 'zoology', 1.25, 30),
(21, 2, 9, 'মানব জীবনের ধারাবাহিকতা', 'Human Continuity & Reproduction', 'zoology', 1.20, 30),
(22, 2, 10, 'মানবদেহের প্রতিরক্ষা (রোগ প্রতিরোধ)', 'Human Immunity & Defense', 'zoology', 1.25, 30),
(23, 2, 11, 'জিনতত্ত্ব ও বিবর্তন', 'Genetics & Evolution', 'zoology', 1.35, 30),
(24, 2, 12, 'প্রাণীর আচরণ', 'Animal Behavior', 'zoology', 1.00, 30)
ON CONFLICT (paper_id, chapter_no) DO UPDATE SET
  name_bn = EXCLUDED.name_bn,
  name_en = EXCLUDED.name_en,
  min_approved_required = EXCLUDED.min_approved_required;
