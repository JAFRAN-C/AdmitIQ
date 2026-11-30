-- 18 Chapters Seed
INSERT INTO public.chapters (id, paper, chapter_no, name_bn, name_en, subject, high_yield_weight) VALUES
(1, '1st_paper', 1, 'কোষ ও এর গঠন', 'Cell & Its Structure', 'botany', 1.3),
(2, '1st_paper', 2, 'কোষ বিভাজন', 'Cell Division', 'botany', 1.1),
(3, '1st_paper', 3, 'কোষ রসায়ন', 'Cell Chemistry', 'botany', 1.1),
(4, '1st_paper', 4, 'অণুজীব (ভাইরাস ও ব্যাকটেরিয়া)', 'Microorganisms', 'botany', 1.3),
(5, '1st_paper', 7, 'নগ্নবীজী ও আবৃতবীজী উদ্ভিদ', 'Gymnosperms & Angiosperms', 'botany', 1.1),
(6, '1st_paper', 8, 'টিস্যু ও টিস্যুতন্ত্র', 'Tissue & Tissue Systems', 'botany', 1.1),
(7, '1st_paper', 9, 'উদ্ভিদ শারীরতত্ত্ব', 'Plant Physiology', 'botany', 1.3),
(8, '1st_paper', 10, 'উদ্ভিদ প্রজনন', 'Plant Reproduction', 'botany', 1.1),
(9, '1st_paper', 11, 'জীবপ্রযুক্তি', 'Biotechnology', 'botany', 1.1),
(10, '2nd_paper', 1, 'প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস', 'Animal Diversity & Classification', 'zoology', 1.1),
(11, '2nd_paper', 2, 'প্রাণীর পরিচিতি (হাইড্রা, রুই মাছ, ঘাসফড়িং)', 'Hydra, Rohu & Grasshopper', 'zoology', 1.1),
(12, '2nd_paper', 3, 'মানব শারীরতত্ত্ব: পরিপাক ও শোষণ', 'Digestion & Absorption', 'zoology', 1.3),
(13, '2nd_paper', 4, 'মানব শারীরতত্ত্ব: রক্ত ও সংবহন', 'Blood & Circulation', 'zoology', 1.3),
(14, '2nd_paper', 5, 'মানব শারীরতত্ত্ব: শ্বাসক্রিয়া ও শ্বসন', 'Respiration', 'zoology', 1.1),
(15, '2nd_paper', 6, 'মানব শারীরতত্ত্ব: বর্জ্য ও নিষ্কাশন', 'Excretion', 'zoology', 1.1),
(16, '2nd_paper', 7, 'মানব শারীরতত্ত্ব: চলন ও অঙ্গচালনা', 'Locomotion & Bone Structure', 'zoology', 1.1),
(17, '2nd_paper', 8, 'মানব শারীরতত্ত্ব: সমন্বয় ও নিয়ন্ত্রণ', 'Coordination & Control', 'zoology', 1.1),
(18, '2nd_paper', 11, 'জিনতত্ত্ব ও বিবর্তন', 'Genetics & Evolution', 'zoology', 1.3)
ON CONFLICT (paper, chapter_no) DO NOTHING;
