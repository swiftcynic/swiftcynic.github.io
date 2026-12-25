# Project descriptions (draft)

Drafted from the READMEs and code in github.com/swiftcynic, plus the HR Dashboard on Tableau Public. This is the same copy that appears on the site in `data/projects.ts`.

Not included: `swiftcynic` (profile README) and `swiftcynic.github.io` (old portfolio).

## RetailIQ (featured)

**Link:** https://github.com/swiftcynic/retailiq  
**Category:** Data Engineering  
**Context:** Runs end to end on a free Snowflake trial. 41 offline unit tests run on every push.

**Card line:** Seven-day retail demand forecasting on Snowflake: leakage-safe Snowpark features, a local XGBoost model, traceable forecasts and a Streamlit dashboard.

### What it is

RetailIQ takes raw daily sales from the M5 Forecasting dataset (Walmart, 2011 to 2016), loads them into Snowflake, builds time-series features in the warehouse, trains an XGBoost model locally and writes next-seven-day forecasts back to Snowflake. A Streamlit dashboard sits on top for exploring forecasts and planning reorders.

For every product in every store it answers one question: given everything known at the end of today, how many units will this product sell over the next seven days? The focus is on doing each stage correctly (no data leakage, idempotent loads, reproducible model versions, honest baselines) and cheaply, since it all runs on a free Snowflake trial.

### How it works

- Ingestion: the wide M5 file (one column per day, d_1 to d_1913) is melted into one row per item, store and date, validated, and loaded in small batches through a temporary table. Each batch replaces its series inside a transaction, so reruns never duplicate data.
- Quality gates: read-only checks in Snowflake for empty tables, null keys, negative sales and exactly one row per item, store and date, before anything is trained.
- Feature engineering with Snowpark: lags (1, 7, 14, 28 days), 7 and 28-day rolling means, 28-day volatility and calendar features, all looking strictly backwards. The target is total units sold over the following seven days.
- Training: XGBoost runs locally on a strictly chronological split, holding out the four latest weekly origins with a seven-day purge gap. It reports MAE, RMSE and WAPE against a naive 7 × 7-day-average baseline.
- Batch inference: forecasts are MERGEd into Snowflake in one transaction, each row tagged with a model version taken from the SHA-256 of the model file.
- Orchestration: one command runs quality, features, training and prediction, writes a JSON run report and always suspends the warehouse, even on failure.
- Evaluation: expanding-window rolling backtests, TreeSHAP contributions with an additivity check, feature importance and a local MLflow model registry.
- Dashboard: three Streamlit tabs for forecasts vs the last 13 weeks of sales, an inventory what-if that suggests an order quantity, and model performance.

### Design decisions

- No leakage by construction: past-only features, fully observed labels, date-based splits and no random shuffling.
- Warehouse for data, laptop for ML: Snowflake does the joins and window functions, so training costs no Snowflake credits.
- Idempotent everywhere: reruns of ingest replace series and reruns of predict merge on model version, origin and series.
- Cost guardrails: X-Small warehouse with 60-second auto-suspend, cached dashboard queries and offline backtests.
- Honest reporting: on small samples the naive baseline can beat XGBoost, and the project reports that rather than hiding it.

**Tools used:** Snowflake, Snowpark, Python, SQL, XGBoost, MLflow, SHAP, Streamlit, pytest, GitHub Actions

## Web Server Log Analysis

**Link:** https://github.com/swiftcynic/wsla  
**Category:** Streaming

**Card line:** Dockerised real-time pipeline: Filebeat and Kafka into Faust, Apache Pinot and Superset, built to surface DDoS-style traffic.

### What it is

A fully containerised streaming pipeline that simulates web server access logs and analyses them in real time. It follows an EFPS pattern (Elastic Filebeat, Faust, Pinot, Superset) to turn raw log lines into live dashboards.

The goal is to spot DDoS-type behaviour quickly: request floods from a single IP, spikes in specific HTTP status codes, repeated hits on one endpoint, and unusual patterns by user agent or region.

### How it works

- A Python generator writes synthetic access logs to a file, which Filebeat ships to a Kafka topic.
- A Faust stream worker parses and enriches each log line and produces it to an enriched-logs topic.
- Apache Pinot ingests the enriched topic in real time as an OLAP table with its own schema and table config.
- Apache Superset connects to Pinot over SQLAlchemy and visualises traffic patterns and attacks.
- Everything starts with one docker compose command, and ngrok can expose the dashboard remotely.

**Tools used:** Kafka, Faust, Apache Pinot, Superset, Filebeat, Python, Docker

## HR Dashboard

**Link:** https://public.tableau.com/shared/J8WR9YY2S?:display_count=n&:origin=viz_share_link  
**Category:** Analytics

**Card line:** Interactive Tableau dashboard on workforce data: headcount, hiring and attrition, demographics, education, performance and pay.

### What it is

An interactive human resources dashboard built in Tableau and published on Tableau Public. It gives an HR team one screen to understand the workforce: how many people are active, who is joining and leaving, where they work, and how education, performance and salary relate to each other.

The overview tracks 7,984 active employees across 7 departments, with 8,950 hires and 966 terminations over the period, split between headquarters and branch offices.

### How it works

- Overview: KPI cards for active, hired and terminated employees with trend lines, a ranked department bar chart and a map of employee locations, plus the HQ versus branch split.
- Demographics: gender donuts, an age and education matrix, and an education versus performance grid that shows where top performers sit.
- Income: a dumbbell chart comparing average salary by education and gender, and an age versus salary scatter that labels outliers such as manager roles.
- A navigation sidebar switches between pages and offers PDF and image export.
- Consistent orange and grey highlighting draws attention to the most important group in each chart.

**Tools used:** Tableau, Data visualisation, Dashboard design, KPI design

## Species Distribution Modeling

**Link:** https://github.com/swiftcynic/sdm  
**Category:** Machine Learning  
**Context:** UNSW DATA5925 coursework

**Card line:** Predicting where species occur from environmental data, comparing per-species and joint models across logistic regression, random forest, XGBoost and an MLP.

### What it is

A coursework project for DATA5925 at UNSW that models species distributions: given environmental features for a location, predict which species are present.

It compares two approaches throughout. Stacked single-species models (SSDM) train one model per species, while joint models (JSDM) predict all species together. Each approach is tested with several model families so the trade-offs are clear.

### How it works

- Exploratory analysis of the Kaggle dataset, then preprocessing that splits and standardises the data into separate JSDM and SSDM datasets.
- Baselines with logistic regression and regularised logistic regression.
- Random forest and XGBoost models in both SSDM (one model per species) and JSDM form, each with its own evaluation notebook.
- A multilayer perceptron comparing single-species and joint setups.
- Twelve notebooks numbered in workflow order, with all paths managed in one module so they run from anywhere.

**Tools used:** Python, Jupyter, scikit-learn, XGBoost, Pandas, NumPy

## frcnn-utils

**Link:** https://github.com/swiftcynic/frcnn-utils  
**Category:** Machine Learning

**Card line:** Drop-in PyTorch training helpers for metric logging, distributed sync and memory tracking across CUDA, Apple MPS and CPU.

### What it is

A small utility library written while training Faster R-CNN on a custom dataset. It packages the pieces every training loop needs so they can be reused across projects.

It works the same on NVIDIA GPUs, Apple Silicon and CPU, and supports multi-process training launched with torchrun or SLURM.

### How it works

- SmoothedValue and MetricLogger track metrics over a sliding window and print tidy progress with ETA, timing and GPU memory.
- Distributed helpers initialise the process group and reduce or gather metrics and objects across ranks.
- save_on_master writes checkpoints from one process only.
- A collate function for detection datasets and a safe mkdir helper.

**Tools used:** Python, PyTorch, CUDA, MPS

## Wingstinct

**Link:** https://github.com/swiftcynic/wingstinct  
**Category:** Machine Learning

**Card line:** A reinforcement learning ecosystem in Unity where autonomous hummingbird agents learn to find flowers and collect nectar.

### What it is

Wingstinct is a 3D reinforcement learning environment built in Unity with ML-Agents. Hummingbird agents fly freely through a flower area and learn, by trial and reward, to steer their beaks into flowers and drink nectar.

### How it works

- Each hummingbird is an ML-Agents agent controlling movement force, pitch and yaw, with its own camera.
- Agents are rewarded for nectar collected during an episode, which pushes them towards efficient flight paths.
- A flower area manages the flowers and resets them each episode, while a game manager and UI run the scene and show the score.

**Tools used:** Unity, C#, ML-Agents, Reinforcement Learning

## Filler

**Link:** https://github.com/swiftcynic/filler  
**Category:** Other

**Card line:** A two-player colour-capture strategy game built with Next.js and Tailwind CSS.

### What it is

A competitive board game for Red vs Blue. Each player starts in a corner and picks a colour each turn to capture every adjacent cell of that colour. The player who owns the most cells when the board is full wins.

### How it works

- An 8 by 7 board generated so no two neighbouring cells share a colour.
- Flood-fill capture logic with allocation tracking for both players.
- Responsive UI, a help modal and a confetti celebration at the end.

**Tools used:** Next.js, TypeScript, Tailwind CSS
