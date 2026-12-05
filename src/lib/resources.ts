/**
 * Free resources linked from ProjectKaro Instagram DMs (/resources/[slug]).
 * Plain facts only: no prices, no promises. Each resource maps to one
 * Instagram comment keyword so the DM can say "here is the full list" + link.
 */

export interface ResourceItem {
  title?: string;
  text: string;
  /** Exact commands, settings or links shown with a Copy button. */
  copy?: { label?: string; value: string }[];
  /** Optional outbound link. sponsored: true marks a referral link (rel="sponsored"). */
  link?: { label: string; href: string; sponsored?: boolean };
}

export interface ResourceSection {
  heading: string;
  intro?: string;
  items?: ResourceItem[];
}

export interface Resource {
  slug: string;
  keyword: string;
  audience: "Students" | "Business owners";
  title: string;
  description: string;
  intro: string;
  sections: ResourceSection[];
  closing: string;
  datePublished: string;
  dateLabel: string;
}

export const RESOURCES: Resource[] = [
  {
    slug: "viva-questions-major-project",
    keyword: "MAJOR",
    audience: "Students",
    title: "15 viva questions examiners ask on major projects",
    description:
      "The 15 viva questions examiners ask most on B.Tech major projects, with a short hint on how to answer each one without freezing.",
    intro:
      "Examiners rarely ask anything exotic. They ask the same fifteen questions in different words. Practise each one out loud for a minute, and understand the answer instead of memorising it.",
    sections: [
      {
        heading: "The 15 questions",
        items: [
          { title: "1. Why did you choose this problem? Who faces it?", text: "Name a real person or group who has the problem, and one concrete moment where you saw it." },
          { title: "2. What already exists, and what is different in yours?", text: "Mention two existing tools honestly, then say the one thing yours does differently." },
          { title: "3. Why this algorithm or framework and not another?", text: "Give the reason in terms of your data or your users, then name one alternative you considered." },
          { title: "4. Explain your architecture diagram in one minute.", text: "Follow the data: where it comes in, where it is processed, where it is stored, where the user sees it." },
          { title: "5. Walk me through this module: what goes in, what comes out?", text: "Pick the module you wrote yourself. State the input, the steps, and the output with one example." },
          { title: "6. Explain this line of code.", text: "Read it slowly, say what each name means, then say what would break if the line were removed." },
          { title: "7. Where does your data come from? How did you clean it?", text: "Name the source, the size, and two cleaning steps you actually did." },
          { title: "8. How did you test it? Show one test case that failed first.", text: "Keep one real failure and its fix ready. It proves you tested for real." },
          { title: "9. What is your accuracy or performance, and how did you measure it?", text: "Give the metric, the test set, and why that metric suits your problem." },
          { title: "10. What happens if the input is wrong or empty?", text: "Show where your code validates input and what message the user sees." },
          { title: "11. What are the limitations of your project?", text: "State two honestly. Examiners trust students who know their limits." },
          { title: "12. What did each team member build?", text: "Be specific about your own part and be fair about others." },
          { title: "13. How would you scale this to 10,000 users?", text: "Talk about the first bottleneck (database, server, or model) and how you would relieve it." },
          { title: "14. What would you add with three more months?", text: "One feature tied to a real user need, not a buzzword." },
          { title: "15. What did you learn that was not in your syllabus?", text: "Name one tool or concept and where you used it in the project." },
        ],
      },
    ],
    closing:
      "The rule behind every answer: understand, do not memorise. If you can explain your project line by line, no question is a surprise.",
    datePublished: "2026-11-27",
    dateLabel: "November 27, 2026",
  },
  {
    slug: "final-year-project-ideas-real-problems",
    keyword: "IDEAS",
    audience: "Students",
    title: "10 final year project ideas that solve real problems",
    description:
      "Ten final year project ideas built around real campus problems, so you have real users to test with and a real story to tell in your viva.",
    intro:
      "Twenty students in a batch building a Student Management System is why interviewers stop listening. A real problem gives you real users, real feedback, and a story you can explain with confidence.",
    sections: [
      {
        heading: "Ten ideas to start from",
        items: [
          { title: "Hostel mess feedback app", text: "Daily rating for lunch and dinner, with a weekly report for the mess committee." },
          { title: "College bus timing tracker", text: "Students see when the bus will actually arrive." },
          { title: "Lost and found for campus", text: "Post a photo of a lost item and get matches." },
          { title: "Canteen queue token", text: "Take a token online and skip standing in the line." },
          { title: "Lab slot booking", text: "Book free lab time instead of waiting at the door." },
          { title: "Notes sharing by subject", text: "Seniors share notes, organised by subject with tags." },
          { title: "Attendance shortage alert", text: "A warning when a student is close to 75 percent." },
          { title: "Local shop stock checker", text: "See whether an item is in stock at a nearby shop before walking there." },
          { title: "Hostel complaint tracker", text: "Raise a complaint and watch its status change." },
          { title: "Placement prep tracker", text: "Log what you practised each day and see your progress." },
        ],
      },
      {
        heading: "How to turn an idea into a strong viva story",
        items: [
          { text: "Pick one idea and put ten real students in front of it as users." },
          { text: "Collect their feedback and change the project because of it." },
          { text: "In the viva, tell that story: the problem, the users, what you changed, and what you would do next." },
        ],
      },
    ],
    closing:
      "Examiners remember the student who can explain why something was built and who used it.",
    datePublished: "2026-11-27",
    dateLabel: "November 27, 2026",
  },
  {
    slug: "ai-prompts-for-your-project",
    keyword: "PROMPT",
    audience: "Students",
    title: "3 AI prompts to understand your project (not copy it)",
    description:
      "Three prompts that use AI as a teacher for your final year project: get an idea, understand the architecture, and practise viva questions.",
    intro:
      "Asking AI to make your project means you will be caught in the viva. Asking AI to teach you means you walk in understanding every part. Replace the blanks in brackets with your own details.",
    sections: [
      {
        heading: "The three prompts",
        items: [
          { title: "1. Get an idea", text: "I am a [branch] student. Give me a final year project idea for [problem]. Give me 3 options. For each, say who the real user is and what I would build." },
          { title: "2. Understand it", text: "Explain this project architecture in simple words. For every block, tell me what it does, how data moves, and why this technology was used." },
          { title: "3. Practise the viva", text: "I am going to my project viva. Ask me 10 questions, one at a time. After each of my answers, give me feedback." },
        ],
      },
    ],
    closing:
      "Do not copy the answers. Read them, close the tab, and explain them back in your own words. If you cannot, ask the AI to explain again.",
    datePublished: "2026-11-27",
    dateLabel: "November 27, 2026",
  },
  {
    slug: "google-maps-ranking-checklist",
    keyword: "MAPS",
    audience: "Business owners",
    title: "How your shop shows up on Google Maps: a 10-minute checklist",
    description:
      "Google decides local results mainly on relevance, distance, and prominence. Here is what each one means for your shop and what to check today.",
    intro:
      "When a customer searches \"saree shop near me\", Google looks mainly at three things: relevance, distance, and prominence. Google also says you cannot pay for a better local ranking. These three are in your hands.",
    sections: [
      {
        heading: "1. Relevance: does your profile match the search?",
        items: [
          { text: "Open your Google Business Profile and check the main category. A saree shop should choose a saree shop category, not a vague one." },
          { text: "Fill in services and the description with the words your customers actually search." },
        ],
      },
      {
        heading: "2. Distance: is your pin in the right place?",
        items: [
          { text: "You cannot move your shop, but you control the pin. Open Google Maps and check that it sits on your exact entrance." },
          { text: "If it is wrong, request an edit to the location from your profile." },
        ],
      },
      {
        heading: "3. Prominence: how well known are you?",
        items: [
          { text: "Google counts review count and rating, and also what it knows about you from across the web, such as links, articles, and directories." },
          { text: "This week, ask your last five customers for a review, and reply to every review you receive." },
          { text: "Add recent photos of your shop and your work." },
        ],
      },
    ],
    closing:
      "Check the three items today. Menu names inside Google Business Profile can change, so open your own profile first.",
    datePublished: "2026-11-27",
    dateLabel: "November 27, 2026",
  },
  {
    slug: "wedding-season-google-business-profile",
    keyword: "WEDDING",
    audience: "Business owners",
    title: "Wedding season: get your shop ready on Google in 5 steps",
    description:
      "Families search Google before they shop. Five steps to claim and complete your Google Business Profile before wedding season.",
    intro:
      "When wedding season starts, a bride's family searches on Google first. If your shop does not show up, the booking goes to another shop. Here are the steps to be ready.",
    sections: [
      {
        heading: "The five steps",
        items: [
          { title: "1. Find or claim your profile", text: "Search your shop name on Google. If a profile exists, choose Claim this business. If not, add a new profile at business.google.com." },
          { title: "2. Add the basics", text: "Shop name, category, address, and phone number." },
          { title: "3. Verify", text: "Google shows the verification options for your business (a code, a call, or a video). Follow what appears on your screen." },
          { title: "4. Complete the profile", text: "Add timings, photos of the shop or your work, and your phone number." },
          { title: "5. Ask for reviews", text: "Use the Get more reviews option in your profile (on a laptop you also get a QR code). Do not offer gifts for reviews, because Google does not allow it." },
        ],
      },
    ],
    closing:
      "Verification options and menu names can change, so open your own Business Profile and follow what it shows.",
    datePublished: "2026-11-27",
    dateLabel: "November 27, 2026",
  },
  {
    slug: "five-project-ideas-with-viva-questions",
    keyword: "PROJECT",
    audience: "Students",
    title: "5 project ideas with the viva questions for each",
    description:
      "Five final year project ideas (face recognition attendance, IoT heart-rate monitor, RAG chatbot, smart parking, fake news detector) with five viva questions each.",
    intro:
      "Pick the project you can explain line by line. Below are five common ideas, each with the five viva questions an examiner is likely to ask.",
    sections: [
      {
        heading: "1. Face recognition attendance (OpenCV, Python, SQL)",
        items: [
          { text: "How does your model detect a face, and how does it recognise whose face it is?" },
          { text: "What happens with bad lighting, or two students who look alike?" },
          { text: "How do you stop someone marking attendance with a photo of a friend?" },
          { text: "How is attendance stored, and what does your table schema look like?" },
          { text: "What accuracy did you get, and how did you measure it?" },
        ],
      },
      {
        heading: "2. IoT heart-rate monitor (sensor, ESP32, cloud dashboard)",
        items: [
          { text: "How does the sensor measure heart rate?" },
          { text: "Why ESP32 and not Arduino Uno?" },
          { text: "Which protocol sends data to the cloud, and why?" },
          { text: "How do you filter noise and motion in the signal?" },
          { text: "What happens when Wi-Fi drops?" },
        ],
      },
      {
        heading: "3. AI chatbot on college notes (RAG, LLMs, vector database)",
        items: [
          { text: "What is RAG, and why not just ask the LLM directly?" },
          { text: "How are your PDFs split into chunks, and why that chunk size?" },
          { text: "What are embeddings, and which vector database did you use?" },
          { text: "How do you stop the bot from making up answers?" },
          { text: "How do you show which page an answer came from?" },
        ],
      },
      {
        heading: "4. Smart parking system (Arduino, ultrasonic sensors, mobile app)",
        items: [
          { text: "How does an ultrasonic sensor measure distance?" },
          { text: "How do you tell a parked car from a person walking past?" },
          { text: "How does slot status reach the app in real time?" },
          { text: "What is the power supply plan for a real parking lot?" },
          { text: "How would you scale from 6 slots to 600?" },
        ],
      },
      {
        heading: "5. Fake news detector (ML, NLP, Python)",
        items: [
          { text: "Which dataset did you use, and is it balanced?" },
          { text: "How is text turned into numbers?" },
          { text: "Why that model (Logistic Regression, LSTM, or BERT)?" },
          { text: "Precision versus recall: which matters more here, and why?" },
          { text: "How does it handle news topics it has never seen?" },
        ],
      },
    ],
    closing:
      "Whichever you choose, build it yourself and be able to explain every part. That is what a viva tests.",
    datePublished: "2026-11-27",
    dateLabel: "November 27, 2026",
  },
  {
    slug: "website-5-second-test",
    keyword: "TEST",
    audience: "Business owners",
    title: "The 5-second website test: 6 checks for your shop's site",
    description:
      "Open your website on a phone and ask a stranger six questions. If it fails two or more, customers are pressing back.",
    intro:
      "Open your site on a phone, not a laptop, and hand it to someone who does not know your business. Give them five seconds, then ask these six questions.",
    sections: [
      {
        heading: "The 6 checks",
        items: [
          { title: "1. What do you sell?", text: "The first screen should say it in plain words, not \"Welcome to our website\"." },
          { title: "2. Where are you?", text: "Put the area name in the headline, with a map or directions link." },
          { title: "3. How do I contact you?", text: "A Call or WhatsApp button that stays on screen while the visitor scrolls." },
          { title: "4. Can I see the prices?", text: "Prices or a price range visible without searching, even if it is only \"starting from\"." },
          { title: "5. Is it fast?", text: "It should open in under 3 seconds on mobile data. Test it on your own phone away from Wi-Fi." },
          { title: "6. Is there proof?", text: "Real photos of your shop and your work, plus Google reviews, not stock images." },
        ],
      },
    ],
    closing:
      "If your site fails two or more, visitors are pressing back before they see anything. Fix the first failed check first.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
  {
    slug: "whatsapp-business-5-features",
    keyword: "WHATSAPP",
    audience: "Business owners",
    title: "WhatsApp Business: 5 features to set up this week",
    description:
      "Greeting message, away message, quick replies, catalog and labels: where each one is in the WhatsApp Business app and what to put in it.",
    intro:
      "These five features are all inside the free WhatsApp Business app. Open Settings, then Business tools, and set them up in this order. Menu names can change with app updates, so look for the closest match on your screen.",
    sections: [
      {
        heading: "The 5 features",
        items: [
          { title: "1. Greeting message", text: "Business tools, Greeting message, switch on. Add your menu or services and your timings." },
          { title: "2. Away message", text: "Business tools, Away message, choose \"Outside of business hours\". Tell people when you are back and how to order." },
          { title: "3. Quick replies", text: "Business tools, Quick replies. Add shortcuts such as /price, /location and /timings. Type / in any chat to send one." },
          { title: "4. Catalog", text: "Business tools, Catalog. Add each product with a photo, a price and a short description." },
          { title: "5. Labels", text: "Long-press any chat, choose Label, and use tags such as New order, Paid and Pending. Filter by label every evening." },
        ],
      },
      {
        heading: "Bonus: your click-to-chat link",
        items: [
          { text: "Your link is wa.me/91 followed by your 10-digit number. Put it on your website, your bills and your Instagram bio." },
        ],
      },
    ],
    closing:
      "Set up one feature a day and you are done by Friday. The greeting and quick replies save the most time.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
  {
    slug: "website-checklist-for-shops",
    keyword: "WEBSITE",
    audience: "Business owners",
    title: "7 things your shop's website must have",
    description:
      "A 7-point checklist for a local business website, from the 3-second phone load to the enquiry form that lands in your WhatsApp.",
    intro:
      "A website for a local shop does not need to be fancy. It needs these seven things. Count how many your site has today.",
    sections: [
      {
        heading: "The 7 things",
        items: [
          { title: "1. Opens in 3 seconds on a phone", text: "Most customers will visit from mobile data. Slow sites lose the visit." },
          { title: "2. Says what you do and where, at the top", text: "One line: what you sell and in which area." },
          { title: "3. One-tap Call or WhatsApp", text: "A button, not a number to copy." },
          { title: "4. Google Maps location and timings", text: "So a new customer can find you and knows when you are open." },
          { title: "5. Real photos", text: "Your shop, your products, your work. Not stock pictures." },
          { title: "6. Reviews", text: "Show a few real Google reviews so new customers can trust you." },
          { title: "7. An enquiry form that goes to your WhatsApp", text: "Late-night enquiries then reach you without anyone having to check an email." },
        ],
      },
      {
        heading: "See what this looks like",
        intro: "Three sample sites we built for local businesses:",
        items: [
          { title: "Restaurant", text: "projectkaro.com/demos/restaurant" },
          { title: "Salon", text: "projectkaro.com/demos/salon" },
          { title: "Clinic", text: "projectkaro.com/demos/dental-clinic" },
        ],
      },
    ],
    closing:
      "Count your ticks. Fewer than five means customers are likely choosing a competitor whose site answers these questions faster.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
  {
    slug: "review-prep-ai-prompt-pack",
    keyword: "REVIEW",
    audience: "Students",
    title: "Finish your project review prep in 30 minutes: 3 AI prompts",
    description:
      "Three prompts: an abstract outline, an architecture diagram in Mermaid, and a mock viva. Each one helps you understand your project instead of copying.",
    intro:
      "Replace the [brackets] with your own project details. Use the AI to get a draft or to practise, then rewrite it in your own words. Your guide can tell when it is copied.",
    sections: [
      {
        heading: "1. Abstract outline (about 10 minutes)",
        items: [
          { text: "My final-year project is [title]. It uses [tech]. Give me a 5-heading OUTLINE for my abstract: problem, existing system, proposed system, tools, expected result. One line per heading. Do not write the abstract for me. Ask me 3 questions if anything about my project is unclear." },
          { text: "Then write each heading in your own words." },
        ],
      },
      {
        heading: "2. Architecture diagram (about 2 minutes)",
        items: [
          { text: "Give the architecture of my project [title] as Mermaid flowchart code. Show every module from input to output, plus the database. Use short labels." },
          { text: "Paste the code at mermaid.live and export it as a PNG for your PPT. Make sure you can explain every arrow." },
        ],
      },
      {
        heading: "3. Mock viva (about 18 minutes)",
        items: [
          { text: "Act as my external examiner for my final-year project [title], built with [tech]. Ask me 10 questions about my code and design, one at a time. Wait for my answer. After each answer, tell me what was missing. Start easy and get harder." },
          { text: "Answer out loud, not by typing. Every question you get stuck on goes on tonight's study list." },
        ],
      },
    ],
    closing:
      "The goal is to understand your own project. If you can explain every block and every line, the review is easy.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
  {
    slug: "project-report-chapters-template",
    keyword: "REPORT",
    audience: "Students",
    title: "Project report: the 8 chapters and how long each should be",
    description:
      "A chapter-by-chapter template for a final year project report, with approximate page counts and what goes in each chapter.",
    intro:
      "Page counts below are a guide. Check your college's format first, then use this order.",
    sections: [
      {
        heading: "The 8 chapters",
        items: [
          { title: "1. Abstract (half a page)", text: "Problem, method, result, impact. 150 to 250 words." },
          { title: "2. Introduction (3 to 4 pages)", text: "Background, problem statement, objectives, scope." },
          { title: "3. Literature survey (5 to 7 pages)", text: "8 to 12 papers, a comparison table, and the gap your project fills." },
          { title: "4. System design (5 to 8 pages)", text: "Architecture diagram, module list, data flow or UML, and why this design." },
          { title: "5. Implementation (8 to 12 pages)", text: "Tools and versions, each module with its key code, and the setup steps." },
          { title: "6. Results (5 to 8 pages)", text: "Screenshots, results tables, one baseline comparison, and what the numbers mean." },
          { title: "7. Conclusion and future scope (1 to 2 pages)", text: "What worked, two honest limitations, and next steps." },
          { title: "8. References", text: "One style (IEEE is common), numbered in the order you cite them." },
        ],
      },
      {
        heading: "Before you submit",
        items: [
          { text: "Add page numbers, a list of figures and tables, and make sure every figure is referred to in the text." },
        ],
      },
    ],
    closing:
      "Write the abstract last, even though it comes first. It is easiest once the results chapter is done.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
  {
    slug: "abstract-fill-in-template",
    keyword: "ABSTRACT",
    audience: "Students",
    title: "Write your abstract in 4 lines: a fill-in-the-blanks template",
    description:
      "A four-sentence abstract template (problem, method, result, impact) with the rules examiners expect.",
    intro:
      "A good abstract is four sentences. Fill in the blanks with your own project details.",
    sections: [
      {
        heading: "The 4 lines",
        items: [
          { title: "1. Problem", text: "[Who] face [problem] because [cause], which leads to [cost or risk]." },
          { title: "2. Method", text: "This project builds [what] using [algorithm or stack] on [data or hardware]." },
          { title: "3. Result", text: "It achieves [one number: accuracy, time or cost] on [test set or trial]." },
          { title: "4. Impact", text: "This helps [who] to [benefit]. Future work includes [next step]." },
        ],
      },
      {
        heading: "Rules",
        items: [
          { text: "Keep it between 150 and 250 words." },
          { text: "No citations in the abstract." },
          { text: "Expand every abbreviation the first time." },
          { text: "Use only numbers you can show in your results chapter." },
        ],
      },
    ],
    closing:
      "Write it after your results are ready, then read it aloud once. If it sounds like a different project, fix the abstract, not the project.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
  {
    slug: "choosing-an-ieee-base-paper",
    keyword: "IEEE",
    audience: "Students",
    title: "Choosing an IEEE base paper: 8 checks before you commit",
    description:
      "Eight quick checks (dataset, code, compute, metrics, baseline, date, explainability, scope) to decide whether a base paper is a safe pick.",
    intro:
      "Many students lock a base paper and discover in week three that they cannot reproduce it. Run these eight checks first.",
    sections: [
      {
        heading: "The 8 checks",
        items: [
          { title: "1. Dataset", text: "Is the dataset public and downloadable today?" },
          { title: "2. Code", text: "Is there reference code, or clear pseudo-code and hyperparameters?" },
          { title: "3. Compute", text: "Can your laptop or free Colab run it?" },
          { title: "4. Metrics", text: "Are the metrics clear enough to compare your numbers with theirs?" },
          { title: "5. Baseline", text: "Is there a simple baseline you can implement for a comparison table?" },
          { title: "6. Date", text: "Was it published in the last 3 to 4 years?" },
          { title: "7. Explainable", text: "Can you explain the core idea in two minutes without the paper?" },
          { title: "8. Scope", text: "Does the scope fit the weeks you actually have?" },
        ],
      },
    ],
    closing:
      "Three or more \"no\" answers? Pick another paper. A smaller paper you fully understand beats a famous one you cannot reproduce.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
  {
    slug: "esp32-iot-project-parts-lists",
    keyword: "SENSOR",
    audience: "Students",
    title: "3 ESP32 IoT projects: parts lists and block diagrams",
    description:
      "Parts and block diagrams for a smart irrigation system, a fall detector and a gas leak guard, all on ESP32.",
    intro:
      "Three beginner-friendly IoT projects. Each has a parts list and a one-line block diagram. Always check part ratings against your own datasheets.",
    sections: [
      {
        heading: "1. Smart irrigation",
        items: [
          { title: "Parts", text: "ESP32 DevKit, capacitive soil moisture sensor, 1-channel 5V relay module, mini submersible pump (3 to 6V) with silicone tube, small water tank, separate 5V supply for the pump, breadboard and jumper wires." },
          { title: "Block diagram", text: "Soil sensor to ESP32 (moisture below your threshold?) to relay to pump ON. ESP32 over Wi-Fi to a phone alert (Telegram bot or Blynk)." },
        ],
      },
      {
        heading: "2. Fall detector (wrist band)",
        items: [
          { title: "Parts", text: "ESP32 (or a small ESP32-C3 board), MPU6050 accelerometer and gyro, buzzer, push button to cancel a false alarm, 3.7V Li-ion battery with TP4056 charger, NEO-6M GPS module (or SIM800L GSM if there is no Wi-Fi)." },
          { title: "Block diagram", text: "MPU6050 to ESP32 (sudden spike, then no movement?) to buzzer with a 10-second cancel window. If not cancelled, Wi-Fi or GSM sends a message to family with the GPS location." },
        ],
      },
      {
        heading: "3. Gas leak guard",
        items: [
          { title: "Parts", text: "ESP32, MQ-6 (LPG) or MQ-2 gas sensor, buzzer and red LED, 2-channel relay module (exhaust fan and valve), SG90 servo to turn a valve knob for the demo (or a 12V gas solenoid valve), 12V adapter for the fan and valve." },
          { title: "Block diagram", text: "MQ sensor to ESP32 (gas above threshold?) to buzzer ON, fan ON and valve shut. ESP32 over Wi-Fi or GSM sends a call or message for help." },
          { title: "Safety", text: "For the demo, test with the gas from an unlit lighter near the sensor. Never test with a real cylinder." },
        ],
      },
    ],
    closing:
      "Viva tip: be ready to say why you chose each sensor, what threshold you used, and what happens if Wi-Fi drops.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
  {
    slug: "github-student-developer-pack",
    keyword: "PACK",
    audience: "Students",
    title: "How to get the GitHub Student Developer Pack",
    description:
      "Step-by-step: create a GitHub account, apply for student benefits, and claim free tools such as a .me domain, Copilot Student and JetBrains.",
    intro:
      "The pack gives verified students free access to developer tools. Offers change, so confirm each one on the official page before you plan around it.",
    sections: [
      {
        heading: "How to apply",
        items: [
          { title: "1. Make a GitHub account", text: "Use your college email if you have one." },
          { title: "2. Open the benefits page", text: "github.com/settings/education/benefits" },
          { title: "3. Choose Student", text: "Add your school and upload your college ID or a proof of enrolment." },
          { title: "4. Wait for approval", text: "Then open education.github.com/pack and claim the offers." },
        ],
      },
      {
        heading: "Good ones to start with",
        items: [
          { title: "Namecheap", text: "A .me domain for one year. Use it for a portfolio at yourname.me." },
          { title: "GitHub Copilot Student", text: "Available to verified students." },
          { title: "JetBrains", text: "IntelliJ, PyCharm and other IDEs, renewed every year while you are a student." },
        ],
      },
      {
        heading: "Free portfolio idea",
        items: [
          { text: "Point the free .me domain at a GitHub Pages site and you have a portfolio recruiters can open from your resume." },
        ],
      },
    ],
    closing:
      "Facts checked on education.github.com on 17 November 2026. The benefits can change, so read each offer on the pack page.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
  {
    slug: "host-your-project-free",
    keyword: "HOST",
    audience: "Students",
    title: "Host your college project free: GitHub Pages, Vercel and Render",
    description:
      "Which free platform fits your project, the exact clicks for GitHub Pages, Vercel and Render, the Render free-tier traps and how to avoid them.",
    intro:
      "Examiners often can't open a zip file, or don't have your setup to run it. A live link opens on any phone in one tap. Here is how to put your project online for free, step by step, and the small print that catches students on review day.",
    sections: [
      {
        heading: "First, pick the right platform",
        intro: "Look at what your project is made of. That decides where it goes.",
        items: [
          { title: "Only HTML, CSS and JavaScript", text: "Use GitHub Pages. It serves files only, so it can't run Python, PHP, Node or a database." },
          { title: "React, Vite or Next.js", text: "Use Vercel. It builds the project for you and gives you a vercel.app link." },
          { title: "A backend with a database (Node, Express, Python, Flask, Django)", text: "Use Render. It has a free tier for web services, but read the three traps below before your review." },
        ],
      },
      {
        heading: "GitHub Pages (static sites)",
        intro: "Your code must already be in a public GitHub repository, with index.html in the top folder.",
        items: [
          { title: "1. Open your repository and click Settings", text: "Settings is in the bar at the top of the repository." },
          { title: "2. Click Pages in the left menu", text: "It is under Code and automation." },
          { title: "3. Choose the branch and click Save", text: "Under Build and deployment, keep Source as Deploy from a branch. Under Branch, select main and the / (root) folder, then click Save." },
          { title: "4. Wait about a minute", text: "Refresh the page. Your link appears at the top: username.github.io/repository-name." },
          { title: "Page shows 404?", text: "Check that the file is named index.html (lowercase) and sits in the top folder, not inside another folder. File names on GitHub Pages are case-sensitive, so Logo.PNG and logo.png are different files." },
        ],
      },
      {
        heading: "Vercel (React and Next.js)",
        items: [
          { title: "1. Sign in to vercel.com with GitHub", text: "Signing in with GitHub lets Vercel see your repositories.", copy: [{ value: "https://vercel.com/new" }] },
          { title: "2. Add New, then Project", text: "Pick your repository from the list, or paste the GitHub repository link." },
          { title: "3. Click Deploy", text: "Vercel detects React, Vite or Next.js by itself. Leave the defaults unless your project lives in a sub-folder; then set Root Directory to that folder." },
          { title: "4. Copy your link", text: "In under a minute you get project-name.vercel.app. Every new push to GitHub updates it automatically." },
          { title: "Using API keys?", text: "Never push your .env file. Add each key in Project Settings, Environment Variables, then redeploy." },
        ],
      },
      {
        heading: "Render (backend and database)",
        items: [
          { title: "1. New, then Web Service", text: "Connect GitHub, or paste the link of a public repository.", copy: [{ value: "https://dashboard.render.com/web/new" }] },
          { title: "2. Set the build command", text: "Use the one that matches your project.", copy: [{ label: "Node", value: "npm install" }, { label: "Python", value: "pip install -r requirements.txt" }] },
          { title: "3. Set the start command", text: "Use the one that matches your project. For Python, add gunicorn to requirements.txt first. In the Django command, replace yourproject with your project folder name.", copy: [{ label: "Node", value: "npm start" }, { label: "Flask", value: "gunicorn app:app" }, { label: "Django", value: "gunicorn yourproject.wsgi" }] },
          { title: "4. Choose the Free instance type, then Deploy Web Service", text: "Make sure Free is selected, not a paid plan. Watch the logs; when they say your service is live, the onrender.com link at the top works." },
          { title: "Deploy fails with a port error?", text: "Render tells your app which port to use through the PORT environment variable. In Node, listen on it like this; in Flask or Django, gunicorn handles it.", copy: [{ value: "app.listen(process.env.PORT || 3000);" }] },
        ],
      },
      {
        heading: "The three Render free-tier traps",
        items: [
          { title: "Trap 1: it falls asleep", text: "If nobody opens your site for 15 minutes, a free service spins down. The next visitor waits while it wakes up, which can take up to about a minute. Fix: open your link two minutes before your viva, not in front of the examiner." },
          { title: "Trap 2: SQLite and saved files get wiped", text: "A free service's disk is temporary. Anything saved to a local file or a SQLite database is lost when the service sleeps, restarts or redeploys. Fix: store data in a real hosted database instead of a local file." },
          { title: "Trap 3: free Postgres expires after 30 days", text: "Render's free Postgres database expires 30 days after you create it. Fix: create it close to your review date, or use a hosted database with a free plan that does not expire, such as MongoDB Atlas or Neon. Check their current free limits before you choose." },
        ],
      },
      {
        heading: "Optional: your own domain",
        intro: "A free github.io, vercel.app or onrender.com link is fine for a review. A domain like yourname.com looks better on a resume and stays yours after college.",
        items: [
          { title: "Free first", text: "The GitHub Student Developer Pack includes a free .me domain for one year. Our guide shows how to claim it.", link: { label: "How to get the Student Developer Pack", href: "/resources/github-student-developer-pack" } },
          { title: "Or buy one", text: "We use Hostinger for domains. This is our referral link: we may get a small credit if you buy through it, at no extra cost to you. Compare prices before you buy.", link: { label: "Get a domain on Hostinger", href: "https://www.hostinger.com/in?REFERRALCODE=X1YAKSHAYK8Y", sponsored: true } },
          { title: "Connect it", text: "On GitHub Pages: Settings, Pages, Custom domain. On Vercel: Project Settings, Domains. On Render: your service's Settings, Custom Domains. Each one shows the DNS records to add at your domain provider. Changes can take a few hours to work." },
        ],
      },
      {
        heading: "Use your link everywhere",
        items: [
          { text: "Put the live link on page one of your project report, next to the title.", copy: [{ label: "Line for your report", value: "Live demo: https://your-link-here" }] },
          { text: "Add it to your resume and your GitHub repository's About box." },
          { text: "Keep a QR code of the link on your presentation's first slide, so the panel can open it on their phones." },
        ],
      },
    ],
    closing:
      "Facts checked against the official GitHub Pages, Vercel and Render documentation on 5 December 2026. Free plans change, so confirm the limits on each platform before your review.",
    datePublished: "2026-12-05",
    dateLabel: "December 5, 2026",
  },
];

export function getResource(slug: string): Resource | undefined {
  return RESOURCES.find((r) => r.slug === slug);
}
