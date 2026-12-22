/* =========================================================
   EDIT THIS FILE to update everything on your portfolio.
   No build step: save, commit, push / redeploy.
   ========================================================= */
window.PORTFOLIO = {
  name: "Vanshaj Singh Bhadauria",
  shortName: "Vanshaj",
  initials: "VSB",
  roles: ["Data Engineering", "Data Analytics", "Data Science", "Machine Learning"],
  tagline:
    "I turn raw, messy data into pipelines, dashboards and models that answer real questions.",
  location: "India",
  github: "Vanshajsingh2203",
  avatar: "assets/vanshaj.webp",

  // ---- Contact ----
  // Public email shown on the site (leave "" to hide it).
  email: "",
  linkedin: "https://www.linkedin.com/in/vanshaj-singh-ba0259225/",
  // Free form backend: create a form at https://formspree.io and paste its ID (e.g. "xyzabcd").
  formspreeId: "",
  resume: "assets/Vanshaj_Singh_Resume.pdf",
  resumePreview: "assets/resume-preview.png",
  resumeUpdated: "Dec 2026",

  about: [
    "I'm a <b>B.Tech Computer Science & Engineering</b> graduate (2026) from <b>Jaypee University of Engineering and Technology</b>, with a deep interest in everything data: how it moves, how it's cleaned, and what it can reveal.",
    "I've built an end-to-end <b>Azure data pipeline</b> (Data Factory → Databricks → Synapse), interactive <b>Power BI</b> dashboards, and machine-learning / deep-learning models for churn prediction, sentiment analysis and DeepFake detection. As an <b>IT Intern at Minda Corporation</b> I built a Flask + MySQL application with role-based access control, and I enjoy backend work with <b>FastAPI</b> and <b>PostgreSQL</b>. Lately I've been building with <b>Google Gemini, LangChain and RAG</b>.",
    "I'm looking for opportunities in <b>Data Engineering, Data Analytics and Data Science</b> where I can learn fast and ship things that matter."
  ],

  stats: [
    { value: 2026, suffix: "", label: "B.Tech CSE graduate" },
    { value: 10, suffix: "", label: "Featured projects", id: "stat-projects" },
    { value: 17, suffix: "", label: "Public repositories", id: "stat-repos" },
    { value: 6, suffix: "+", label: "Tech domains" }
  ],

  skills: [
    { icon: "🛠️", title: "Data Engineering", items: ["Azure Data Factory", "Azure Databricks", "PySpark", "Azure Synapse", "Data Lake (ADLS)", "ETL / ELT Pipelines", "MongoDB"] },
    { icon: "📊", title: "Data Analytics", items: ["Power BI", "Power Query", "DAX", "Excel", "Pandas", "NumPy", "Data Visualization"] },
    { icon: "🧠", title: "Data Science & ML", items: ["Scikit-learn", "TensorFlow / Keras", "PyTorch", "OpenCV", "ANN / CNN / RNN", "NLP", "Model Evaluation"] },
    { icon: "🤖", title: "GenAI", items: ["Google Gemini", "LangChain", "RAG", "LLMs", "LangGraph", "Prompt Engineering"] },
    { icon: "💻", title: "Languages", items: ["Python", "SQL", "JavaScript", "HTML / CSS"] },
    { icon: "⚙️", title: "Backend & Tools", items: ["FastAPI", "Flask", "Django", "PostgreSQL", "MySQL", "SQLite", "Streamlit", "Docker", "Redis", "Git & GitHub", "Jupyter"] }
  ],

  // Featured projects (category: data | analytics | ml | web)
  projects: [
    {
      title: "End-to-End Data Pipeline for Sales Analytics",
      repo: "BigDataProject",
      category: "data",
      emoji: "🏗️",
      desc: "Three-tier Medallion architecture (Bronze → Silver → Gold) on Azure Data Lake Storage Gen2. Azure Data Factory ETL/ELT converts raw CSV/JSON into columnar Parquet, and a serverless Gold layer of SQL views (OPENROWSET) in Azure Synapse lets BI tools query insights without a physical database. Built on the Olist e-commerce dataset.",
      tags: ["Azure Data Factory", "ADLS Gen2", "Synapse", "Databricks", "Parquet"]
    },
    {
      title: "Data Jobs Dashboard",
      repo: "Power-BI-Dashboards",
      category: "analytics",
      emoji: "📈",
      desc: "Interactive Power BI dashboard for job seekers exploring the 2024 data job market: salaries, titles, locations and skill demand, built with Power Query ETL, DAX measures and custom visuals.",
      tags: ["Power BI", "Power Query", "DAX", "ETL"]
    },
    {
      title: "AI-Powered Customer Support & Ticketing",
      repo: "AI-Powered-customer-support",
      category: "ml",
      emoji: "🤖",
      desc: "Support platform with role-based access for customers, agents and admins. FastAPI + PostgreSQL REST APIs handle tickets, auth, automatic agent assignment and notifications, while Google Gemini and LangChain classify tickets, analyse sentiment and summarise, with RAG over knowledge-base documents for context-aware replies.",
      tags: ["FastAPI", "PostgreSQL", "Gemini", "LangChain", "RAG"]
    },
    {
      title: "Smart Attendance System",
      repo: "Smart-Attendance-System",
      category: "ml",
      emoji: "🧑‍🎓",
      desc: "Real-time face-recognition attendance using OpenCV and Haar Cascade classifiers, with grayscale normalisation and preprocessing for varied lighting. An automated pipeline from image capture to SQLite cut attendance processing time by over 80%.",
      tags: ["OpenCV", "Computer Vision", "Python", "SQLite"]
    },
    {
      title: "DeepFake Detection",
      repo: "DeepFake-Detection",
      category: "ml",
      emoji: "🕵️",
      desc: "Deep-learning system that detects GAN-generated faces using pairwise learning with contrastive loss and a DenseNet/CFFN backbone, trained on fakes from DCGAN, CycleGAN, StyleGAN and more.",
      tags: ["PyTorch", "CNN", "DenseNet", "Computer Vision"]
    },
    {
      title: "Movie Review Sentiment Analyzer",
      repo: "Sentiment-Analyzer",
      category: "ml",
      emoji: "🎬",
      desc: "RNN model trained on IMDB reviews that classifies sentiment with a confidence score, served through a polished Streamlit app with emoji feedback and progress bars.",
      tags: ["TensorFlow", "RNN", "NLP", "Streamlit"]
    },
    {
      title: "Customer Churn Prediction (ANN)",
      repo: "ANN-Classification_Churn",
      category: "ml",
      emoji: "🏦",
      desc: "Artificial neural network that predicts bank customer churn, with full preprocessing (label/one-hot encoding, scaling), experiment notebooks and a deployed Streamlit prediction app.",
      tags: ["Keras", "ANN", "Scikit-learn", "Streamlit"]
    },
    {
      title: "Algerian Forest Fire Prediction",
      repo: "algerian_fire_forest",
      category: "ml",
      emoji: "🔥",
      desc: "Regression model predicting the Fire Weather Index from Algerian forest weather data, from EDA and feature engineering to a Flask web app for live predictions.",
      tags: ["Regression", "Scikit-learn", "Flask", "EDA"]
    },
    {
      title: "Bookly: FastAPI Book Review API",
      repo: "fastapi-project",
      category: "web",
      emoji: "📚",
      desc: "Async REST API with JWT auth, role-based access, Redis token revocation, background email tasks and Alembic migrations, covering book management, reviews and tags.",
      tags: ["FastAPI", "PostgreSQL", "Redis", "JWT"]
    },
    {
      title: "Application Manager",
      repo: "Application-Manager",
      category: "web",
      emoji: "🗂️",
      desc: "Flask web app to track and manage applications, backed by SQL Server (pyodbc) with Excel export through openpyxl.",
      tags: ["Flask", "SQL Server", "Excel", "Python"]
    },
  ],

  // Repos hidden from the "All repositories" list
  // Used by the SQL console ("Query me" section) and the recruiter view
  experience: [
    { role: "IT Intern", company: "Minda Corporation", period: "Jun 2025 – Jul 2025", stack: "Python, Flask, MySQL, RBAC, REST APIs", highlight: "Full-stack app centralising application metadata and API logs; about 60% faster lookups" }
  ],
  education: [
    { degree: "B.Tech, Computer Science & Engineering", institute: "Jaypee University of Engineering and Technology, Guna", period: "Aug 2022 – May 2026" }
  ],
  lookingFor: "Roles in Data Engineering, Data Analytics and Data Science",

  hiddenRepos: ["first", "demo", "localrepo", "gittutorials", "Private", "Application", "application_manager", "fastapi_tut", "networksecurity", "voice-music-app", "django_local_library"],

  timeline: [
    { date: "2022", title: "Started B.Tech in Computer Science & Engineering", place: "Jaypee University of Engineering and Technology", text: "Built strong foundations in programming, data structures, DBMS, operating systems and networks." },
    { date: "Phase 1", title: "Into Data Science & Machine Learning", place: "Self-driven projects", text: "Learned Python's data stack and built ML models: forest-fire regression, churn prediction with ANNs and RNN-based sentiment analysis." },
    { date: "Phase 2", title: "Deep Learning & Analytics", place: "Projects", text: "DeepFake detection with PyTorch CNNs, and an interactive Power BI dashboard for the data jobs market." },
    { date: "Jun – Jul 2025", title: "IT Intern", place: "Minda Corporation", text: "Built a full-stack Flask + MySQL app that centralised application metadata and API logs (about 60% faster lookups), with role-based access control and audit-trail logging." },
    { date: "Phase 3", title: "Data Engineering on Azure & GenAI", place: "Projects", text: "End-to-end Medallion pipeline with Data Factory, ADLS Gen2 and Synapse; an AI-powered support platform with FastAPI, Gemini, LangChain and RAG." },
    { date: "2026", title: "Graduated: B.Tech CSE", place: "Jaypee University of Engineering and Technology", text: "Now building with LLMs & RAG and looking for roles in Data Engineering, Analytics and Data Science." }
  ]
};
