/* Review draft generator — multi-business, multi-language.
   Languages: en (English), hi (हिन्दी), gu (ગુજરાતી), hn (Hinglish), gl (Gujlish)
   Draft is built ONLY from what the customer selects (rating, service, aspects, staff),
   so every review reflects their real visit. */
(function () {
  const LANGS = [
    { id: 'en', label: 'English' },
    { id: 'hi', label: 'हिन्दी' },
    { id: 'gu', label: 'ગુજરાતી' },
    { id: 'hn', label: 'Hinglish' },
    { id: 'gl', label: 'Gujlish' }
  ];
  const LI = { en: 0, hi: 1, gu: 2, hn: 3, gl: 4 };

  // Aspect phrases: [en, hi(oblique), gu, hinglish, gujlish]
  const A = {
    staff:     { label: 'Staff behaviour',   t: ["the staff's behaviour", 'स्टाफ के व्यवहार', 'સ્ટાફના વર્તન', 'staff ke behaviour', 'staff na behaviour'] },
    hygiene:   { label: 'Cleanliness',       t: ['the cleanliness and hygiene', 'साफ़-सफ़ाई', 'સ્વચ્છતા', 'saaf-safai', 'swachhta'] },
    ambience:  { label: 'Ambience',          t: ['the ambience', 'माहौल', 'વાતાવરણ', 'mahaul', 'vatavaran'] },
    value:     { label: 'Value for money',   t: ['the value for money', 'कीमत के हिसाब से क्वालिटी', 'કિંમતના હિસાબે ક્વોલિટી', 'price ke hisaab se quality', 'price na hisabe quality'] },
    time:      { label: 'On time',           t: ['being on time', 'समय की पाबंदी', 'સમયની પાબંદી', 'time ki paabandi', 'samay ni paabandi'] },
    result:    { label: 'Final result',      t: ['the final hair result', 'बालों के फ़ाइनल रिज़ल्ट', 'વાળના ફાઇનલ રિઝલ્ટ', 'baalon ke final result', 'vaal na final result'] },
    consult:   { label: 'Consultation',      t: ['the consultation before the service', 'सर्विस से पहले की सलाह', 'સર્વિસ પહેલાંની સલાહ', 'service se pehle ki salaah', 'service pehla ni salah'] },
    trainers:  { label: 'Trainer guidance',  t: ["the trainers' guidance", 'ट्रेनर्स के मार्गदर्शन', 'ટ્રેનર્સના માર્ગદર્શન', 'trainers ke guidance', 'trainers na guidance'] },
    equipment: { label: 'Equipment',         t: ['the quality of equipment', 'इक्विपमेंट की क्वालिटी', 'ઇક્વિપમેન્ટની ક્વોલિટી', 'equipment ki quality', 'equipment ni quality'] },
    plan:      { label: 'Workout plan',      t: ['the personalised workout plan', 'पर्सनल वर्कआउट प्लान', 'પર્સનલ વર્કઆઉટ પ્લાન', 'personal workout plan', 'personal workout plan'] },
    results:   { label: 'Results',           t: ["the results I've seen", 'मिले हुए रिज़ल्ट्स', 'મળેલા રિઝલ્ટ્સ', 'mile hue results', 'malela results'] },
    motivation:{ label: 'Motivating vibe',   t: ['the motivating atmosphere', 'मोटिवेटिंग माहौल', 'પ્રેરણાદાયક વાતાવરણ', 'motivating mahaul', 'motivating vatavaran'] },
    design:    { label: 'Design ideas',      t: ['the design ideas', 'डिज़ाइन आइडियाज़', 'ડિઝાઇન આઇડિયાઝ', 'design ideas', 'design ideas'] },
    material:  { label: 'Material quality',  t: ['the material quality', 'मटीरियल की क्वालिटी', 'મટીરિયલની ક્વોલિટી', 'material ki quality', 'material ni quality'] },
    delivery:  { label: 'Timely completion', t: ['completing the work on time', 'समय पर काम पूरा करने', 'સમયસર કામ પૂરું કરવા', 'time par kaam poora karne', 'samaysar kaam puru karva'] },
    comms:     { label: 'Communication',     t: ['the communication throughout', 'पूरे काम के दौरान बातचीत', 'આખા કામ દરમિયાન વાતચીત', 'poore kaam ke dauraan communication', 'aakha kaam darmiyan communication'] },
    finishing: { label: 'Finishing',         t: ['the finishing and workmanship', 'फ़िनिशिंग', 'ફિનિશિંગ', 'finishing', 'finishing'] },
    budget:    { label: 'Within budget',     t: ['staying within budget', 'बजट के अंदर काम', 'બજેટમાં કામ', 'budget ke andar kaam', 'budget ma kaam'] },
    team:      { label: 'Professional team', t: ["the team's professionalism", 'टीम की प्रोफ़ेशनल अप्रोच', 'ટીમના પ્રોફેશનલ અભિગમ', 'team ki professional approach', 'team na professional approach'] },
    taste:     { label: 'Food taste',        t: ['the taste of the food', 'खाने के स्वाद', 'જમવાના સ્વાદ', 'khane ke taste', 'jamvana swad'] },
    service:   { label: 'Service',           t: ['the service', 'सर्विस', 'સર્વિસ', 'service', 'service'] },
    portion:   { label: 'Portion size',      t: ['the portion size', 'पोर्शन साइज़', 'પોર્શન સાઇઝ', 'portion size', 'portion size'] },
    speed:     { label: 'Quick serving',     t: ['how quickly the food was served', 'खाना जल्दी सर्व करने', 'જમવાનું ઝડપથી પીરસવા', 'khana jaldi serve karne', 'jamvanu jaldi serve karva'] },
    doctor:    { label: "Doctor's explanation", t: ["the doctor's explanation", 'डॉक्टर के समझाने के तरीके', 'ડૉક્ટરની સમજાવવાની રીત', 'doctor ke samjhane ke tareeke', 'doctor ni samjavvani reet'] },
    waiting:   { label: 'Waiting time',      t: ['the waiting time', 'वेटिंग टाइम', 'વેઇટિંગ ટાઇમ', 'waiting time', 'waiting time'] },
    treatment: { label: 'Treatment results', t: ['the treatment results', 'इलाज के नतीजों', 'સારવારના પરિણામ', 'treatment ke results', 'treatment na result'] },
    quality:   { label: 'Quality of work',   t: ['the quality of work', 'काम की क्वालिटी', 'કામની ક્વોલિટી', 'kaam ki quality', 'kaam ni quality'] },
    pro:       { label: 'Professionalism',   t: ['the professionalism', 'प्रोफ़ेशनलिज़्म', 'પ્રોફેશનલિઝમ', 'professionalism', 'professionalism'] }
  };

  const CATS = {
    salon:      { label: 'Salon / Spa / Beauty', short: 'Salon & beauty', style: 'salon', aspects: ['result', 'staff', 'hygiene', 'consult', 'ambience', 'value', 'time'] },
    gym:        { label: 'Gym / Fitness / Yoga', short: 'Fitness', style: 'fitness', aspects: ['trainers', 'equipment', 'plan', 'hygiene', 'results', 'motivation', 'value'] },
    interior:   { label: 'Interior Designer / Architect / Contractor', short: 'Interiors', style: 'interior', aspects: ['design', 'material', 'delivery', 'comms', 'finishing', 'budget', 'team'] },
    restaurant: { label: 'Restaurant / Cafe / Bakery', short: 'Food & drink', style: 'cafe', aspects: ['taste', 'service', 'ambience', 'hygiene', 'portion', 'speed', 'value'] },
    clinic:     { label: 'Clinic / Doctor / Dental', short: 'Healthcare', style: 'health', aspects: ['doctor', 'staff', 'hygiene', 'waiting', 'treatment', 'value'] },
    generic:    { label: 'Other business', short: 'Services', style: 'services', aspects: ['quality', 'staff', 'time', 'comms', 'value', 'pro', 'hygiene'] }
  };

  // Templates. {name} {city} {s}=service {a}=aspect {p}=person
  const T = {
    en: {
      open: {
        high: ['Had a wonderful experience at {name}.', 'Really happy with my visit to {name}, {city}.', '{name} truly exceeded my expectations.', 'Glad I chose {name} in {city}.'],
        good: ['Good experience at {name}.', 'My visit to {name} went well.', 'Had a nice time at {name}, {city}.'],
        mixed: ['My experience at {name} was mixed.', 'Visited {name} recently, it was okay.']
      },
      service: ['I came in for {s}.', 'This time I went for their {s} service.', 'I had taken the {s} service here.'],
      pos: ['I was really impressed with {a}.', 'What stood out most for me was {a}.', 'Special mention to {a}, really well done.', 'I also liked {a} a lot.'],
      neg: ['I feel {a} could be improved.', 'There is room for improvement in {a}.', 'I hope they pay more attention to {a}.'],
      staff: ['{p} took great care and explained everything clearly.', 'Thanks to {p} for the excellent help.', '{p} was very friendly and helpful.'],
      close: {
        high: ['Highly recommended!', 'Will definitely come back again.', 'Would happily recommend {name} to friends and family.', 'Thank you {name}!'],
        good: ['Overall a good experience.', 'Good service overall, would visit again.', 'Worth a visit.'],
        mixed: ['Overall an average experience.', 'Hope they work on this, the basics are there.']
      }
    },
    hi: {
      open: {
        high: ['{name} में अनुभव बहुत ही शानदार रहा।', '{city} में {name} की सर्विस से बहुत खुश हूँ।', '{name} ने उम्मीद से बढ़कर काम किया।'],
        good: ['{name} में अच्छा अनुभव रहा।', '{name} की सर्विस अच्छी लगी।'],
        mixed: ['{name} में अनुभव मिला-जुला रहा।', 'हाल ही में {name} जाना हुआ, अनुभव ठीक-ठाक रहा।']
      },
      service: ['मैंने यहाँ {s} की सर्विस ली।', 'इस बार {s} के लिए आना हुआ।'],
      pos: ['{a} के मामले में अनुभव बहुत बढ़िया रहा।', 'खास तौर पर {a} से मैं काफ़ी खुश हूँ।', '{a} को लेकर मेरा अनुभव शानदार था।'],
      neg: ['{a} में सुधार की ज़रूरत है।', 'मुझे लगता है {a} पर थोड़ा और ध्यान देना चाहिए।'],
      staff: ['{p} जी ने बहुत अच्छे से सब समझाया।', '{p} जी का खास धन्यवाद, बहुत अच्छी मदद की।'],
      close: {
        high: ['दोबारा ज़रूर आना होगा।', '{name} को पूरे भरोसे से recommend किया जा सकता है।', 'बहुत बढ़िया अनुभव, धन्यवाद {name}!'],
        good: ['कुल मिलाकर अनुभव अच्छा रहा।', 'अच्छी सर्विस, दोबारा आने का मन है।'],
        mixed: ['कुल मिलाकर अनुभव औसत रहा।', 'उम्मीद है आगे इसमें सुधार होगा।']
      }
    },
    gu: {
      open: {
        high: ['{name} માં અનુભવ ખૂબ જ શાનદાર રહ્યો.', '{city} માં {name} ની સર્વિસથી ખૂબ ખુશ છું.', '{name} એ અપેક્ષા કરતાં પણ વધુ સારું કામ કર્યું.'],
        good: ['{name} માં સારો અનુભવ રહ્યો.', '{name} ની સર્વિસ સારી લાગી.'],
        mixed: ['{name} માં અનુભવ મિશ્ર રહ્યો.', 'હમણાં {name} જવાનું થયું, અનુભવ ઠીક-ઠાક રહ્યો.']
      },
      service: ['મેં અહીં {s} ની સર્વિસ લીધી.', 'આ વખતે {s} માટે આવવાનું થયું.'],
      pos: ['{a}ની બાબતમાં અનુભવ ખૂબ સરસ રહ્યો.', 'ખાસ કરીને {a}થી ખૂબ સંતોષ મળ્યો.', '{a}ને લઈને મારો અનુભવ શાનદાર રહ્યો.'],
      neg: ['{a}માં સુધારાની જરૂર છે.', 'મને લાગે છે કે {a} પર થોડું વધુ ધ્યાન આપવું જોઈએ.'],
      staff: ['{p} એ બધું ખૂબ સરસ રીતે સમજાવ્યું.', '{p} નો ખાસ આભાર, ખૂબ સરસ મદદ કરી.'],
      close: {
        high: ['ફરી ચોક્કસ આવીશ.', '{name} ને ચોક્કસ recommend કરીશ.', 'ખૂબ સરસ અનુભવ, આભાર {name}!'],
        good: ['એકંદરે અનુભવ સારો રહ્યો.', 'સારી સર્વિસ, ફરી આવવાનું મન છે.'],
        mixed: ['એકંદરે અનુભવ સામાન્ય રહ્યો.', 'આશા છે આગળ આમાં સુધારો થશે.']
      }
    },
    hn: {
      open: {
        high: ['{name} mein experience bahut hi shandaar raha.', '{city} mein {name} ki service se bahut khush hoon.', '{name} ne expectation se badhkar kaam kiya.'],
        good: ['{name} mein accha experience raha.', '{name} ki service acchi lagi.'],
        mixed: ['{name} mein experience mixed raha.', 'Haal hi mein {name} jaana hua, experience theek-thaak raha.']
      },
      service: ['Maine yahan {s} ki service li.', 'Is baar {s} ke liye aana hua.'],
      pos: ['{a} ke maamle mein experience bahut badhiya raha.', 'Khaas taur par {a} se kaafi satisfied hoon.', '{a} ko lekar mera experience shandaar tha.'],
      neg: ['{a} mein improvement ki zarurat hai.', 'Mujhe lagta hai {a} par thoda aur dhyan dena chahiye.'],
      staff: ['{p} ne bahut acche se sab samjhaya.', '{p} ka special thanks, bahut acchi help ki.'],
      close: {
        high: ['Dobara zaroor aana hoga.', '{name} ko poore bharose se recommend kiya ja sakta hai.', 'Bahut badhiya experience, thank you {name}!'],
        good: ['Overall experience accha raha.', 'Acchi service, dobara aane ka mann hai.'],
        mixed: ['Overall experience average raha.', 'Umeed hai aage improvement hoga.']
      }
    },
    gl: {
      open: {
        high: ['{name} ma anubhav khub j shandar rahyo.', '{city} ma {name} ni service thi khub khush chhu.', '{name} e apeksha karta pan vadhu saru kaam karyu.'],
        good: ['{name} ma saro anubhav rahyo.', '{name} ni service sari lagi.'],
        mixed: ['{name} ma anubhav mixed rahyo.', 'Hamna {name} javanu thayu, anubhav thik-thak rahyo.']
      },
      service: ['Me ahiya {s} ni service lidhi.', 'Aa vakhte {s} mate aavanu thayu.'],
      pos: ['{a} ni babat ma experience khub saras rahyo.', 'Khaas kari ne {a} thi khub santosh malyo.', '{a} ne lai ne maro experience ekdum mast rahyo.'],
      neg: ['{a} ma sudhara ni jarur che.', 'Mane lage che ke {a} par thodu vadhu dhyan aapvu joie.'],
      staff: ['{p} e badhu khub saras rite samjavyu.', '{p} no khas aabhar, khub saras madad kari.'],
      close: {
        high: ['Fari chokkas aavish.', '{name} ne chokkas recommend karish.', 'Khub saras anubhav, thank you {name}!'],
        good: ['Overall anubhav saro rahyo.', 'Sari service, fari aavvanu mann che.'],
        mixed: ['Overall anubhav saamanya rahyo.', 'Aasha che aagal sudharo thashe.']
      }
    }
  };

  const tier = r => (r >= 5 ? 'high' : r === 4 ? 'good' : 'mixed');
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] != null ? v[k] : ''));
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function generate(o) {
    const L = T[o.lang] || T.en, li = LI[o.lang] ?? 0, tr = tier(o.rating);
    const v = { name: o.name, city: o.city || '' };
    const noCity = s => o.city || !s.includes('{city}');
    const p1 = [fill(pick(L.open[tr].filter(noCity)), v)];
    if (o.service) p1.push(fill(pick(L.service), { s: o.service }));

    const p2 = [];
    const tpls = shuffle(tr === 'mixed' ? L.neg : L.pos);
    (o.aspects || []).slice(0, 3).forEach((k, i) => {
      const a = A[k]; if (!a) return;
      p2.push(cap(fill(tpls[i % tpls.length], { a: a.t[li] })));
    });
    if (o.staff && tr !== 'mixed') p2.push(fill(pick(L.staff), { p: o.staff }));

    const close = fill(pick(L.close[tr]), v);
    const parts = [p1.join(' ')];
    if (p2.length) parts.push(p2.join(' '));
    parts.push(close);
    return parts.join('\n\n');
  }

  // Many distinct drafts for the same inputs; server picks the first unused one
  function candidates(o, n = 15) {
    const set = new Set();
    for (let i = 0; i < n * 8 && set.size < n; i++) set.add(generate(o));
    return [...set];
  }

  const api = { LANGS, ASPECTS: A, CATS, generate, candidates, tier };
  if (typeof window !== 'undefined') window.ReviewGen = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
