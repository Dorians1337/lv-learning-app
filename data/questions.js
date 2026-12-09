const tierMetadata = {
    1: {
        title: "Basic Words",
        description: "Recognize essential greetings, yes/no responses, family words, and everyday basics."
    },
    2: {
        title: "Everyday Nouns",
        description: "Learn common words for animals, weather, transport, food, and familiar professions."
    },
    3: {
        title: "Numbers & Ordinals",
        description: "Read each prompt carefully and choose the matching Latvian number or gendered ordinal."
    },
    4: {
        title: "Days & Time",
        description: "Learn the days of the week and useful words for dates and relative time."
    },
    5: {
        title: "Home & Family",
        description: "Practice casual words and phrases you can use with family at home."
    },
    6: {
        title: "Survival Phrases",
        description: "Practice useful phrases for clarification, shopping, and polite everyday interactions."
    },
    7: {
        title: "Life in Latvia",
        description: "Understand language for travel, healthcare, directions, and civic services."
    },
    8: {
        title: "Spelling Traps I",
        description: "Build spelling confidence with core greetings, numbers, colors, family, and food."
    },
    9: {
        title: "Spelling Traps II",
        description: "Practice accurate spelling for daily vocabulary, directions, and feelings."
    },
    10: {
        title: "Core Verbs & Cases",
        description: "Use common present-tense verbs and core locative, genitive, and accusative forms."
    },
    11: {
        title: "Adjectives & Grammar",
        description: "Practice adjective agreement, plurals, prepositions, and practical sentence grammar."
    },
    12: {
        title: "Sentence Builder",
        description: "Arrange Latvian word tiles into useful, grammatically accurate everyday sentences."
    }
};

const lvToEn = (target, correct, distractors, tip) => ({
    prompt: "What does this Latvian word mean?",
    target,
    correct,
    options: [correct, ...distractors],
    tip
});

const phrase = (target, correct, distractors, tip) => ({
    prompt: "What does this Latvian phrase mean?",
    target,
    correct,
    options: [correct, ...distractors],
    tip
});

const spelling = (target, correct, distractors, tip, prompt = "Select the correct Latvian spelling:") => ({
    prompt,
    target,
    correct,
    options: [correct, ...distractors],
    tip
});

const fillBlank = (englishPrompt, target, correct, distractors, tip) => ({
    prompt: `Fill in the blank: '${englishPrompt}'`,
    target,
    correct,
    options: [correct, ...distractors],
    tip
});

const wordBank = (target, answerTokens, distractorTokens, tip) => ({
    type: "word-bank",
    prompt: "Translate this sentence into Latvian:",
    target,
    correct: answerTokens.join(" "),
    answerTokens,
    distractorTokens,
    tip
});

const hardNumber = (target, correct, distractors, tip, prompt = "Select the correct Latvian form:") => ({
    prompt,
    target,
    correct,
    options: [correct, ...distractors],
    isHard: true,
    tip
});

const legacyTieredQuestions = {
    1: [
        lvToEn("Sveiki", "Hello", ["Goodbye", "Good morning", "Good afternoon"], "Sveiki is a friendly greeting that works any time of day."),
        lvToEn("Paldies", "Thank you", ["Please", "Sorry", "Goodbye"], "Paldies is the everyday word for thanking someone."),
        lvToEn("Lūdzu", "Please", ["Thank you", "Excuse me", "Goodbye"], "Lūdzu means please and is also used when offering something."),
        lvToEn("Labrīt", "Good morning", ["Good afternoon", "Good evening", "Good night"], "Labrīt is used to greet someone in the morning."),
        lvToEn("Labdien", "Good afternoon", ["Good morning", "Good evening", "Goodbye"], "Labdien is a polite daytime greeting."),
        lvToEn("Labvakar", "Good evening", ["Good morning", "Good afternoon", "Good night"], "Labvakar is used as an evening greeting."),
        lvToEn("Arlabunakti", "Good night", ["Good evening", "Good morning", "Good afternoon"], "Arlabunakti is said when someone is going to bed."),
        lvToEn("Jā", "Yes", ["No", "Maybe", "Please"], "Jā has a long ā; stretch the vowel when saying yes."),
        lvToEn("Nē", "No", ["Yes", "Maybe", "Please"], "Nē uses a long ē to mean no."),
        lvToEn("Palīgā!", "Help!", ["Thank you!", "Goodbye!", "Excuse me!"], "Palīgā! is an urgent cry for help."),
        lvToEn("Māte", "Mother", ["Father", "Sister", "Daughter"], "Māte has a long ā in its first syllable."),
        lvToEn("Tēvs", "Father", ["Mother", "Brother", "Son"], "Tēvs has a long ē; it means father."),
        lvToEn("Māja", "House", ["School", "Shop", "Station"], "Māja uses long ā and means house."),
        lvToEn("Ūdens", "Water", ["Milk", "Bread", "Coffee"], "Ūdens begins with long ū; it means water."),
        lvToEn("Maize", "Bread", ["Cheese", "Milk", "Soup"], "Maize is the everyday word for bread."),
        lvToEn("Piens", "Milk", ["Water", "Juice", "Bread"], "Piens means milk and has no diacritics."),
        lvToEn("Veikals", "Shop", ["School", "Hospital", "Station"], "Veikals is a common word for a shop or store."),
        lvToEn("Pilsēta", "City", ["Village", "Country", "Street"], "Pilsēta has long ē in its middle syllable.")
    ],
    2: [
        lvToEn("Suns", "Dog", ["Cat", "Horse", "Rabbit"], "Suns is the standard word for a dog."),
        lvToEn("Kaķis", "Cat", ["Dog", "Mouse", "Bird"], "Kaķis has a soft ķ sound and means cat."),
        lvToEn("Putns", "Bird", ["Fish", "Cat", "Horse"], "Putns literally means bird; note the final consonant cluster."),
        lvToEn("Zirgs", "Horse", ["Cow", "Dog", "Sheep"], "Zirgs means horse and ends with the consonant pair gs."),
        lvToEn("Govs", "Cow", ["Horse", "Goat", "Pig"], "Govs is the everyday word for a cow."),
        lvToEn("Lietus", "Rain", ["Snow", "Wind", "Sun"], "Lietus means rain and is also used in weather forecasts."),
        lvToEn("Sniegs", "Snow", ["Rain", "Cloud", "Fog"], "Sniegs starts with sn- and means snow."),
        lvToEn("Vējš", "Wind", ["Rain", "Snow", "Thunder"], "Vējš has a long ē and means wind."),
        lvToEn("Mākonis", "Cloud", ["Sky", "Storm", "Fog"], "Mākonis is one cloud; its plural is mākoņi."),
        lvToEn("Automašīna", "Car", ["Bus", "Train", "Bicycle"], "Automašīna is the full everyday word for a car."),
        lvToEn("Autobuss", "Bus", ["Car", "Train", "Tram"], "Autobuss means bus; the double s is part of the spelling."),
        lvToEn("Vilciens", "Train", ["Bus", "Tram", "Bicycle"], "Vilciens means train and is useful for intercity travel."),
        lvToEn("Biļete", "Ticket", ["Map", "Platform", "Timetable"], "Biļete means ticket for transport or an event."),
        lvToEn("Tēja", "Tea", ["Coffee", "Soup", "Juice"], "Tēja means tea; the final ā is long."),
        lvToEn("Ābols", "Apple", ["Pear", "Bread", "Potato"], "Ābols means apple and begins with a long ā."),
        lvToEn("Kartupeļi", "Potatoes", ["Carrots", "Apples", "Beans"], "Kartupeļi is plural; one potato is kartupelis."),
        lvToEn("Ārsts", "Doctor", ["Teacher", "Driver", "Shopkeeper"], "Ārsts is the masculine word for a doctor."),
        lvToEn("Skolotājs", "Teacher", ["Doctor", "Student", "Nurse"], "Skolotājs is a male teacher; skolotāja is feminine.")
    ],
    3: [
        phrase("Es nesaprotu", "I don't understand", ["I don't hear", "I don't remember", "I don't agree"], "Use this when you have not understood something; add lūdzu to make the request more polite."),
        phrase("Pasaki vēlreiz", "Say it again", ["Say something", "Something is said", "Nothing is said"], "Pasaki is an informal singular command; use pasakiet when speaking politely or to several people."),
        phrase("Runājiet lēnāk, lūdzu", "Please speak more slowly", ["Please speak louder", "Please wait a moment", "Please write it down"], "Runājiet is the polite or plural command form of runāt (to speak)."),
        phrase("Cik tas maksā?", "How much does it cost?", ["Where can I pay?", "How much does it weigh?", "What time does it close?"], "Use this common question when asking the price of an item or service."),
        phrase("Vai var maksāt ar karti?", "Can I pay by card?", ["Can I get a bank card?", "Can I pay in cash?", "Can you find my card?"], "A useful, polite question at shops and restaurants when checking card payment."),
        phrase("Kur ir tuvākā pietura?", "Where is the nearest stop?", ["Where is the nearest train station?", "Which bus goes to the stop?", "When is the next stop?"], "Pietura means a bus or tram stop; use this when asking for the closest one."),
        phrase("Man vajag čeku", "I need a receipt", ["I need a shopping bag", "I need a ticket", "I need a discount"], "Man vajag means “I need”; čeks is a shop or restaurant receipt."),
        phrase("Atvainojiet, vai jūs runājat angliski?", "Excuse me, do you speak English?", ["Excuse me, where is the English school?", "Please teach me English", "Do you understand Latvian?"], "Atvainojiet and jūs make this a polite way to approach someone you do not know."),
        phrase("Es mācos latviešu valodu", "I'm learning Latvian", ["I'm teaching Latvian", "I speak Latvian", "I'm studying in Latvia"], "Mācos means “I am learning”; it is a useful phrase when practicing with locals."),
        phrase("Kur jāpārsēžas?", "Where do I need to change trains?", ["Where do I get off the train?", "Where can I buy a train ticket?", "When does the train arrive?"], "Use this when asking where to transfer to another train, bus, or tram."),
        phrase("Kurā laikā atiet vilciens?", "What time does the train leave?", ["What time does the train arrive?", "How long is the train ride?", "Where does this train stop?"], "Atiet means “departs”; ask this when checking a train's departure time."),
        phrase("Vai šis vilciens pietur Jelgavā?", "Does this train stop in Jelgava?", ["Does this train leave from Jelgava?", "Is this the train to Jelgava?", "Where is the train station in Jelgava?"], "Pietur means “stops”; use this to confirm a train's route."),
        phrase("Vienu biļeti līdz Rīgai, lūdzu", "One ticket to Riga, please", ["Two tickets from Riga, please", "One return ticket, please", "A ticket for the next train, please"], "Use vienu biļeti when buying one ticket; līdz names the destination."),
        phrase("Nākamā pietura ir pēc divām minūtēm", "The next stop is in two minutes", ["The last stop was two minutes ago", "The bus leaves in two minutes", "The next train arrives in an hour"], "Nākamā pietura is a common announcement meaning “the next stop.”"),
        phrase("Kur atrodas aptieka?", "Where is the pharmacy?", ["Where is the hospital?", "Where can I buy groceries?", "Where is the doctor's office?"], "Aptieka means pharmacy; atrodas asks where a place is located.")
    ],
    4: [
        phrase("Man sāp galva", "I have a headache", ["I have a toothache", "My head feels cold", "I need a doctor's appointment"], "Man sāp literally means “it hurts me”; name the body part that hurts."),
        phrase("Vai man vajag recepti?", "Do I need a prescription?", ["Can I get this medicine?", "Where can I collect my prescription?", "Do you have a pharmacy card?"], "Ask this at a pharmacy to check whether medicine requires a doctor's prescription."),
        phrase("Es gribētu pierakstīties pie ārsta", "I'd like to make an appointment with a doctor", ["I'd like to speak to the doctor now", "I work as a doctor's assistant", "I need directions to the hospital"], "Es gribētu is a polite “I would like”; pierakstīties means to make an appointment."),
        phrase("Vai varat man palīdzēt?", "Can you help me?", ["Can I help you?", "Do you need a doctor?", "Will you call for help?"], "Varat is the polite or plural form of “can”; this is a courteous request for help."),
        phrase("Lūdzu, uzgaidiet brīdi", "Please wait a moment", ["Please come back tomorrow", "Please speak for a moment", "Please leave right now"], "Uzgaidiet is a polite command meaning “please wait.”"),
        phrase("Vai varu norēķināties skaidrā naudā?", "Can I pay in cash?", ["Can I withdraw cash here?", "Can I pay by card?", "Can I change this banknote?"], "Skaidrā naudā means “in cash”; use this when asking how you may pay."),
        phrase("Es tikai paskatos, paldies", "I'm just looking, thank you", ["I'm looking for a cashier, thanks", "I'll buy this, thank you", "I'm only asking for a price"], "A friendly response to a shop assistant offering help; tikai means “just” or “only.”"),
        phrase("Vai jums ir mazāks izmērs?", "Do you have a smaller size?", ["Do you have a larger size?", "Can I try this on?", "Does this come in another colour?"], "Use this while shopping for clothes or shoes; jums is the polite form of “you.”"),
        phrase("Kur ir tualete?", "Where is the toilet?", ["Where is the kitchen?", "Where is the nearest stop?", "Where can I wash my hands?"], "A simple everyday question; tualete is the usual word for a toilet."),
        phrase("Ejiet taisni un tad pa kreisi", "Go straight and then left", ["Turn left and then go straight", "Go straight and then turn right", "Cross the street and go back"], "Ejiet is a polite or plural command; pa kreisi means “to the left.”"),
        phrase("Es meklēju šo adresi", "I'm looking for this address", ["I live at this address", "I have changed my address", "I wrote down your address"], "Meklēju means “I am looking for”; useful when asking for directions."),
        phrase("Man vajag deklarēt dzīvesvietu", "I need to register my place of residence", ["I need to find a place to stay", "I need to change my citizenship", "I need to pay a utility bill"], "A practical phrase for municipal services; deklarēt dzīvesvietu means to register your residence."),
        phrase("Kur es varu pieteikties uzturēšanās atļaujai?", "Where can I apply for a residence permit?", ["Where can I renew my passport?", "Where can I register a car?", "Where can I collect my health card?"], "Use this when asking about the application process for a residence permit."),
        phrase("Lūdzu, aizpildiet šo veidlapu", "Please fill in this form", ["Please sign this document", "Please bring this form tomorrow", "Please read these instructions"], "Aizpildiet is the polite command “fill in”; veidlapa means form."),
        phrase("Kā jums klājas?", "How are you?", ["Where do you live?", "How old are you?", "Are you arriving today?"], "A polite small-talk question; jums is the formal or plural form of “you.”")
    ],
    5: [
        spelling("Hello", "Sveiki", ["Sveķi", "Sveikī", "Sveikii"], "Sveiki has no diacritics; keep the k plain, not ķ."),
        spelling("Thank you", "Paldies", ["Paldis", "Paldīs", "Paldie"], "Keep the ending -ies; there is no long ī in Paldies."),
        spelling("Please", "Lūdzu", ["Ludzu", "Lūdzo", "Lutsu"], "Lūdzu has long ū and plain l; do not omit the macron."),
        spelling("Good afternoon", "Labdien", ["Labdienā", "Labdienu", "Labdienī"], "Labdien is one word with no extra ending."),
        spelling("Good evening", "Labvakar", ["Labvakars", "Labvakarā", "Labvakaru"], "Labvakar is one word and has no final s."),
        spelling("Good night", "Arlabunakti", ["Arlabnakt", "Labū nakti", "Arlabunaktī"], "Keep -nakti- intact in this single word."),
        spelling("Yes", "Jā", ["Ja", "Jâ", "Jāa"], "Jā needs a long ā; without the macron it means if."),
        spelling("No", "Nē", ["Ne", "Nè", "Nēe"], "Nē uses a long ē, not plain e."),
        spelling("One", "Viens", ["Vienš", "Vienss", "Vienns"], "Viens ends in -ns; it has neither š nor a doubled consonant."),
        spelling("Two", "Divi", ["Divī", "Divis", "Divii"], "Divi ends in a short i, with no added s."),
        spelling("Three", "Trīs", ["Tris", "Trīss", "Trīs!"], "Trīs has one long ī and a single final s."),
        spelling("Four", "Četri", ["Cetri", "Četrī", "Četrii"], "Četri begins with č, written with a caron."),
        spelling("Five", "Pieci", ["Piecī", "Piecis", "Piecii"], "Pieci has no diacritics and ends in -ci."),
        spelling("Red", "Sarkans", ["Sarkāns", "Sarkanss", "Sarkanna"], "Sarkans has a short a and one final s."),
        spelling("Blue", "Zils", ["Zīls", "Zilss", "Zilla"], "Zils has a short i and ends in one s."),
        spelling("Green", "Zaļš", ["Zals", "Zaļšš", "Zaļē"], "Zaļš combines soft ļ with š; both marks matter."),
        spelling("Mother", "Māte", ["Mate", "Mātē", "Mātes"], "Māte has a long ā, but its final e is short."),
        spelling("Bread", "Maize", ["Maīze", "Meize", "Maizes"], "Maize has plain vowels and ends in -ze.")
    ],
    6: [
        spelling("Apple", "Ābols", ["Abols", "Ābuls", "Ābola"], "Ābols begins with long ā; keep the initial macron."),
        spelling("School", "Skola", ["Skōla", "Skolaa", "Skolu"], "Skola uses a short o and one final a."),
        spelling("Book", "Grāmata", ["Gramata", "Gramāta", "Grāmatu"], "Grāmata has a long ā after gr; the second a is short."),
        spelling("Family", "Ģimene", ["Gimene", "Ģimenē", "Ģimenes"], "Ģimene begins with soft ģ and ends with short e."),
        spelling("Dog", "Suns", ["Sunš", "Sūns", "Suņa"], "Suns has plain u and ends in -ns, not -ņš."),
        spelling("Cat", "Kaķis", ["Kakis", "Kaķīs", "Kaķa"], "Kaķis uses soft ķ and a short final i."),
        spelling("Bird", "Putns", ["Putņs", "Pūtns", "Putna"], "Putns has plain t+n; do not insert soft ņ."),
        spelling("Horse", "Zirgs", ["Zirgš", "Zīrgs", "Zirga"], "Zirgs uses short i and ends in -gs."),
        spelling("Monday", "Pirmdiena", ["Pirmdienā", "Pirmdienu", "Pirmdienas"], "Pirmdiena ends in short -a; keep the word form unchanged."),
        spelling("Sunday", "Svētdiena", ["Svetdiena", "Svētdienā", "Svētdienu"], "Svētdiena begins with long ē; its ending is short -a."),
        spelling("Today", "Šodien", ["Sodien", "Šodienā", "Šodienu"], "Šodien begins with š and ends in plain -n."),
        spelling("Tomorrow", "Rīt", ["Rit", "Rīts", "Rītu"], "Rīt has long ī and no final s."),
        spelling("Left", "Pa kreisi", ["Pa kreisī", "Pa kreiso", "Pa kreisajai"], "Pa kreisi is two words and ends in short i."),
        spelling("Right", "Pa labi", ["Pa labī", "Pa labo", "Pa labajai"], "Pa labi is two words with short i at the end."),
        spelling("Straight ahead", "Taisni uz priekšu", ["Taisni uz prieksu", "Taisni uz priekšū", "Taisni uzz priekšu"], "Priekšu needs š; the phrase is three separate words."),
        spelling("Happy (masculine)", "Laimīgs", ["Laimes", "Laimigš", "Laimig"], "Laimīgs has long ī and soft ģ before the ending.", "Select the correct Latvian form (masculine):"),
        spelling("Sad (masculine)", "Skumjš", ["Skumjs", "Skūmjš", "Skumš"], "Skumjš ends in š and has no long ū.", "Select the correct Latvian form (masculine):"),
        spelling("Angry (masculine)", "Dusmīgs", ["Dusmigs", "Dusmīgš", "Dusmīg"], "Dusmīgs has long ī and soft ģ; its final s is plain.", "Select the correct Latvian form (masculine):")
    ],
    7: [
        fillBlank("I eat bread", "Es ___ maizi.", "ēdu", ["ēd", "ēdam", "ēdīšu"], "Ēdu is the first-person singular present form of ēst (to eat)."),
        fillBlank("She drinks tea", "Viņa ___ tēju.", "dzer", ["dzeru", "dzeram", "dzēra"], "Dzer is the third-person singular present form; Latvian uses it for he, she, and it."),
        fillBlank("We go to school", "Mēs ___ uz skolu.", "ejam", ["eju", "ej", "iesim"], "The ending -am marks the first-person plural present form: mēs ejam."),
        fillBlank("I want water", "Es ___ ūdeni.", "gribu", ["gribi", "grib", "gribēju"], "Gribu is the first-person singular present form of gribēt (to want)."),
        fillBlank("He is a teacher", "Viņš ___ skolotājs.", "ir", ["esmu", "esi", "bija"], "Ir is the present-tense form of būt used with viņš (he)."),
        fillBlank("My name is Anna", "Mani ___ Anna.", "sauc", ["saucu", "saucam", "sauca"], "Mani sauc literally means “they call me”; sauc is third-person singular."),
        fillBlank("I live in Riga", "Es dzīvoju ___.", "Rīgā", ["Rīga", "Rīgu", "Rīgas"], "Use the locative ending -ā for a place where someone lives: Rīgā."),
        fillBlank("The book is on the table", "Grāmata ir uz ___.", "galda", ["galds", "galdu", "galdam"], "Uz meaning “on” takes the genitive here: galds becomes galda."),
        fillBlank("I am from Latvia", "Es esmu no ___.", "Latvijas", ["Latvija", "Latviju", "Latvijā"], "No (from) is followed by the genitive: Latvija becomes Latvijas."),
        fillBlank("I am in the house", "Es esmu ___.", "mājā", ["māja", "māju", "mājas"], "The locative answers “where?”; māja becomes mājā (in the house)."),
        fillBlank("The children study at school", "Bērni mācās ___.", "skolā", ["skola", "skolu", "skolas"], "Use the locative for a place where an action happens: skola becomes skolā."),
        fillBlank("He lives in the city", "Viņš dzīvo ___.", "pilsētā", ["pilsēta", "pilsētu", "pilsētas"], "The locative ending -ā marks the place where he lives: pilsētā."),
        fillBlank("I read a book", "Es lasu ___.", "grāmatu", ["grāmata", "grāmatas", "grāmatai"], "The direct object of lasu (I read) is accusative: grāmata becomes grāmatu."),
        fillBlank("She eats an apple", "Viņa ēd ___.", "ābolu", ["ābols", "ābola", "ābolam"], "The apple is the direct object of ēd, so use the accusative ābolu."),
        fillBlank("I go to the shop", "Es eju uz ___.", "veikalu", ["veikals", "veikalā", "veikala"], "Uz with movement toward a destination takes the accusative: veikals becomes veikalu."),
        fillBlank("I go to work", "Es eju uz ___.", "darbu", ["darbs", "darbā", "darba"], "Uz with movement toward a destination takes the accusative: darbs becomes darbu.")
    ],
    8: [
        fillBlank("The dog is big", "Suns ir ___.", "liels", ["liela", "lieli", "lielais"], "Liels agrees with the masculine singular noun suns."),
        fillBlank("A beautiful house", "___ māja.", "Skaista", ["Skaists", "Skaisti", "Skaisto"], "Skaista agrees with the feminine noun māja."),
        fillBlank("A big city", "___ pilsēta.", "Liela", ["Liels", "Lieli", "Lielo"], "Liela agrees with the feminine noun pilsēta."),
        fillBlank("Good friends", "Labi ___.", "draugi", ["draugs", "draugu", "draugiem"], "Labi draugi is a masculine plural subject phrase; both words use the plural nominative."),
        fillBlank("Cold water", "___ ūdens.", "Auksts", ["Auksta", "Auksti", "Aukstais"], "Auksts agrees with the masculine noun ūdens."),
        fillBlank("Hot tea", "___ tēja.", "Karsta", ["Karsts", "Auksta", "Karstā"], "Karsta agrees with the feminine noun tēja."),
        fillBlank("The cat is under the table", "Kaķis ir zem ___.", "galda", ["galds", "galdu", "galdam"], "Zem (under) takes the genitive: galds becomes galda."),
        fillBlank("I like Latvian food", "Man patīk latviešu ___.", "ēdiens", ["ēdienu", "ēdiena", "ēdienam"], "With man patīk, the thing liked is the subject and stays in the nominative: ēdiens."),
        fillBlank("We are learning Latvian", "Mēs mācāmies ___.", "latviešu valodu", ["latviešu valoda", "latviešu valodā", "latviešu valodas"], "Mācāmies is the first-person plural of mācīties; valodu is the direct object."),
        fillBlank("It is raining today", "Šodien ___.", "līst", ["līstēs", "līstēja", "lija"], "Līst is the present-tense impersonal verb used for “it is raining.”"),
        fillBlank("The cat is sleeping", "Kaķis ___.", "guļ", ["guļu", "gulēt", "gulēja"], "Guļ is the third-person singular present form of gulēt (to sleep)."),
        fillBlank("I like dogs", "Man patīk ___.", "suņi", ["suns", "suņu", "suņiem"], "After man patīk, the thing liked is the subject: suņi (dogs)."),
        fillBlank("She is a doctor", "Viņa ir ___.", "ārste", ["ārsts", "ārsti", "ārsta"], "Use the feminine profession noun ārste with viņa (she)."),
        fillBlank("We are going to the sea", "Mēs ejam uz ___.", "jūru", ["jūra", "jūrā", "jūras"], "Uz with movement toward a destination takes the accusative: jūra becomes jūru."),
        fillBlank("The tree is tall", "Koks ir ___.", "augsts", ["augsta", "augsti", "augstais"], "Augsts agrees with the masculine singular noun koks."),
        fillBlank("I am buying shoes", "Es pērku ___.", "kurpes", ["kurpe", "kurpēm", "kurpju"], "Kurpes is the plural direct object of pērku (I am buying).")
    ],
    9: [
        wordBank("I drink water.", ["Es", "dzeru", "ūdeni."], ["Tu", "dzer", "ūdens."], "Dzeru is the first-person singular form; ūdeni is the direct object."),
        wordBank("We go to school.", ["Mēs", "ejam", "uz", "skolu."], ["Viņi", "eju", "skola."], "Use ejam with mēs, and the accusative skolu after uz for a destination."),
        wordBank("The book is on the table.", ["Grāmata", "ir", "uz", "galda."], ["Grāmatu", "galds.", "zem"], "Uz meaning “on” takes the genitive here: galds becomes galda."),
        wordBank("Anna lives in Riga.", ["Anna", "dzīvo", "Rīgā."], ["dzīvoju", "Rīga.", "Rīgu."], "Use the locative Rīgā to say where someone lives."),
        wordBank("The cat is sleeping under the table.", ["Kaķis", "guļ", "zem", "galda."], ["guļu", "galds.", "uz"], "Zem (under) takes the genitive: galds becomes galda."),
        wordBank("She buys red shoes.", ["Viņa", "pērk", "sarkanas", "kurpes."], ["Viņš", "sarkani", "kurpi."], "Sarkanas agrees with the feminine plural noun kurpes."),
        wordBank("We are learning Latvian.", ["Mēs", "mācāmies", "latviešu", "valodu."], ["Viņi", "mācās", "valodā."], "Mēs mācāmies is first-person plural; valodu is the direct object."),
        wordBank("I go to work by bus.", ["Es", "braucu", "uz", "darbu", "ar", "autobusu."], ["Viņš", "darbs", "autobusā."], "Use uz darbu for movement to work and autobusu after ar (by/with)."),
        wordBank("It is warm and sunny today.", ["Šodien", "ir", "silts", "un", "saulains."], ["silta", "saulaini", "esmu"], "Weather descriptions use the impersonal masculine forms silts and saulains."),
        wordBank("I have a ticket.", ["Man", "ir", "biļete."], ["Es", "esmu", "biļeti."], "Man ir is a common way to say “I have”; the thing possessed stays in the nominative."),
        wordBank("She lives in Riga.", ["Viņa", "dzīvo", "Rīgā."], ["Viņš", "dzīvoju", "Rīgu."], "Use the locative Rīgā to say where someone lives."),
        wordBank("Where is the station?", ["Kur", "ir", "stacija?"], ["Kas", "atrodas", "stacijā?"], "Kur ir asks where something is; the place name stays in the nominative."),
        wordBank("I need a receipt.", ["Man", "vajag", "čeku."], ["Es", "vajadzētu", "čeks."], "Man vajag means “I need”; čeku is the direct object."),
        wordBank("The cat drinks milk.", ["Kaķis", "dzer", "pienu."], ["Kaķi", "dzeru", "piens."], "Dzer is third-person singular; pienu is the direct object form of piens."),
        wordBank("We are at home.", ["Mēs", "esam", "mājās."], ["Viņi", "esmu", "māja."], "Mājās is the locative form meaning “at home.”")
    ]
};

const numberGenderTip = "Masculine -s/-i/-ais; feminine -a/-as/-ā.";

const tieredQuestions = {
    1: legacyTieredQuestions[1],
    2: legacyTieredQuestions[2],
    3: [
        hardNumber("Twelve", "Divpadsmit", ["Divdesmit", "Divsimt", "Divpadsmitais", "Divpadsmitā", "Trīspadsmit"], `-padsmit marks the teens. ${numberGenderTip}`, "Select the correct Latvian spelling:"),
        hardNumber("Twenty", "Divdesmit", ["Divpadsmit", "Trīsdesmit", "Divdesmitais", "Divdesmitā", "Piecdesmit"], `-desmit marks tens. ${numberGenderTip}`, "Select the correct Latvian spelling:"),
        hardNumber("Thirty", "Trīsdesmit", ["Trīspadsmit", "Divdesmit", "Trīsdesmitais", "Trīsdesmitā", "Piecdesmit"], `-desmit marks tens; trīs is three. ${numberGenderTip}`, "Select the correct Latvian spelling:"),
        hardNumber("Fifty", "Piecdesmit", ["Piecpadsmit", "Septiņdesmit", "Piektais", "Piektā", "Piecsimt"], `-desmit marks tens; pieci is five. ${numberGenderTip}`, "Select the correct Latvian spelling:"),
        hardNumber("Seventy", "Septiņdesmit", ["Septiņpadsmit", "Piecdesmit", "Septītais", "Septītā", "Deviņdesmit"], `-desmit marks tens; septiņi is seven. ${numberGenderTip}`, "Select the correct Latvian spelling:"),
        hardNumber("One hundred", "Simts", ["Simti", "Simta", "Simt", "Simtais", "Simtā"], `Simts means one hundred. ${numberGenderTip}`, "Select the correct Latvian spelling:"),
        hardNumber("Two hundred", "Divsimt", ["Divdesmit", "Trīssimt", "Divsimti", "Divsimtais", "Divsimtā"], `-simt marks joined hundreds. ${numberGenderTip}`, "Select the correct Latvian spelling:"),
        hardNumber("One thousand", "Tūkstotis", ["Tūkstoši", "Tūkstoša", "Tūkstošu", "Tūkstošiem", "Tūkstotim"], `Tūkstotis is the singular for one thousand. ${numberGenderTip}`, "Select the correct Latvian spelling:"),
        hardNumber("One (feminine)", "Viena", ["Viens", "Divi", "Divas", "Četras", "Pirmā"], `Viena is feminine; compare masculine viens. ${numberGenderTip}`),
        hardNumber("Two (feminine)", "Divas", ["Divi", "Viens", "Viena", "Četras", "Otrā"], `Divas is feminine; compare masculine divi. ${numberGenderTip}`),
        hardNumber("Four (feminine)", "Četras", ["Četri", "Trīs", "Divas", "Ceturtais", "Ceturtā"], `Četras is feminine; compare masculine četri. ${numberGenderTip}`),
        hardNumber("First (masculine)", "Pirmais", ["Pirmā", "Pirmie", "Pirmam", "Pirmajā", "Pirmo"], `Pirmais is masculine; feminine first is pirmā. ${numberGenderTip}`),
        hardNumber("First (feminine)", "Pirmā", ["Pirmais", "Pirmie", "Pirmam", "Pirmajā", "Pirmo"], `Pirmā is feminine; compare masculine pirmais. ${numberGenderTip}`),
        hardNumber("Second (feminine)", "Otrā", ["Otrais", "Otrie", "Otram", "Otrajā", "Otro"], `Otrā is feminine; compare masculine otrais. ${numberGenderTip}`),
        hardNumber("Third (masculine)", "Trešais", ["Trešā", "Trešie", "Trešam", "Trešajā", "Trešo"], `Trešais is masculine; feminine third is trešā. ${numberGenderTip}`),
        hardNumber("Third (feminine)", "Trešā", ["Trešais", "Trešie", "Trešam", "Trešajā", "Trešo"], `Trešā is feminine; compare masculine trešais. ${numberGenderTip}`),
        hardNumber("Fifth (feminine)", "Piektā", ["Piektais", "Piektie", "Piektam", "Piektajā", "Piekto"], `Piektā is feminine; compare masculine piektais. ${numberGenderTip}`),
        hardNumber("Tenth (feminine)", "Desmitā", ["Desmitais", "Desmitie", "Desmitam", "Desmitajā", "Desmito"], `Desmitā is feminine; compare masculine desmitais. ${numberGenderTip}`)
    ],
    4: [
        lvToEn("Pirmdiena", "Monday", ["Tuesday", "Wednesday", "Sunday"], "Pirmdiena is Monday; the weekday ends in -diena."),
        lvToEn("Otrdiena", "Tuesday", ["Monday", "Thursday", "Friday"], "Otrdiena is Tuesday; remember the long ī."),
        lvToEn("Trešdiena", "Wednesday", ["Tuesday", "Thursday", "Saturday"], "Trešdiena is Wednesday; š marks the Latvian sh sound."),
        lvToEn("Ceturtdiena", "Thursday", ["Tuesday", "Wednesday", "Friday"], "Ceturtdiena is Thursday; it begins with cetur- (four)."),
        lvToEn("Piektdiena", "Friday", ["Monday", "Thursday", "Saturday"], "Piektdiena is Friday; piekt- is related to five."),
        lvToEn("Sestdiena", "Saturday", ["Wednesday", "Friday", "Sunday"], "Sestdiena is Saturday; keep the consonant cluster st."),
        lvToEn("Svētdiena", "Sunday", ["Monday", "Thursday", "Saturday"], "Svētdiena is Sunday; it begins with long ē."),
        lvToEn("Diena", "Day", ["Week", "Month", "Night"], "Diena means day; nedēļa is a week."),
        lvToEn("Nedēļa", "Week", ["Day", "Month", "Year"], "Nedēļa means week and has a long ē."),
        lvToEn("Mēnesis", "Month", ["Week", "Day", "Year"], "Mēnesis is the noun for a month; note its ending -is."),
        lvToEn("Vakar", "Yesterday", ["Today", "Tomorrow", "Last week"], "Vakar means yesterday; today is šodien."),
        lvToEn("Aizvakar", "Day before yesterday", ["Yesterday", "Tomorrow", "Day after tomorrow"], "Aiz- points back: aizvakar is the day before yesterday."),
        lvToEn("Rītdien", "Tomorrow", ["Yesterday", "Today", "Day after tomorrow"], "Rītdien means tomorrow; rīt is the shorter everyday form."),
        lvToEn("Parīt", "Day after tomorrow", ["Yesterday", "Tomorrow", "Next week"], "Pa- extends rīt by one day: parīt is the day after tomorrow."),
        lvToEn("Nākamnedēļ", "Next week", ["Last week", "This week", "Next month"], "Nākam- means next; nākamnedēļ is written as one word."),
        lvToEn("Pagājušonedēļ", "Last week", ["Next week", "This week", "Last month"], "Pagājušo- points to the past; pagājušonedēļ means last week."),
        lvToEn("Nākammēnes", "Next month", ["Last month", "This month", "Next week"], "Nākam- means next; nākammēnes has one final s."),
        lvToEn("Pagājušomēnes", "Last month", ["Next month", "This month", "Last week"], "Pagājušo- means last; pagājušomēnes has one final s.")
    ],
    5: [
        lvToEn("Atnāc", "Come over", ["Wait a moment", "Be careful", "Rest"], "Atnāc is an informal singular invitation to come over."),
        lvToEn("Pagaidi", "Wait", ["Come here", "Hurry up", "Don't worry"], "Pagaidi is an informal request to wait a moment."),
        lvToEn("Uzmanīgi!", "Careful!", ["Right away!", "Come over!", "Rest!"], "Uzmanīgi! is a quick warning to be careful."),
        lvToEn("Steidzies!", "Hurry up!", ["Wait!", "Don't worry!", "Come here!"], "Steidzies! is an informal command meaning hurry up."),
        lvToEn("Atpūties / Neuztraucies", "Rest / Don't worry", ["Hurry up / be careful", "Wait / come here", "Eat / drink"], "Atpūties and neuztraucies mean rest and don't worry."),
        lvToEn("Tūlīt", "Right away / in a moment", ["Yesterday", "Next week", "Slowly"], "Tūlīt means right away or in just a moment."),
        lvToEn("Mīļā", "Dear / darling (feminine)", ["Friend (masculine)", "Mother", "Sister"], "Mīļā addresses a woman affectionately; its ending -ā is feminine."),
        lvToEn("Izsalcis (masculine) / Nogurusi (feminine)", "Hungry (masculine) / Tired (feminine)", ["Thirsty / sleepy", "Hungry (feminine) / tired (masculine)", "Cold / warm"], "Izsalcis is masculine; nogurusi is feminine. Match each ending to the person."),
        wordBank("Come here.", ["Nāc", "šurp."], ["Ej", "turp.", "prom."], "Šurp means toward the speaker; nāc is the informal come command."),
        wordBank("Where are you?", ["Kur", "tu", "esi?"], ["Kas", "viņš", "ir?"], "Kur asks where; tu esi means you are."),
        wordBank("I am cold.", ["Man", "salst."], ["Es", "karsts.", "sāp."], "Latvian says man salst, literally “it is cold to me.”"),
        wordBank("What happened?", ["Kas", "notika?"], ["Kur", "notiek?", "bija?"], "Kas notika? asks what happened; notika is past tense."),
        wordBank("Everything is fine.", ["Viss", "kārtībā."], ["Visi", "slikti.", "nav"], "Viss kārtībā is a common way to say everything is fine."),
        wordBank("Turn off the light.", ["Izslēdz", "gaismu."], ["Ieslēdz", "gaisma.", "durvis."], "Izslēdz means switch off; gaismu is the object form of light."),
        wordBank("I'm coming right now.", ["Es", "tūlīt", "nāku."], ["Tu", "vēlāk", "nāk."], "Es nāku means I am coming; tūlīt means right now."),
        wordBank("Do you want to eat?", ["Vai", "tu", "gribi", "ēst?"], ["gribu", "dzert?", "viņa"], "Vai introduces a yes-or-no question; gribi is “you want.”"),
        wordBank("Pass me that, please.", ["Padod", "man,", "lūdzu."], ["Paņem", "tev,", "paldies."], "Padod man is an informal request to pass something to me."),
        wordBank("See you at home.", ["Tiekamies", "mājās."], ["Tiešām", "māja.", "darbā."], "Tiekamies means see you; mājās means at home.")
    ],
    6: legacyTieredQuestions[3],
    7: legacyTieredQuestions[4],
    8: legacyTieredQuestions[5],
    9: legacyTieredQuestions[6],
    10: legacyTieredQuestions[7],
    11: legacyTieredQuestions[8],
    12: legacyTieredQuestions[9]
};
