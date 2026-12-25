// GitHub projects shown on the site, drafted from the READMEs and code in
// https://github.com/swiftcynic. Edit the wording freely.
//
import type { IconName } from "@/components/ProjectIcon";

// To add a project: copy one entry, fill it in, and give it a unique slug.
// The slug becomes its page at /projects/<slug>.

export type Category = "Data Engineering" | "Streaming" | "Analytics" | "Machine Learning" | "Other";

export type Project = {
  slug: string;
  name: string;
  summary: string; // one line, shown on the card
  about: string[]; // paragraphs, shown on the project page
  howItWorks: string[]; // steps or key points, shown on the project page
  decisions?: string[]; // design decisions, shown on the project page
  category: Category;
  icon: IconName; // card icon, see components/ProjectIcon.tsx
  stack: string[];
  repo: string;
  demo?: string; // live link (dashboard, app)
  demoLabel?: string; // button text for the live link
  image?: string; // screenshot in /public, shown on the project page
  highlight?: string; // short tag on the card
  featured?: boolean; // shown in the large stone panel
  pipeline?: string[]; // stages drawn on the featured panel and project page
  context?: string; // e.g. course or milestone note
  writeup?: { title: string; href: string; thumb?: string }; // related post in /writing
};

export const categories: ("All" | Category)[] = ["All", "Data Engineering", "Streaming", "Analytics", "Machine Learning", "Other"];

const gh = (repo: string) => `https://github.com/swiftcynic/${repo}`;

export const projects: Project[] = [
  {
    slug: "retailiq",
    name: "RetailIQ",
    summary:
      "A retail demand forecasting system on Snowflake that predicts the next seven days of sales. Features are built in the warehouse with Snowpark so no future data leaks in, an XGBoost model trains locally, and every forecast can be traced back to the model that made it. A Streamlit dashboard sits on top.",
    about: [
      "RetailIQ takes raw daily sales from the M5 Forecasting dataset (Walmart, 2011 to 2016), loads them into Snowflake, builds time-series features in the warehouse, trains an XGBoost model locally and writes next-seven-day forecasts back to Snowflake. A Streamlit dashboard sits on top for exploring forecasts and planning reorders.",
      "For every product in every store it answers one question: given everything known at the end of today, how many units will this product sell over the next seven days? The focus is on doing each stage correctly (no data leakage, idempotent loads, reproducible model versions, honest baselines) and cheaply, since it all runs on a free Snowflake trial.",
    ],
    howItWorks: [
      "Ingestion: the wide M5 file (one column per day, d_1 to d_1913) is melted into one row per item, store and date, validated, and loaded in small batches through a temporary table. Each batch replaces its series inside a transaction, so reruns never duplicate data.",
      "Quality gates: read-only checks in Snowflake for empty tables, null keys, negative sales and exactly one row per item, store and date, before anything is trained.",
      "Feature engineering with Snowpark: lags (1, 7, 14, 28 days), 7 and 28-day rolling means, 28-day volatility and calendar features, all looking strictly backwards. The target is total units sold over the following seven days.",
      "Training: XGBoost runs locally on a strictly chronological split, holding out the four latest weekly origins with a seven-day purge gap. It reports MAE, RMSE and WAPE against a naive 7 × 7-day-average baseline.",
      "Batch inference: forecasts are MERGEd into Snowflake in one transaction, each row tagged with a model version taken from the SHA-256 of the model file.",
      "Orchestration: one command runs quality, features, training and prediction, writes a JSON run report and always suspends the warehouse, even on failure.",
      "Evaluation: expanding-window rolling backtests, TreeSHAP contributions with an additivity check, feature importance and a local MLflow model registry.",
      "Dashboard: three Streamlit tabs for forecasts vs the last 13 weeks of sales, an inventory what-if that suggests an order quantity, and model performance.",
    ],
    decisions: [
      "No leakage by construction: past-only features, fully observed labels, date-based splits and no random shuffling.",
      "Warehouse for data, laptop for ML: Snowflake does the joins and window functions, so training costs no Snowflake credits.",
      "Idempotent everywhere: reruns of ingest replace series and reruns of predict merge on model version, origin and series.",
      "Cost guardrails: X-Small warehouse with 60-second auto-suspend, cached dashboard queries and offline backtests.",
      "Honest reporting: on small samples the naive baseline can beat XGBoost, and the project reports that rather than hiding it.",
    ],
    category: "Data Engineering",
    icon: "forecast",
    stack: ["Snowflake", "Snowpark", "Python", "SQL", "XGBoost", "MLflow", "SHAP", "Streamlit", "pytest", "GitHub Actions"],
    repo: gh("retailiq"),
    highlight: "7-day forecasts",
    featured: true,
    pipeline: ["M5 sales CSVs", "Snowflake RAW", "Quality gates", "Snowpark features", "Local XGBoost", "Forecasts in Snowflake", "Streamlit dashboard"],
    context: "Runs end to end on a free Snowflake trial. 41 offline unit tests run on every push.",
  },
  {
    slug: "wsla",
    name: "Web Server Log Analysis",
    summary:
      "A containerised streaming architecture. We use Filebeat and Kafka to feed data into Faust, with visualisation on Apache Pinot and Superset. The pipeline is designed to highlight traffic patterns typical of a DDoS attack.",
    about: [
      "A fully containerised streaming pipeline that simulates web server access logs and analyses them in real time. It follows an EFPS pattern (Elastic Filebeat, Faust, Pinot, Superset) to turn raw log lines into live dashboards.",
      "The goal is to spot DDoS-type behaviour quickly: request floods from a single IP, spikes in specific HTTP status codes, repeated hits on one endpoint, and unusual patterns by user agent or region.",
    ],
    howItWorks: [
      "A Python generator writes synthetic access logs to a file, which Filebeat ships to a Kafka topic.",
      "A Faust stream worker parses and enriches each log line and produces it to an enriched-logs topic.",
      "Apache Pinot ingests the enriched topic in real time as an OLAP table with its own schema and table config.",
      "Apache Superset connects to Pinot over SQLAlchemy and visualises traffic patterns and attacks.",
      "Everything starts with one docker compose command, and ngrok can expose the dashboard remotely.",
    ],
    icon: "stream",
    category: "Streaming",
    stack: ["Kafka", "Faust", "Apache Pinot", "Superset", "Filebeat", "Python", "Docker"],
    repo: gh("wsla"),
    highlight: "Real-time OLAP",
    pipeline: ["Log generator", "Filebeat", "Kafka", "Faust enrichment", "Apache Pinot", "Superset"],
  },
  {
    slug: "hr-dashboard",
    name: "HR Dashboard",
    summary:
      "An interactive Tableau dashboard that looks at workforce data, covering headcount, hiring and attrition, demographics, education, performance and pay.",
    about: [
      "An interactive human resources dashboard built in Tableau and published on Tableau Public. It gives an HR team one screen to understand the workforce: how many people are active, who is joining and leaving, where they work, and how education, performance and salary relate to each other.",
      "The overview tracks 7,984 active employees across 7 departments, with 8,950 hires and 966 terminations over the period, split between headquarters and branch offices.",
    ],
    howItWorks: [
      "Overview: KPI cards for active, hired and terminated employees with trend lines, a ranked department bar chart and a map of employee locations, plus the HQ versus branch split.",
      "Demographics: gender donuts, an age and education matrix, and an education versus performance grid that shows where top performers sit.",
      "Income: a dumbbell chart comparing average salary by education and gender, and an age versus salary scatter that labels outliers such as manager roles.",
      "A navigation sidebar switches between pages and offers PDF and image export.",
      "Consistent orange and grey highlighting draws attention to the most important group in each chart.",
    ],
    icon: "dashboard",
    category: "Analytics",
    stack: ["Tableau", "Data visualisation", "Dashboard design", "KPI design"],
    repo: "https://public.tableau.com/app/profile/dhruv.salot",
    demo: "https://public.tableau.com/shared/J8WR9YY2S?:display_count=n&:origin=viz_share_link",
    demoLabel: "Open in Tableau Public",
    image: "/projects/hr-dashboard.png",
    highlight: "240+ views",
  },
  {
    slug: "species-distribution-modeling",
    name: "Species Distribution Modeling",
    summary:
      "A study of how to predict where species occur from environmental data. It compares per-species models with joint models using logistic regression, random forest, XGBoost and an MLP.",
    about: [
      "A coursework project for DATA5925 at UNSW that models species distributions: given environmental features for a location, predict which species are present.",
      "It compares two approaches throughout. Stacked single-species models (SSDM) train one model per species, while joint models (JSDM) predict all species together. Each approach is tested with several model families so the trade-offs are clear.",
    ],
    howItWorks: [
      "Exploratory analysis of the Kaggle dataset, then preprocessing that splits and standardises the data into separate JSDM and SSDM datasets.",
      "Baselines with logistic regression and regularised logistic regression.",
      "Random forest and XGBoost models in both SSDM (one model per species) and JSDM form, each with its own evaluation notebook.",
      "A multilayer perceptron comparing single-species and joint setups.",
      "Twelve notebooks numbered in workflow order, with all paths managed in one module so they run from anywhere.",
    ],
    icon: "species",
    category: "Machine Learning",
    stack: ["Python", "Jupyter", "scikit-learn", "XGBoost", "Pandas", "NumPy"],
    repo: gh("sdm"),
    highlight: "12-notebook study",
    context: "UNSW DATA5925 coursework",
  },
  {
    slug: "frcnn-utils",
    name: "frcnn-utils",
    summary:
      "A reusable Faster R-CNN toolkit for PyTorch that handles YOLO-to-COCO conversion, data loading, training with COCO evaluation, predictions and plots. It runs on CUDA, Apple MPS or CPU.",
    about: [
      "A small utility library written while training Faster R-CNN to detect 12 kinds of crop pest. It packages every step around the model, from raw labels to plotted predictions, so each experiment is a dozen lines with one argument changed.",
      "It works the same on NVIDIA GPUs, Apple Silicon and CPU, and supports multi-process training launched with torchrun or SLURM.",
    ],
    howItWorks: [
      "COCOConverter turns a YOLO-format dataset into COCO JSON, with a keep_ratio to subsample it for quick experiments.",
      "get_data_loaders and get_model build COCO data loaders and swap a pre-trained detector's box predictor for your classes.",
      "train runs learning-rate warm-up, logs every loss term, evaluates with COCO metrics after each epoch and checkpoints the model.",
      "get_predictions filters boxes by confidence, and plot_images draws them, falling back to the best guess in red when nothing clears the threshold.",
      "SmoothedValue, MetricLogger and the distributed helpers handle tidy progress logs, ETA, GPU memory and metric syncing across ranks.",
    ],
    icon: "chip",
    category: "Machine Learning",
    stack: ["Python", "PyTorch", "torchvision", "pycocotools", "CUDA", "MPS"],
    repo: gh("frcnn-utils"),
    writeup: { title: "What does a pest detector actually look at?", href: "/writing/crop-pests", thumb: "/writing/thumbs/crop-pests.jpg" },
    highlight: "Multi-device",
  },
  {
    slug: "wingstinct",
    name: "Wingstinct",
    summary: "A reinforcement learning ecosystem in Unity where autonomous hummingbird agents learn to find flowers and collect nectar.",
    about: [
      "Wingstinct is a 3D reinforcement learning environment built in Unity with ML-Agents. Hummingbird agents fly freely through a flower area and learn, by trial and reward, to steer their beaks into flowers and drink nectar.",
    ],
    howItWorks: [
      "Each hummingbird is an ML-Agents agent controlling movement force, pitch and yaw, with its own camera.",
      "Agents are rewarded for nectar collected during an episode, which pushes them towards efficient flight paths.",
      "A flower area manages the flowers and resets them each episode, while a game manager and UI run the scene and show the score.",
    ],
    icon: "bird",
    category: "Machine Learning",
    stack: ["Unity", "C#", "ML-Agents", "Reinforcement Learning"],
    repo: gh("wingstinct"),
    highlight: "Reinforcement learning",
    writeup: { title: "I took my AI plane to flight school", href: "/writing/flight-school", thumb: "/writing/thumbs/flight-school.jpg" },
  },
  {
    slug: "filler",
    name: "Filler",
    summary: "A two-player colour-capture strategy game built with Next.js and Tailwind CSS.",
    about: [
      "A competitive board game for Red vs Blue. Each player starts in a corner and picks a colour each turn to capture every adjacent cell of that colour. The player who owns the most cells when the board is full wins.",
    ],
    howItWorks: [
      "An 8 by 7 board generated so no two neighbouring cells share a colour.",
      "Flood-fill capture logic with allocation tracking for both players.",
      "Responsive UI, a help modal and a confetti celebration at the end.",
    ],
    icon: "game",
    category: "Other",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    repo: gh("filler"),
    highlight: "Side project",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
