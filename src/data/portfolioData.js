export const PROFILE_INFO = {
  initials: "AK",
  name: "Amal Krishna D N",
  nameLines: ["Amal", "Krishna", "D N"],
  role: "Full Stack Developer",
  location: "India",
  status: "Available",
  education: "B.Tech Computer Science",
  interest: "AI · Automation · Web Dev",
  focus: "Web Dev",
  heroDescription:
    "I build responsive and user-friendly web applications using JavaScript, React, Node.js and MongoDB. I enjoy turning ideas into functional, modern web experiences.",
  bioParagraphs: [
    "I'm a Computer Science and Engineering graduate with a strong interest in web development and modern technologies. I enjoy building responsive and interactive web applications.",
    "I work with technologies such as HTML, CSS, JavaScript, React, Node.js and MongoDB. I also have an interest in artificial intelligence and automation.",
    "My goal is to continuously improve my technical skills and build useful applications that solve real-world problems.",
  ],
  stackBar: "NODE.JS · REACT · MONGODB",
  versionTag: "PORTFOLIO v2.0",
  fileLabel: "AMAL_KRISHNA_DN.JPG",
  yearLabel: "FULL STACK — 2026",
  email: "amalkrish.dev.work@gmail.com",
  github: "https://github.com/amalkrishnadn",
  githubDisplay: "github.com/amalkrishnadn",
  linkedin: "https://www.linkedin.com/in/amal-krishna-dn",
  linkedinDisplay: "linkedin.com/in/amal-krishna-dn",
};

export const JOURNEY_MILESTONES = [
  {
    code: "EDU · 01",
    title: "B.Tech in Computer Science & Engineering",
    subtitle: "Academic Foundation",
    description:
      "Completed undergraduate engineering studies in Computer Science, building core problem-solving skills in algorithms, software systems, and modern web technologies.",
    tags: ["Computer Science", "Engineering", "Problem Solving"],
  },
  {
    code: "DEV · 02",
    title: "Full Stack Web Development",
    subtitle: "Core Engineering Focus",
    description:
      "Designing and building responsive full-stack applications with React, JavaScript, Node.js, Express.js, REST APIs, MongoDB, and Supabase.",
    tags: ["React", "Node.js", "MongoDB", "REST API"],
  },
  {
    code: "EXP · 03",
    title: "AI, Automation & Real-World Builds",
    subtitle: "Continuous Exploration",
    description:
      "Integrating AI workflows and modern frontend craftsmanship into practical web applications such as RecLogix and interactive API-driven tools.",
    tags: ["AI Integration", "Automation", "Next.js", "Supabase"],
  },
];

export const SKILL_CATEGORIES = [
  {
    num: "01",
    title: "Frontend",
    summary: "Interactive UI architecture, responsive design & modern component systems",
    skills: [
      { name: "HTML", accent: false },
      { name: "CSS", accent: false },
      { name: "JavaScript", accent: false },
      { name: "React", accent: true },
      { name: "Bootstrap", accent: false },
      { name: "Tailwind CSS", accent: false },
    ],
  },
  {
    num: "02",
    title: "Backend",
    summary: "Scalable server APIs, routing & structured data operations",
    skills: [
      { name: "Node.js", accent: true },
      { name: "Express.js", accent: false },
      { name: "REST API", accent: false },
      { name: "CRUD", accent: false },
    ],
  },
  {
    num: "03",
    title: "Database",
    summary: "Document & relational persistence for modern web apps",
    skills: [
      { name: "MongoDB", accent: true },
      { name: "Supabase", accent: false },
    ],
  },
  {
    num: "04",
    title: "Tools",
    summary: "Version control, API verification & cloud deployment workflow",
    skills: [
      { name: "Git", accent: true },
      { name: "GitHub", accent: false },
      { name: "VS Code", accent: false },
      { name: "Vercel", accent: false },
      { name: "Postman", accent: false },
    ],
  },
];

export const PROJECTS_DATA = [
  {
    title: "RecLogix",
    category: "AI · HEALTH PLATFORM",
    visualType: "ai-health",
    description:
      "A personalized health record platform that allows users to upload medical documents and interact with an AI-powered chatbot.",
    technologies: ["Next.js", "React", "Supabase", "AI"],
    github: "https://github.com/amalkrishnadn/RecLogix.git",
    demo: "https://rec-logix.vercel.app/",
  },
  {
    title: "Resume Builder",
    category: "FULL STACK · PDF GENERATOR",
    visualType: "resume-builder",
    description:
      "A full-stack resume builder web application with live preview, customizable sections, saved resume management, and one-click PDF export.",
    technologies: ["React", "Material UI", "Axios", "jsPDF"],
    github: "https://github.com/amalkrishnadn/Resume-Builder-FE.git",
    demo: "https://resume-builder-fe-sand.vercel.app",
  },
  {
    title: "Personal Expense Tracker",
    category: "FINANCE · ANALYTICS",
    visualType: "expense-tracker",
    description:
      "A personal finance and expense tracking dashboard featuring budget management, transaction history, and interactive spending analytics.",
    technologies: ["React", "Tailwind CSS", "Recharts", "Axios"],
    github: "https://github.com/amalkrishnadn/Personal-Expense-Tracker.git",
    demo: "https://personal-expense-tracker-ak.vercel.app",
  },
  {
    title: "TTS Automation",
    category: "AI · AUTOMATION",
    visualType: "tts-automation",
    description:
      "An automated text-to-speech (TTS) workflow project built to streamline speech synthesis and audio generation tasks.",
    technologies: ["Automation", "TTS", "Workflow"],
    github: "https://github.com/amalkrishnadn/TTSAutomation.git",
    demo: null,
  },
  {
    title: "GitHub User Search",
    category: "API · DEVELOPER TOOL",
    visualType: "github-search",
    description:
      "A Webpage that searches GitHub users using the GitHub API and displays profile information.",
    technologies: ["JavaScript", "GitHub API", "Local Storage"],
    github: "https://github.com/amalkrishnadn/Github-User-Search.git",
    demo: "https://amalkrishnadn.github.io/Github-User-Search/",
  },
  {
    title: "IMDB Movie Search",
    category: "API · MEDIA EXPLORER",
    visualType: "movie-search",
    description:
      "A Webpage that searches movies using the IMDB API and displays movie information.",
    technologies: ["HTML", "JavaScript", "Bootstrap", "CRUD"],
    github: "https://github.com/amalkrishnadn/IMDB-.git",
    demo: "https://amalkrishnadn.github.io/IMDB-/",
  },
  {
    title: "Local Storage CRUD",
    category: "DATA · PERSISTENCE",
    visualType: "crud-system",
    description:
      "A simple employee management CRUD application using local storage for data persistence.",
    technologies: ["HTML", "CSS", "JavaScript"],
    github: "https://github.com/amalkrishnadn/Local-Storage-CRUD.git",
    demo: "https://amalkrishnadn.github.io/Local-Storage-CRUD/",
  },
  {
    title: "Async Await Demo",
    category: "JS · CONCURRENCY",
    visualType: "async-flow",
    description:
      "A simple demonstration of async/await in JavaScript, showcasing how to handle asynchronous operations.",
    technologies: ["HTML", "CSS", "JavaScript"],
    github: "https://github.com/amalkrishnadn/asyncAwait.git",
    demo: "https://amalkrishnadn.github.io/asyncAwait/",
  },
  {
    title: "Time Freezing Wristwatch",
    category: "CREATIVE · CSS MOTION",
    visualType: "wrist-watch",
    description:
      "A creative project that simulates a time-freezing wristwatch using HTML and CSS animations.",
    technologies: ["HTML", "CSS"],
    github: "https://github.com/amalkrishnadn/time-freezing-writs-watch.git",
    demo: "https://amalkrishnadn.github.io/time-freezing-writs-watch/",
  },
];
