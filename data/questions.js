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
        title: "Survival Phrases",
        description: "Practice useful phrases for clarification, shopping, and polite everyday interactions."
    },
    4: {
        title: "Life in Latvia",
        description: "Understand language for travel, healthcare, directions, and civic services."
    },
    5: {
        title: "Spelling Traps I",
        description: "Build spelling confidence with core greetings, numbers, colors, family, and food."
    },
    6: {
        title: "Spelling Traps II",
        description: "Practice accurate spelling for daily vocabulary, directions, and feelings."
    },
    7: {
        title: "Core Verbs & Cases",
        description: "Use common present-tense verbs and core locative, genitive, and accusative forms."
    },
    8: {
        title: "Adjectives & Grammar",
        description: "Practice adjective agreement, plurals, prepositions, and practical sentence grammar."
    },
    9: {
        title: "Sentence Builder",
        description: "Arrange Latvian word tiles into useful, grammatically accurate everyday sentences."
    },
    10: {
        title: "Numbers & Ordinals",
        description: "Master number words and masculine ordinal forms in challenging six-choice questions."
    }
};

const lvToEn = (target, correct, distractors) => ({
    prompt: "What does this Latvian word mean?",
    target,
    correct,
    options: [correct, ...distractors]
});

const phrase = (target, correct, distractors, tip) => ({
    prompt: "What does this Latvian phrase mean?",
    target,
    correct,
    options: [correct, ...distractors],
    tip
});

const spelling = (target, correct, distractors, prompt = "Select the correct Latvian spelling:") => ({
    prompt,
    target,
    correct,
    options: [correct, ...distractors]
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

const hardNumber = (target, correct, distractors, prompt = "Select the correct Latvian form:") => ({
    prompt,
    target,
    correct,
    options: [correct, ...distractors],
    isHard: true
});

const tieredQuestions = {
    1: [
        lvToEn("Sveiki", "Hello", ["Goodbye", "Good morning", "Good afternoon"]),
        lvToEn("Paldies", "Thank you", ["Please", "Sorry", "Goodbye"]),
        lvToEn("Lūdzu", "Please", ["Thank you", "Excuse me", "Goodbye"]),
        lvToEn("Labrīt", "Good morning", ["Good afternoon", "Good evening", "Good night"]),
        lvToEn("Labdien", "Good afternoon", ["Good morning", "Good evening", "Goodbye"]),
        lvToEn("Labvakar", "Good evening", ["Good morning", "Good afternoon", "Good night"]),
        lvToEn("Arlabunakti", "Good night", ["Good evening", "Good morning", "Good afternoon"]),
        lvToEn("Jā", "Yes", ["No", "Maybe", "Please"]),
        lvToEn("Nē", "No", ["Yes", "Maybe", "Please"]),
        lvToEn("Palīgā!", "Help!", ["Thank you!", "Goodbye!", "Excuse me!"]),
        lvToEn("Māte", "Mother", ["Father", "Sister", "Daughter"]),
        lvToEn("Tēvs", "Father", ["Mother", "Brother", "Son"]),
        lvToEn("Māja", "House", ["School", "Shop", "Station"]),
        lvToEn("Ūdens", "Water", ["Milk", "Bread", "Coffee"]),
        lvToEn("Maize", "Bread", ["Cheese", "Milk", "Soup"]),
        lvToEn("Piens", "Milk", ["Water", "Juice", "Bread"]),
        lvToEn("Veikals", "Shop", ["School", "Hospital", "Station"]),
        lvToEn("Pilsēta", "City", ["Village", "Country", "Street"])
    ],
    2: [
        lvToEn("Suns", "Dog", ["Cat", "Horse", "Rabbit"]),
        lvToEn("Kaķis", "Cat", ["Dog", "Mouse", "Bird"]),
        lvToEn("Putns", "Bird", ["Fish", "Cat", "Horse"]),
        lvToEn("Zirgs", "Horse", ["Cow", "Dog", "Sheep"]),
        lvToEn("Govs", "Cow", ["Horse", "Goat", "Pig"]),
        lvToEn("Lietus", "Rain", ["Snow", "Wind", "Sun"]),
        lvToEn("Sniegs", "Snow", ["Rain", "Cloud", "Fog"]),
        lvToEn("Vējš", "Wind", ["Rain", "Snow", "Thunder"]),
        lvToEn("Mākonis", "Cloud", ["Sky", "Storm", "Fog"]),
        lvToEn("Automašīna", "Car", ["Bus", "Train", "Bicycle"]),
        lvToEn("Autobuss", "Bus", ["Car", "Train", "Tram"]),
        lvToEn("Vilciens", "Train", ["Bus", "Tram", "Bicycle"]),
        lvToEn("Biļete", "Ticket", ["Map", "Platform", "Timetable"]),
        lvToEn("Tēja", "Tea", ["Coffee", "Soup", "Juice"]),
        lvToEn("Ābols", "Apple", ["Pear", "Bread", "Potato"]),
        lvToEn("Kartupeļi", "Potatoes", ["Carrots", "Apples", "Beans"]),
        lvToEn("Ārsts", "Doctor", ["Teacher", "Driver", "Shopkeeper"]),
        lvToEn("Skolotājs", "Teacher", ["Doctor", "Student", "Nurse"])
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
        spelling("Hello", "Sveiki", ["Sveķi", "Sveikī", "Sveikii"]),
        spelling("Thank you", "Paldies", ["Paldis", "Paldīs", "Paldie"]),
        spelling("Please", "Lūdzu", ["Ludzu", "Lūdzo", "Lutsu"]),
        spelling("Good afternoon", "Labdien", ["Labdienā", "Labdienu", "Labdienī"]),
        spelling("Good evening", "Labvakar", ["Labvakars", "Labvakarā", "Labvakaru"]),
        spelling("Good night", "Arlabunakti", ["Arlabnakt", "Labū nakti", "Arlabunaktī"]),
        spelling("Yes", "Jā", ["Ja", "Jâ", "Jāa"]),
        spelling("No", "Nē", ["Ne", "Nè", "Nēe"]),
        spelling("One", "Viens", ["Vienš", "Vienss", "Vienns"]),
        spelling("Two", "Divi", ["Divī", "Divis", "Divii"]),
        spelling("Three", "Trīs", ["Tris", "Trīss", "Trīs!"]),
        spelling("Four", "Četri", ["Cetri", "Četrī", "Četrii"]),
        spelling("Five", "Pieci", ["Piecī", "Piecis", "Piecii"]),
        spelling("Red", "Sarkans", ["Sarkāns", "Sarkanss", "Sarkanna"]),
        spelling("Blue", "Zils", ["Zīls", "Zilss", "Zilla"]),
        spelling("Green", "Zaļš", ["Zals", "Zaļšš", "Zaļē"]),
        spelling("Mother", "Māte", ["Mate", "Mātē", "Mātes"]),
        spelling("Bread", "Maize", ["Maīze", "Meize", "Maizes"])
    ],
    6: [
        spelling("Apple", "Ābols", ["Abols", "Ābuls", "Ābola"]),
        spelling("School", "Skola", ["Skōla", "Skolaa", "Skolu"]),
        spelling("Book", "Grāmata", ["Gramata", "Gramāta", "Grāmatu"]),
        spelling("Family", "Ģimene", ["Gimene", "Ģimenē", "Ģimenes"]),
        spelling("Dog", "Suns", ["Sunš", "Sūns", "Suņa"]),
        spelling("Cat", "Kaķis", ["Kakis", "Kaķīs", "Kaķa"]),
        spelling("Bird", "Putns", ["Putņs", "Pūtns", "Putna"]),
        spelling("Horse", "Zirgs", ["Zirgš", "Zīrgs", "Zirga"]),
        spelling("Monday", "Pirmdiena", ["Pirmdienā", "Pirmdienu", "Pirmdienas"]),
        spelling("Sunday", "Svētdiena", ["Svetdiena", "Svētdienā", "Svētdienu"]),
        spelling("Today", "Šodien", ["Sodien", "Šodienā", "Šodienu"]),
        spelling("Tomorrow", "Rīt", ["Rit", "Rīts", "Rītu"]),
        spelling("Left", "Pa kreisi", ["Pa kreisī", "Pa kreiso", "Pa kreisajai"]),
        spelling("Right", "Pa labi", ["Pa labī", "Pa labo", "Pa labajai"]),
        spelling("Straight ahead", "Taisni uz priekšu", ["Taisni uz prieksu", "Taisni uz priekšū", "Taisni uzz priekšu"]),
        spelling("Happy (masculine)", "Laimīgs", ["Laimes", "Laimigš", "Laimig"], "Select the correct Latvian form (masculine):"),
        spelling("Sad (masculine)", "Skumjš", ["Skumjs", "Skūmjš", "Skumš"], "Select the correct Latvian form (masculine):"),
        spelling("Angry (masculine)", "Dusmīgs", ["Dusmigs", "Dusmīgš", "Dusmīg"], "Select the correct Latvian form (masculine):")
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
    ],
    10: [
        hardNumber("Twelve", "Divpadsmit", ["Divdesmit", "Divsimt", "Divipadesmit", "Divi padsmiti", "Divi simti"], "Select the correct Latvian spelling:"),
        hardNumber("Twenty", "Divdesmit", ["Divpadsmit", "Divsimt", "Divi desmiti", "Divdesmits", "Divi simti"], "Select the correct Latvian spelling:"),
        hardNumber("Thirty", "Trīsdesmit", ["Trīspadsmit", "Trīssimt", "Trīs desmiti", "Trīsdesmits", "Trīs simti"], "Select the correct Latvian spelling:"),
        hardNumber("Fifty", "Piecdesmit", ["Piecpadsmit", "Piecsimt", "Pieci desmiti", "Piecdesmits", "Pieci simti"], "Select the correct Latvian spelling:"),
        hardNumber("Seventy", "Septiņdesmit", ["Septiņpadsmit", "Septiņsimt", "Septiņi desmiti", "Septiņdesmits", "Septiņi simti"], "Select the correct Latvian spelling:"),
        hardNumber("Ninety", "Deviņdesmit", ["Deviņpadsmit", "Deviņsimt", "Deviņi desmiti", "Deviņdesmits", "Deviņi simti"], "Select the correct Latvian spelling:"),
        hardNumber("One hundred", "Simts", ["Sims", "Simtts", "Simst", "Simmts", "Simtz"], "Select the correct Latvian spelling:"),
        hardNumber("Two hundred", "Divsimt", ["Divis simti", "Divdesmit", "Divpadsmit", "Divsimti", "Divi simts"], "Select the correct Latvian spelling:"),
        hardNumber("Five hundred", "Piecsimt", ["Piecii simti", "Piecdesmit", "Piecpadsmit", "Piecsimti", "Pieci simts"], "Select the correct Latvian spelling:"),
        hardNumber("One thousand", "Tūkstotis", ["Tūkstoši", "Tūkstoša", "Tūkstošu", "Tūkstošiem", "Tūkstotim"], "Select the correct Latvian spelling:"),
        hardNumber("First (masculine)", "Pirmais", ["Pirmā", "Pirmie", "Pirmam", "Pirmajā", "Pirmo"]),
        hardNumber("Second (masculine)", "Otrais", ["Otrā", "Otrie", "Otram", "Otrajā", "Otro"]),
        hardNumber("Third (masculine)", "Trešais", ["Trešā", "Trešie", "Trešam", "Trešajā", "Trešo"]),
        hardNumber("Fourth (masculine)", "Ceturtais", ["Ceturtā", "Ceturtie", "Ceturtam", "Ceturtajā", "Ceturto"]),
        hardNumber("Fifth (masculine)", "Piektais", ["Piektā", "Piektie", "Piektam", "Piektajā", "Piekto"]),
        hardNumber("Tenth (masculine)", "Desmitais", ["Desmitā", "Desmitie", "Desmitam", "Desmitajā", "Desmito"]),
        hardNumber("Twelfth (masculine)", "Divpadsmitais", ["Divdesmitais", "Divsimtais", "Divpadsmitā", "Divpadsmitie", "Divpadsmitam"]),
        hardNumber("Twentieth (masculine)", "Divdesmitais", ["Divpadsmitais", "Divsimtais", "Divdesmitā", "Divdesmitie", "Divdesmitam"])
    ]
};
