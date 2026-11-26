/**
 * Free resources linked from ProjectKaro Instagram DMs (/resources/[slug]).
 * Plain facts only: no prices, no promises. Each resource maps to one
 * Instagram comment keyword so the DM can say "here is the full list" + link.
 */

export interface ResourceItem {
  title?: string;
  text: string;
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
];

export function getResource(slug: string): Resource | undefined {
  return RESOURCES.find((r) => r.slug === slug);
}
