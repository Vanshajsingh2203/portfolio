/* =========================================================
   EDIT THIS FILE to update everything on your portfolio.
   No build step: save, commit, push / redeploy.
   ========================================================= */
window.PORTFOLIO = {
  name: "Vanshaj Singh Bhadauria",
  shortName: "Vanshaj",
  initials: "VSB",
  roles: ["Data Engineer", "Data Analyst", "Data Scientist", "ML Enthusiast", "Problem Solver"],
  tagline:
    "I turn raw, messy data into pipelines, dashboards and models that answer real questions.",
  location: "India",
  github: "Vanshajsingh2203",
  avatar: "https://avatars.githubusercontent.com/u/132459439?v=4",

  // ---- Contact ----
  // Public email shown on the site (leave "" to hide it).
  email: "",
  linkedin: "", // e.g. "https://www.linkedin.com/in/your-handle"
  // Free form backend: create a form at https://formspree.io and paste its ID (e.g. "xyzabcd").
  formspreeId: "",
  resume: "", // e.g. "assets/resume.pdf" once you add the file

  about: [
    "I'm a <b>B.Tech Computer Science & Engineering</b> graduate (2026) from <b>Jaypee University of Engineering and Technology</b>, with a deep interest in everything data: how it moves, how it's cleaned, and what it can reveal.",
    "I've built an end-to-end <b>Azure data pipeline</b> (Data Factory → Databricks → Synapse), interactive <b>Power BI</b> dashboards, and machine-learning / deep-learning models for churn prediction, sentiment analysis and DeepFake detection. I also enjoy the backend side, building APIs with <b>FastAPI</b> and <b>Django</b>, and I'm currently exploring <b>LLMs, RAG and LangChain</b>.",
    "I'm looking for opportunities in <b>Data Engineering, Data Analytics and Data Science</b> where I can learn fast and ship things that matter."
  ],

  stats: [
    { value: 2026, suffix: "", label: "B.Tech CSE graduate" },
    { value: 10, suffix: "+", label: "Data & ML projects", id: "stat-projects" },
    { value: 17, suffix: "", label: "Public repositories", id: "stat-repos" },
    { value: 6, suffix: "+", label: "Tech domains" }
  ],

  skills: [
    { icon: "🛠️", title: "Data Engineering", items: ["Azure Data Factory", "Azure Databricks", "PySpark", "Azure Synapse", "Data Lake (ADLS)", "ETL / ELT Pipelines", "MongoDB"] },
    { icon: "📊", title: "Data Analytics", items: ["Power BI", "Power Query", "DAX", "Excel", "Pandas", "NumPy", "Data Visualization"] },
    { icon: "🧠", title: "Data Science & ML", items: ["Scikit-learn", "TensorFlow / Keras", "PyTorch", "ANN / CNN / RNN", "NLP", "Model Evaluation"] },
    { icon: "🤖", title: "GenAI", items: ["LLMs", "RAG", "LangChain", "LangGraph", "Prompt Engineering"] },
    { icon: "💻", title: "Languages", items: ["Python", "SQL", "JavaScript", "HTML / CSS"] },
    { icon: "⚙️", title: "Backend & Tools", items: ["FastAPI", "Django", "Flask", "Streamlit", "Docker", "Redis", "Git & GitHub", "Jupyter"] }
  ],

  // Featured projects (category: data | analytics | ml | web)
  projects: [
    {
      title: "E-commerce Azure Data Pipeline",
      repo: "BigDataProject",
      category: "data",
      emoji: "🏗️",
      desc: "End-to-end big-data pipeline on the Olist Brazilian e-commerce dataset: ingestion with Azure Data Factory (parameterised ForEach copies), PySpark transformations in Databricks, storage in ADLS and serving through Azure Synapse (CETAS) for analytics.",
      tags: ["Azure Data Factory", "Databricks", "PySpark", "Synapse", "SQL"]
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
      title: "AI-Powered Customer Support",
      repo: "AI-Powered-customer-support",
      category: "ml",
      emoji: "🤖",
      desc: "Ticket-resolution platform where customers register, log in and raise tickets. FastAPI + database backend with a JS frontend, being extended with LLMs, RAG, LangChain and LangGraph to classify tickets and draft responses.",
      tags: ["FastAPI", "LLM", "RAG", "LangChain", "JavaScript"]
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
      title: "Network Security: Phishing Detection",
      repo: "networksecurity",
      category: "data",
      emoji: "🛡️",
      desc: "Modular, production-style ML pipeline for phishing-URL detection: data ingestion from MongoDB, validation, transformation, model training, logging and Docker packaging with CI workflows.",
      tags: ["MLOps", "MongoDB", "Docker", "Python"]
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
    {
      title: "Voice Music App",
      repo: "voice-music-app",
      category: "web",
      emoji: "🎧",
      desc: "Spotify-like music streaming app that you control with voice commands.",
      tags: ["Python", "Speech Recognition"]
    },
    {
      title: "Django Local Library",
      repo: "django_local_library",
      category: "web",
      emoji: "🏛️",
      desc: "Library catalogue web app built with Django: models, admin, generic views and authentication.",
      tags: ["Django", "Python", "SQLite"]
    }
  ],

  // Repos hidden from the "All repositories" list
  hiddenRepos: ["first", "demo", "localrepo", "gittutorials", "Private", "Application", "application_manager", "fastapi_tut"],

  timeline: [
    { date: "2022", title: "Started B.Tech in Computer Science & Engineering", place: "Jaypee University of Engineering and Technology", text: "Built strong foundations in programming, data structures, DBMS, operating systems and networks." },
    { date: "Phase 1", title: "Into Data Science & Machine Learning", place: "Self-driven projects", text: "Learned Python's data stack and built ML models: forest-fire regression, churn prediction with ANNs and RNN-based sentiment analysis." },
    { date: "Phase 2", title: "Deep Learning & Analytics", place: "Projects", text: "DeepFake detection with PyTorch CNNs, and an interactive Power BI dashboard for the data jobs market." },
    { date: "Phase 3", title: "Data Engineering on Azure & Backend", place: "Projects", text: "End-to-end e-commerce pipeline with Data Factory, Databricks and Synapse; MLOps-style phishing detection; REST APIs with FastAPI." },
    { date: "2026", title: "Graduated: B.Tech CSE", place: "Jaypee University of Engineering and Technology", text: "Now building with LLMs & RAG and looking for roles in Data Engineering, Analytics and Data Science." }
  ]
};
