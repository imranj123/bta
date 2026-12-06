// Morning & Evening Adhkar — from "A Summary of the Authentic Morning & Evening Adhkar"
// by Shaykh Abdul Aziz At-Tarefe (compiled by Yasser Peerun).
// count: how many times to recite in one session.

const sayyidulIstighfar = {
  id: 'istighfar',
  title: 'Sayyidul Istighfaar',
  arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
  translit: "Allaahuma anta rabbee laa ilaaha illa ant, khalaqtanee wa ana 'abduk, wa ana 'ala 'ahdika wa w'adika masta-ta'tu, a'uthubika min sharri ma sana'tu, abu-u laka bi ni'matika 'alayya, wa abu-u bi-dhambi, faghfirlee finnahu laa yaghfiru-dhunooba illa ant",
  translation: 'O Allah! You are my Lord; none has the right to be worshipped but You. You created me and I am Your slave and I am faithful to my covenant, and my commitment to You as far as I am able. I seek Your refuge from the evil of what I have done. I acknowledge before You all of the favours that You have bestowed upon me and I confess to you all my sins. Forgive me, for there is none who can forgive sins except You.',
  count: 1,
  ref: 'Sahih al-Bukhari 6306',
  why: "This Du'a is known as 'Sayyidul Istighfaar' (the Master Du'a of seeking forgiveness). The Prophet ﷺ said: \"Whoever recites it during the day with firm conviction in it, and dies on the same day before the evening, he will be from the people of Paradise; and whoever recites it at night with firm conviction in it, and dies before the morning, he will be from the people of Paradise.\"",
};

const tahlil = {
  id: 'tahlil',
  arabic: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
  translit: "Laa ilaaha illal-laahu wahdahu laa shareeka lahu, lahul mulku wa-lahul hamdu wa-huwa 'ala kulli shayin qadeer",
  translation: 'None has the right to be worshipped but Allah alone Who has no partner. Sovereignty is His and all praise is for Him, and He has full power over all things.',
  count: 10,
  ref: 'Sahih al-Bukhari 3293 · Sahih Muslim 2691 · Musnad Ahmad 8719',
  why: "Recited 10 times in the morning and 10 in the evening, and 100 times anytime through the day. The Prophet ﷺ said that whoever says it one hundred times in a day \"will receive the reward of freeing ten slaves, one hundred good deeds will be written for him, one hundred bad deeds will be erased, and he will be protected from the Shaytan from morning till evening.\" A similar reward is reported for saying it ten times in the morning and ten in the evening (Musnad Ahmad 8719).",
};

const tasbih = {
  id: 'tasbih',
  arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ',
  translit: 'Subhaanallaahi wa bi hamdihi',
  translation: 'Glory is to Allah and Praise is to Him',
  count: 100,
  ref: 'Sahih al-Bukhari 6405 · Sahih Muslim 2691',
  why: 'The Prophet ﷺ said that whoever says this one hundred times a day, "all of his sins will be forgiven even if they were as much as the foam of the sea."',
};

const bismillahProtection = {
  id: 'bismillah',
  arabic: 'بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
  translit: "Bismillaahil-ladhi laa yadduru ma'a ismihi shayun fil-ardi walaa fis-samaai wa-huwas samee'ul 'aleem",
  translation: 'In the Name of Allah, Who with His Name nothing can cause harm in the Earth nor in the Heavens, and He is the All-Hearing, the All-Knowing.',
  count: 1,
  ref: 'Musnad Ahmad 446 · Sunan at-Tirmidhi 3388',
  why: 'The Prophet ﷺ said that whoever says this every morning and evening, nothing shall harm him on that day and evening (except what Allah has decreed).',
};

const afiyah = {
  id: 'afiyah',
  arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ، وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَتِي، وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي',
  translit: "Allaahuma inni asalukal 'aafiyata fid-dunya wal aakhirah, Allaahuma inni asalukal 'afwa wal 'aafiyata fee deenee wa dunyaay, wa ahlee wa maalee, Allahumas tur 'awratee, wa-aamin raw'aatee, Allahumahfathnee min bayni yaday, wa-min khalfee, wa-'an yameenee, wa-'an shimaalee, wa-min fawqee, wa a'udhu bi-'adhamatika an ughtaala min tahtee",
  translation: 'O Allah, I seek Your protection in this world and the next. O Allah, I seek Your forgiveness and Your protection in my religion, in my worldly affairs, in my family and in my wealth. O Allah, conceal my faults and safeguard me from the things which I fear. O Allah, guard me from what is in front of me and behind me, and from my right, and from my left, and from above me, and I seek refuge in Your Greatness from being struck down from beneath me.',
  count: 1,
  ref: 'Sunan Abu Dawud 5074',
  why: "'Abdullah ibn 'Umar narrated that the Prophet ﷺ would always recite this Du'a whenever he entered upon the morning and evening.",
};

const quls = 'The Prophet ﷺ said that whoever recites Surahs Al-Ikhlas, Al-Falaq and An-Naas three times in the morning and evening, this will suffice him (as a protection) against everything.';
const ikhlas = {
  id: 'ikhlas', title: 'Surah Al-Ikhlas',
  arabic: 'بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ ۝ قُلْ هُوَ اللهُ أَحَدٌ ۝ اللهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
  translit: 'Bismillaah-hirahmaan-nirraheem. Qul huwal-laahu Ahad. Allaahus samad. Lam yalid wa lam yuwlad. Wa lam yakul-lahu kuf-fuw-wan Ahad',
  translation: 'In the name of Allah, the Most Compassionate, Most Merciful. Say, He is Allah, One and Indivisible. Allah, the Sustainer needed by all. He has never had offspring, nor was He born. And there is none comparable to Him.',
  count: 3, ref: 'Surah Al-Ikhlas (112)', why: quls,
};
const falaq = {
  id: 'falaq', title: 'Surah Al-Falaq',
  arabic: 'بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
  translit: "Bismillaah-hirahmaan-nirraheem. Qul 'audhu birabbil falaq. Min sharri maa khalaq. Wa min sharri ghaasiqin idha waqab. Wa min sharrin naffa-thaati fil 'uqad. Wa min sharri haasidin idha hasad",
  translation: 'In the name of Allah, the Most Compassionate, Most Merciful. Say, I seek refuge in the Lord of the daybreak. From the evil of whatever He has created. And from the evil of the night when it grows dark. And from the evil of those witches casting spells by blowing onto knots. And from the evil of an envier when they envy.',
  count: 3, ref: 'Surah Al-Falaq (113)', why: quls,
};
const nas = {
  id: 'nas', title: 'Surah An-Naas',
  arabic: 'بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
  translit: "Bismillaah-hirahmaan-nirraheem. Qul 'audhu birabbin naas. Malikin-naas. Ilaahin-naas. Min sharril waswaasil khannaas. El-ledhi yuwas-wisu fee sudoorin-naas. Minal jin-nati wan-naas",
  translation: 'In the name of Allah, the Most Compassionate, Most Merciful. Say, I seek refuge in the Lord of humankind. The Master of humankind. The God of humankind. From the evil of the lurking whisper. Who whispers into the hearts of humankind. From among jinn and humankind.',
  count: 3, ref: 'Surah An-Naas (114)', why: quls,
};

const raditu = {
  id: 'raditu',
  arabic: 'رَضِيتُ بِاللهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
  translit: "Radeetu billaahi rabban, wa-bil islaami deenan, wa-bi muhammadin sallal-laahu 'alayhi wa sallama nabeeyyan",
  translation: 'I am pleased with Allah as my Lord, and with Islam as my Religion, and with Muhammad (peace and blessings of Allah be upon him) as my Prophet.',
  count: 3,
  ref: 'Musnad Ahmad 18968',
  why: 'The Prophet ﷺ said that whoever says this three times upon entering the morning and evening, Allah has made it binding upon Himself to please him on the Day of Resurrection.',
};

const fatiras = {
  id: 'fatiras',
  arabic: 'اللَّهُمَّ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَشَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا، أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ',
  translit: "Allaahuma faatiras samaa-waati wal ard, 'aalimal ghaybi washa-haadah, rabba kulli shayin wa maleekah, ash-hadu allaa-ilaaha illa ant, a'udhu bika min sharri nafsee, wa sharrish shaytaani wa shirkih, wa-an aktarifa 'alaa nafsee sooan, aw ajjuruhu ila muslim",
  translation: 'O Allah, Creator of the Heavens and the Earth, Knower of the unseen and evident. Lord of all things and its Possessor. I testify that there is no God worthy of worship except You. I seek refuge in You from the evil of my soul and from the evil of Satan and his helpers, and from bringing evil (sins) upon my soul and from harming any Muslim.',
  count: 1,
  ref: 'Sunan Abu Dawud 5067 · addition in Sunan at-Tirmidhi 3529',
  why: "The Prophet ﷺ taught this Du'a to his close companion Abu Bakr As-Siddeeq to say every morning and evening.",
};

const hayyu = {
  id: 'hayyu',
  arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
  translit: "Yaa hayyu yaa qayyoom, bi-rahmatika astagheeth, uslih-lee sha-nee kullahu wa-laa takil-nee ila nafsee tarfata 'ayn",
  translation: 'O Ever Living One, O All-Sustaining One, by Your mercy I call on You to set right all of my affairs. Do not place me in charge of my soul even for the blinking of an eye (i.e. a moment).',
  count: 1,
  ref: "Sunan an-Nasa'i (Al-Kubra) 10405",
  why: "The Prophet ﷺ taught this Du'a to his daughter Fatima to say every morning and evening.",
};

const hasbiyallah = {
  id: 'hasbiyallah',
  arabic: 'حَسْبِيَ اللهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
  translit: "Hasbeeyal-laahu laa ilaaha illa huwa 'alayhi tawakaltu wa-huwa rabbul 'arshil 'adheem",
  translation: 'Sufficient for me is Allah; there is no deity except Him. Upon Him I have relied, and He is the Lord of the Great Throne.',
  count: 7,
  ref: 'Sunan Abu Dawud 5081 — Mawqoof from Abu Darda',
  why: 'Allah will take care of all of the concerns and worries of the one who recites this seven times every morning and evening.',
};


const ayatulKursi = {
  id: 'kursi', title: 'Ayat al-Kursi (2:255)',
  arabic: 'اللهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
  translit: "Allahu laa ilaaha illaa huwal-hayyul-qayyoom, laa ta'khudhuhu sinatun wa laa nawm, lahu maa fis-samaawaati wa maa fil-ard, man dhal-ladhee yashfa'u 'indahu illaa bi-idhnih, ya'lamu maa bayna aydeehim wa maa khalfahum, wa laa yuheetoona bi shay'im-min 'ilmihi illaa bimaa shaa', wasi'a kursiyyuhus-samaawaati wal-ard, wa laa ya'ooduhu hifdhuhumaa, wa huwal-'aliyyul-'adheem",
  translation: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.',
  count: 1,
  ref: "Sunan an-Nasa'i al-Kubra 9848 · graded sahih (Ibn Hibban, al-Albani)",
  why: 'Whoever recites Ayat al-Kursi at the end of every obligatory prayer, nothing prevents him from entering Paradise except death.',
};

const afterSalah = {
  key: 'salah',
  title: 'After Salah',
  when: 'After each of the five daily prayers',
  items: [
    {
      id: 's-istighfar', title: 'Seeking forgiveness',
      arabic: 'أَسْتَغْفِرُ اللهَ',
      translit: 'Astaghfirullaah',
      translation: 'I seek the forgiveness of Allah.',
      count: 3, ref: 'Sahih Muslim 591',
      why: 'When the Prophet ﷺ finished his prayer, he would seek forgiveness three times, then say "Allahumma antas-salaam…".',
    },
    {
      id: 's-salam',
      arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
      translit: "Allaahumma antas-salaam, wa minkas-salaam, tabaarakta yaa dhal-jalaali wal-ikraam",
      translation: 'O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of majesty and honour.',
      count: 1, ref: 'Sahih Muslim 591',
    },
    {
      id: 's-mania',
      arabic: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ',
      translit: "Laa ilaaha illallaahu wahdahu laa shareeka lah, lahul-mulku wa lahul-hamdu wa huwa 'alaa kulli shay'in qadeer. Allaahumma laa maani'a limaa a'tayt, wa laa mu'tiya limaa mana't, wa laa yanfa'u dhal-jaddi minkal-jadd",
      translation: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and His is the praise, and He is able to do all things. O Allah, none can withhold what You give, and none can give what You withhold, and the wealth of the wealthy cannot benefit him against You.',
      count: 1, ref: 'Sahih al-Bukhari 844 · Sahih Muslim 593',
      why: 'The Prophet ﷺ used to say this after every obligatory prayer.',
    },
    {
      id: 's-zubayr',
      arabic: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ، لَا إِلَهَ إِلَّا اللهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَهَ إِلَّا اللهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ',
      translit: "Laa ilaaha illallaahu wahdahu laa shareeka lah, lahul-mulku wa lahul-hamdu wa huwa 'alaa kulli shay'in qadeer. Laa hawla wa laa quwwata illaa billaah. Laa ilaaha illallaah, wa laa na'budu illaa iyyaah, lahun-ni'matu wa lahul-fadlu wa lahuth-thanaa'ul-hasan. Laa ilaaha illallaahu mukhliseena lahud-deena wa law karihal-kaafiroon",
      translation: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and His is the praise, and He is able to do all things. There is no power and no might except by Allah. None has the right to be worshipped but Allah, and we worship none but Him. His is the blessing, His is the bounty and His is the beautiful praise. None has the right to be worshipped but Allah; we are sincere in our devotion to Him, even though the disbelievers dislike it.',
      count: 1, ref: 'Sahih Muslim 594',
      why: 'Abdullah ibn az-Zubayr reported that the Prophet ﷺ would say this at the end of every obligatory prayer.',
    },
    {
      id: 's-subhanallah', title: 'Tasbih · 1 of 4',
      arabic: 'سُبْحَانَ اللهِ', translit: 'SubhaanAllaah', translation: 'Glory be to Allah.',
      count: 33, ref: 'Sahih Muslim 597',
      why: 'Whoever glorifies Allah 33 times, praises Him 33 times and declares His greatness 33 times after every prayer — 99 in all — and completes the hundred with "Laa ilaaha illallaahu wahdahu…", his sins are forgiven even if they are like the foam of the sea. (Another narration, Sahih Muslim 596, says Allahu Akbar 34 times instead of the closing tahlil.)',
    },
    { id: 's-alhamdulillah', title: 'Tasbih · 2 of 4', arabic: 'الْحَمْدُ لِلَّهِ', translit: 'Alhamdulillaah', translation: 'All praise is for Allah.', count: 33, ref: 'Sahih Muslim 597' },
    { id: 's-allahuakbar', title: 'Tasbih · 3 of 4', arabic: 'اللهُ أَكْبَرُ', translit: 'Allaahu Akbar', translation: 'Allah is the Greatest.', count: 33, ref: 'Sahih Muslim 597' },
    {
      id: 's-tamam', title: 'Tasbih · 4 of 4 (completing the hundred)',
      arabic: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      translit: "Laa ilaaha illallaahu wahdahu laa shareeka lah, lahul-mulku wa lahul-hamdu wa huwa 'alaa kulli shay'in qadeer",
      translation: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and His is the praise, and He is able to do all things.',
      count: 1, ref: 'Sahih Muslim 597',
    },
    ayatulKursi,
    { ...ikhlas, id: 's-ikhlas', count: 1, ref: 'Sunan Abi Dawud 1523 · sahih (al-Albani)', why: 'Uqbah ibn Amir said: the Messenger of Allah ﷺ commanded me to recite the Mu‘awwidhat (Al-Ikhlas, Al-Falaq, An-Naas) after every prayer.' },
    { ...falaq, id: 's-falaq', count: 1, ref: 'Sunan Abi Dawud 1523 · sahih (al-Albani)', why: undefined },
    { ...nas, id: 's-nas', count: 1, ref: 'Sunan Abi Dawud 1523 · sahih (al-Albani)', why: undefined },
    {
      id: 's-muadh',
      arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
      translit: "Allaahumma a'innee 'alaa dhikrika, wa shukrika, wa husni 'ibaadatik",
      translation: 'O Allah, help me to remember You, to thank You, and to worship You in the best manner.',
      count: 1, ref: 'Sunan Abi Dawud 1522 · sahih (al-Albani)',
      why: 'The Prophet ﷺ took Mu‘adh by the hand and said: "O Mu‘adh, I love you. Do not leave saying this at the end of every prayer."',
    },
    {
      id: 's-fajr10', title: 'After Fajr only', fajrOnly: true,
      arabic: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      translit: "Laa ilaaha illallaahu wahdahu laa shareeka lah, lahul-mulku wa lahul-hamd, yuhyee wa yumeet, wa huwa 'alaa kulli shay'in qadeer",
      translation: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and His is the praise. He gives life and causes death, and He is able to do all things.',
      count: 10, ref: "Jami' at-Tirmidhi 3474 · hasan",
      why: 'Said at the end of Fajr, while still sitting as in prayer and before speaking. Ten good deeds are written for him, ten sins erased, he is raised ten degrees, and he is protected that day from every disliked thing and from the Shaytan. Skip this one after the other prayers.',
    },
  ],
};

export const sessions = {
  salah: afterSalah,
  morning: {
    key: 'morning',
    title: 'Morning Adhkar',
    when: 'Between Fajr and sunrise',
    items: [
      sayyidulIstighfar, tahlil, tasbih, bismillahProtection, afiyah, ikhlas, falaq, nas, raditu, fatiras, hayyu,
      {
        id: 'asbahna',
        arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ، وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ، وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ، وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
        translit: "Asbahnaa wa-asbahal mulku lillah, wal hamdu lillah, laa ilaaha ilal-laahu wahdahoo laa shareeka lah, lahul mulku, wa-lahul hamdu wa-huwa 'ala kulli shayin qadeer, rabbi as-aluka khayra maa fee hadhal yawm, wa khayra ma b'adah, wa 'audhu bika min sharri maa fee hadhal yawm, wa sharri maa b'adah, rabbi 'audhu bika minal kasal, wa-sooil kibar, rabbi 'audu bika min 'adhaabin fin-naari wa 'adhaabin fil qabr",
        translation: 'We have entered a new day and the dominion belongs to Allah; praise be to Allah; none has the right to be worshipped but Allah alone, Who has no partner. To Allah belongs the dominion, and to Him belongs all praise, and He is able to do all things. My Lord, I ask You for the goodness of this day and what comes after it, and I seek refuge in You from the evil of this day and what comes after it. My Lord, I seek refuge in You from laziness and from the feebleness of old age. My Lord, I seek refuge in You from the punishment of the Hellfire, and from the punishment of the grave.',
        count: 1, ref: 'Sahih Muslim 2723',
      },
      {
        id: 'bika-asbahna',
        arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
        translit: 'Allahumma bika asbahnaa, wa-bika amsaynaa, wa-bika nahyaa, wa-bika namootu, wa-ilaykan-nushoor',
        translation: 'O Allah, by You we enter the morning and by You we enter the evening, and by You we live and by You we die and unto You is our final return.',
        count: 1, ref: 'Sunan Abu Dawud 5068',
      },
      {
        id: 'adada-khalqihi',
        arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ',
        translit: "Subhaanallaahi wa-bihamdihi, 'adada khalqihi, wa ridaa nafsihi, wa zinata 'arshihi, wa midaada kalimaatih",
        translation: 'Glory is to Allah and Praise is to Him, by the multitude of His creation, by His Pleasure, by the weight of His Throne, and by the extent of His Words.',
        count: 3, ref: 'Sahih Muslim 2726',
      },
      {
        id: 'fitrah',
        arabic: 'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ وَعَلَى كَلِمَةِ الْإِخْلَاصِ وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
        translit: "Asbahnaa 'ala fitratil islami wa-'ala kalimatil ikhlaas, wa-'ala deeni nabeeyyinaa Muhammadin sallal-laahu 'alayhi wa sallam, wa-'ala millati abeenaa ibraaheema haneefan musliman wa-maa kaana minal mushrikeen",
        translation: 'We have entered a new day upon the natural religion of Islam, the word of sincere devotion, the religion of our Prophet Muhammad (peace and blessings of Allah be upon him) and the faith of our father Ibrahim. He was an upright Muslim and he was not of those who worship others besides Allah.',
        count: 1, ref: 'Musnad Ahmad 15360',
      },
      hasbiyallah,
    ],
  },
  evening: {
    key: 'evening',
    title: 'Evening Adhkar',
    when: "Between 'Asr and Maghrib",
    items: [
      sayyidulIstighfar, tahlil, tasbih, bismillahProtection, afiyah, ikhlas, falaq, nas, raditu, fatiras, hayyu,
      {
        id: 'amsayna',
        arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ، وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ، وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ، وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
        translit: "Amsaynaa wa-amsal mulku lillah, wal hamdu lillah, laa ilaaha ilal-laahu wahdahoo laa shareeka lah, lahul mulku, wa-lahul hamdu wa-huwa 'ala kulli shayin qadeer, rabbi as-aluka khayra maa fee hadhi-hil laylah, wa khayra ma b'adahaa, wa 'audhu bika min sharri maa fee hadhi-hil laylah, wa sharri maa b'adahaa, rabbi 'audhu bika minal kasal, wa-sooil kibar, rabbi 'audu bika min 'adhaabin fin-naari wa 'adhaabin fil qabr",
        translation: 'We have entered the evening and all sovereignty belongs to Allah; praise be to Allah; none has the right to be worshipped but Allah alone, Who has no partner. To Allah belongs the dominion, and to Him belongs all praise, and He is able to do all things. My Lord, I ask You for the goodness of this night and what comes after it, and I seek refuge in You from the evil of this night and what comes after it. My Lord, I seek refuge in You from laziness and from the feebleness of old age. My Lord, I seek refuge in You from the punishment of the Hellfire, and from the punishment of the grave.',
        count: 1, ref: 'Sahih Muslim 2723',
      },
      {
        id: 'bika-amsayna',
        arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
        translit: 'Allahumma bika amsaynaa, wa-bika asbahnaa, wa-bika nahyaa, wa-bika namootu, wa-ilaykal maseer',
        translation: 'O Allah, by You we enter the evening and by You we enter the morning, and by You we live and by You we die and unto You is our final return.',
        count: 1, ref: 'Sunan Ibn Maajah 3868',
      },
      hasbiyallah,
      {
        id: 'kalimat',
        arabic: 'أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
        translit: "A'udhu bikalimaatil-laahit taam-maati min sharri maa khalaq",
        translation: 'I seek refuge in the Perfect Words of Allah from the evil of what He has created.',
        count: 1, ref: 'Sahih Muslim 2708, 2709',
        why: "Recited in the evening only. The Prophet ﷺ advised reciting this Du'a when staying in a place during the evening or night: nothing shall harm him until he moves from that place. Abu Hurairah mentioned that a man complained to the Prophet ﷺ of being stung by a scorpion during the night, and the Prophet ﷺ said that had he recited this, it would not have harmed him.",
      },
    ],
  },
  night: {
    key: 'night',
    title: 'Last two verses of Al-Baqarah',
    when: 'After sunset, not before',
    items: [
      {
        id: 'baqarah-285-286',
        title: 'Al-Baqarah 2:285–286',
        arabic: 'آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِنْ رُسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِنْ قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنْتَ مَوْلَانَا فَانْصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
        translit: "Aamanar rasoolu bimaa oonzila ilayhi mir-rabbihi wal mu'minoon, kulun aamana billaahi wa malaaikatihi wa kutubihi wa rousulih, laa noufarriqu bayna ahadim mir-rousulih, wa qaalou sam'inaa wa-ata'naa ghufraanaka rabbanaa wa ilaykal maseer. Laa yukalliful-laahu nafsan illaa wus'aha, lahaa ma kasabat wa'alayhaa mak tasabat, rabbanaa laa tu-aa-khidhnaa inn naseenaa aw akhta'naa, rabbanaa wa-laa tahmil 'alaynaa isran kaa hamaltahu 'alal ladheena min qablinaa, rabbanaa wa-laa tuham-milnaa maa laa taaqata lana bih, wa'fu 'annaa, waghfir lanaa, war-hamnaa, anta mawlaanaa fansurnaa 'alal qawmil kaafireen",
        translation: '285. The Messenger has believed in what was revealed to him from his Lord, and [so have] the believers. All of them have believed in Allah and His angels and His books and His messengers, [saying], "We make no distinction between any of His messengers." And they say, "We hear and we obey. [We seek] Your forgiveness, our Lord, and to You is the [final] destination."\n\n286. Allah does not burden a soul except [with that within] its capacity. It will have [the consequence of] what [good] it has gained, and it will bear [the consequence of] what [evil] it has earned. "Our Lord, do not impose blame upon us if we have forgotten or erred. Our Lord, and lay not upon us a burden like that which You laid upon those before us. Our Lord, and burden us not with that which we have no ability to bear. And pardon us; and forgive us; and have mercy upon us. You are our Protector, so give us victory over the disbelieving people."',
        count: 1,
        ref: 'Sahih al-Bukhari 4008 · Sahih Muslim 807',
        why: "Although part of the evening adhkar, these two verses are recited after the sun has set. The Prophet ﷺ said that whoever recites the last two verses of Surah Al-Baqarah at night, they will suffice him — understood by the scholars as protection from all types of evil and harm, including the Shaytan.",
      },
    ],
  },
};

export const salahSource = 'After Salah adhkar compiled from imanatlas.com/dua/after-salah (references to Sahih Muslim, al-Bukhari, Abu Dawud, an-Nasa\'i, at-Tirmidhi).';
export const source = 'A Summary of the Authentic Morning & Evening Adhkar · Shaykh Abdul Aziz At-Tarefe · compiled by Yasser Peerun';
