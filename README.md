# RE — Student Well-Being ML Dashboard

A full-stack, data-driven system for real-time analysis of student mental well-being using machine learning, explainable AI, and interactive visualization.


#Screenshots :-<img width="1457" height="656" alt="dashboard" src="https://github.com/user-attachments/assets/a28e2485-c324-469e-840e-36680d982371" />
<img width="1457" height="656" alt="Screenshot 2026-03-31 at 2 08 03 PM" src="https://github.com/user-attachments/assets/a7513e95-3757-42ed-b166-b1e6b2934b81" /><img width="1457" height="656" alt="Screenshot 2026-03-31 at 2 08 12 PM" src="https://github.com/user-attachments/assets/d755bd5b-f9a5-41d0-ac63-29e57d6a08e4" />

<img width="1457" height="656" alt="Screenshot 2026-03-31 at 2 08 25 PM" src="https://github.com/user-attachments/assets/e6c5dc3d-55cf-4f05-af96-aebe3fa4bcbd" />
<img width="1457" height="656" alt="Screenshot 2026-03-31 at 2 08 38 PM" src="https://github.com/user-attachments/assets/6730949d-8c39-4354-aab3-b62226e11e4a" />


---

## 🧠 Overview

RE is a **modular, production-style system** designed to bridge the gap between raw survey data and actionable mental health insights.

It combines:

* Real-world data collection (Google Forms)
* Live data pipelines (Google Sheets → CSV)
* Machine learning predictions (XGBoost)
* Explainable AI (SHAP)
* Behavioral clustering (GMM)
* Interactive analytics dashboard (React)
* Natural language querying (AI Chat)

The system transforms fragmented student data into **interpretable, real-time insights for early intervention**.

---

## 🚨 Problem

Institutions currently:

* Collect survey data but **don’t analyze it in time**
* Identify issues **only after escalation**
* Lack tools to **understand WHY a student is at risk**

Traditional systems are:

* Expensive
* Closed-source
* Not real-time

---

## 💡 Solution

RE introduces a **lightweight, modular analytics system** that:

* Continuously monitors student well-being
* Predicts risk levels using ML
* Explains predictions using SHAP
* Groups students using behavioral clustering
* Allows querying data in plain English

---

## ⚙️ System Architecture

The system follows a **3-layer modular architecture**:

* **Frontend (React SPA)** → Visualization + interaction
* **Backend (Node.js / Express)** → API + AI proxy
* **ML Layer (Python)** → Prediction + clustering

Data flows from Google Sheets → parsed → processed → visualized.

---

## 🧩 Component Diagram

![Component Diagram](assets/component.png)

*Shows interaction between UI, data processing, ML logic, and external data source.*

(Refer: Architecture Document, page 4) 

---

## 🔄 Data Flow

![Sequence Diagram](assets/sequence.png)

Pipeline:

1. User opens app
2. Data fetched from Google Sheets
3. Parsed via PapaParse
4. Processed in frontend
5. Sent to ML model
6. Results rendered in dashboard

(Refer: Sequence Diagram, page 5) 

---

## 🧠 Machine Learning Pipeline

### Core Model

* **XGBoost Regressor**
* Hyperparameter tuning via GridSearchCV
* Evaluated using Repeated K-Fold (10 folds)

### Feature Engineering

* 29 survey inputs → 6 psychological dimensions:

  * Self-awareness
  * Family bond
  * Mental well-being
  * Productivity
  * Career clarity
  * Social calm

### Preprocessing

* StandardScaler
* PCA (dimensionality reduction)

### Output

* Continuous score → mapped to:

  * Low Risk
  * Medium Risk
  * High Risk

---

## 🔍 Explainability (SHAP)

Each prediction is accompanied by:

* Feature contribution analysis
* Per-student reasoning
* Top influencing factors

👉 This enables:

* Not just “who is at risk”
* But **why they are at risk**

(Explained in research paper) 

---

## 🧬 Clustering (GMM)

* Gaussian Mixture Model used
* Soft probabilistic clustering
* Groups students into behavioral cohorts

👉 Helps in:

* Group-level interventions
* Pattern discovery

---

## 🧱 Data Model

![ER Diagram](assets/er.png)

Entities:

* Student
* SurveyResponse
* RiskAssessment

Relationships:

* One student → one response → one risk

(Refer: ER Diagram, page 7) 

---

## 📊 Dashboard Features

### 1. Population Dashboard

* Risk distribution
* Stress patterns
* Productivity trends

### 2. Student Profiles

* Individual analysis
* Risk classification
* Visual breakdown

### 3. AI Chat Interface

* Ask questions like:

  * “Which students are high risk?”
  * “What affects productivity most?”

---

## 🚀 Deployment Architecture

![Deployment Diagram](assets/deployment.png)

Components:

* React frontend
* Node backend
* Google Sheets data source
* ML engine

(Refer: Deployment Diagram, page 10) 

---

## 📊 Dataset

* 103+ real student responses
* Collected via Google Forms
* Stored in Google Sheets

(Functional document) 

---

## 🛠 Tech Stack

**Frontend**

* React 18
* JavaScript
* CSS

**Backend**

* Node.js
* Express

**Data Processing**

* PapaParse
* Google Sheets API

**Machine Learning**

* Python
* XGBoost
* SHAP
* PCA
* GMM

---

## 🔐 Security

* API keys stored in `.env`
* Backend acts as secure proxy
* Prevents client-side exposure

---

## ⚠️ Challenges Solved

* CSV inconsistencies from Google Sheets
* Small dataset overfitting
* API key security
* Async data loading issues

(From implementation section) 

---

## 🎯 Impact

RE demonstrates that:

> A lightweight, open-source system can deliver **real-time, explainable mental health insights at scale**

Without heavy infrastructure.

---

## 👤 Author

Sanskriti

---

## 📄 References

See full research paper


---

## 📜 License

MIT
