// Site-wide content. Anything marked PLACEHOLDER is a guess to replace with real details.

export const site = {
  name: "Dhruv",
  fullName: "Dhruv Salot",
  role: "Data Engineer & Data Analyst",
  githubUser: "swiftcynic",
  githubUrl: "https://github.com/swiftcynic",
  linkedinUrl: "https://www.linkedin.com/in/dhruvsalot/",
  email: "dhruv.salot@outlook.com",
  resumeUrl: "/#", // PLACEHOLDER: link to a PDF in /public once ready
  location: "Sydney, Australia",
  study: "Master of Data Science @ UNSW",
};

// Shown under the name in the footer. From page vi of the book.
export const footerQuote = {
  text: "The greatest value of a picture is when it forces us to notice what we never expected to see.",
  author: "John W. Tukey",
  source: "Exploratory Data Analysis (1977)",
};

export const nav = [
  { label: "Projects", href: "/#projects" },
  { label: "Writing", href: "/#writing" },
  { label: "Skills", href: "/#skills" },
  { label: "Contact", href: "/#contact" },
];

// Shown in the scrolling navy strip under the hero.
export const tools = [
  "Python",
  "SQL",
  "PySpark",
  "Snowflake",
  "Kafka",
  "Apache Pinot",
  "Hadoop",
  "Docker",
  "AWS",
  "PyTorch",
  "TensorFlow",
  "scikit-learn",
  "XGBoost",
  "MLflow",
  "Streamlit",
  "Power BI",
  "Tableau",
];

// From the GitHub profile README.
export const stats = [
  { figure: "2+", note: "Years building ML and data systems" },
  { figure: "25", note: "Tools across ML, cloud and data visualisation" },
  { figure: "7", note: "Projects on GitHub and Tableau Public, featured here" },
];

export const skillGroups = [
  {
    title: "Data Engineering",
    tone: "teal" as const,
    items: ["Kafka & real-time streaming", "PySpark & Hadoop", "Snowflake & Snowpark", "Apache Pinot (OLAP)", "Docker & AWS"],
  },
  {
    title: "Analytics & ML",
    tone: "ink" as const,
    items: ["SQL, Pandas & NumPy", "XGBoost, scikit-learn, PyTorch", "MLflow & SHAP explainability", "Streamlit, Power BI & Tableau", "Matplotlib, Seaborn & ggplot2"],
  },
];

// From Dhruv's résumé (April 2026), newest first. Paste the public credential address into `url` and the
// card shows a "Show credential" link. Cards without one show no link.
export const certifications: { title: string; issuer: string; year?: string; note?: string; url?: string }[] = [
  {
    title: "AWS Academy Data Analytics",
    issuer: "Amazon Web Services",
    year: "2023",
    note: "I evaluated large datasets with AWS Athena, Glue and QuickSight to find useful insights.",
  },
  {
    title: "AWS Academy Data Engineering",
    issuer: "Amazon Web Services",
    year: "2023",
    note: "I built and optimised cloud ETL pipelines with AWS Glue, Redshift and Lambda.",
  },
  {
    title: "AWS Academy Cloud Architecting",
    issuer: "Amazon Web Services",
    year: "2023",
    note: "I designed scalable, fault-tolerant solutions that follow the AWS Well-Architected Framework.",
  },
  {
    title: "AWS Academy Cloud Foundations",
    issuer: "Amazon Web Services",
    year: "2022",
    note: "I learned the core AWS services, cloud security and the infrastructure behind them.",
  },
];

// "In the spotlight" writing cards. thumb is a 16:9 image in /public; posts without one get a tinted tile.
// The last one is still a PLACEHOLDER post.
export const writing: { label: string; title: string; href: string; thumb?: string }[] = [
  { label: "RESEARCH", title: "I took my AI plane to flight school, and it learned more quickly than a plane that was sent straight in to take the test", href: "/writing/flight-school", thumb: "/writing/thumbs/flight-school.jpg" },
  { label: "NOTEBOOK", title: "What does a pest detector actually look at? I ran five Faster R-CNN experiments on crop pests to find out", href: "/writing/crop-pests", thumb: "/writing/thumbs/crop-pests.jpg" },
  { label: "CASE STUDY", title: "How the same piece-rate pay system led to completely different outcomes at Lincoln Electric and Roy's machine shop", href: "/writing/piece-rates", thumb: "/writing/thumbs/piece-rates.jpg" },
  { label: "BLOG", title: "Five SQL window functions every analyst should know", href: "/writing/sql-windows", thumb: "/writing/thumbs/sql-windows.jpg" },
];

// "Get to know me" beside the contact panel. Only one answer stays open at a time.
// Background facts come from Dhruv's résumé. The opinion, vision and goal answers are drafts for Dhruv to confirm.
export const faqs = [
  {
    q: "Who am I, and how did I find my way into data?",
    a: "I studied computer science with a focus on data science in Mumbai, and then moved to Sydney for a Master of Data Science at UNSW. Along the way I interned at ICICI Prudential, where I worked on checking trade documents automatically, and at Nanavati Max Hospital, where I researched how to detect gallstones in MRI scans. Finance and medicine have little in common, yet in both places nobody could trust the result until the data had been prepared with care. That is the part of the work I have cared about ever since.",
  },
  {
    q: "What am I like to work with?",
    a: "I am open about what I know and what I do not, and I ask questions early when something is unclear. I also enjoy helping other people get unstuck. In Mumbai I mentored more than 15 hackathon teams and helped organise a datathon with over 200 participants, and in Sydney I volunteered with the UNSW Computer Science Society. Those experiences taught me that a clear explanation often moves a team further than a clever solution. I welcome feedback, and I would rather hear a hard question in the first week of a project than in the last.",
  },
  {
    q: "What is my opinion on the role of AI in data work?",
    a: "I think AI makes data professionals faster, and it makes careful ones more important. A model can write a query or draft a summary in seconds, but it cannot tell you whether the question was the right one or whether the numbers behind it were complete. I am happy to hand it repetitive work, and I check what it returns as closely as I would check my own. The final decision, and the responsibility for it, should stay with a person who understands the business.",
  },
  {
    q: "What is my vision for how organisations should use data?",
    a: "I would like anyone in an organisation to be able to ask a question of its data and trust the answer. Too often, two teams bring different numbers to the same meeting and spend the hour deciding which one is right. Clear definitions, reliable pipelines and reports that people outside the data team can read would prevent much of that. I see data engineering and analysis as one responsibility, because a dashboard is only as good as the pipeline behind it, and a pipeline only matters when somebody uses what it delivers.",
  },
  {
    q: "What is my goal for the next few years?",
    a: "I want to join a team where I can take ownership of a pipeline or a set of reports from start to finish, and learn from people who have kept such systems running for years. I enjoy both engineering and analysis, and I hope to become strong enough in each to design data platforms around the people who use them. Within five years I would like to be the person a team turns to when a number has to be right, and to be helping newer colleagues reach the same point.",
  },
];
