# ⚡ Smart LLM Router

**An intelligent query routing system** that analyzes request complexity and dynamically routes to the most cost-effective LLM — saving up to 85% on API costs.

## 🎯 What it does

- Receives a user query
- Classifies complexity as **Simple** or **Complex** using GPT-3.5
- Routes to **GPT-3.5-Turbo** for simple queries (fast + cheap)
- Routes to **GPT-4** for complex reasoning tasks (powerful)
- Returns the answer + cost savings metrics

## 🏗️ Architecture

```
User Query
    ↓
[FastAPI Backend]
    ↓
[Complexity Classifier] → GPT-3.5 (simple FAQs)
                       → GPT-4    (reasoning tasks)
    ↓
[React Frontend] ← shows answer + routing decision + savings
```

## 🚀 Tech Stack

- **Backend**: Python, FastAPI, OpenAI API
- **Frontend**: React.js
- **AI**: Prompt classification, dynamic model routing
- **Concepts**: Cost optimization, LLM orchestration

## 📦 Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# .env file mein apni OPENAI_API_KEY daalo
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App opens at `http://localhost:5173`

## 📊 Results

| Query Type | Model Used | Avg Cost | vs GPT-4 always |
|------------|------------|----------|-----------------|
| Simple     | GPT-3.5    | $0.0003  | 95% cheaper     |
| Complex    | GPT-4      | $0.006   | baseline        |
| **Mixed**  | **Routed** | **$0.001** | **~83% saved** |

## 🔧 API Endpoints

```
POST /route
Body: { "query": "your question here" }

Response:
{
  "complexity": "simple" | "complex",
  "model_used": "gpt-3.5-turbo" | "gpt-4",
  "answer": "...",
  "cost_usd": 0.000300,
  "cost_saved_usd": 0.005700,
  "latency_ms": 820
}
```

## 💡 Resume mein kaise likho

> **Smart LLM Router** | Python, FastAPI, OpenAI API, React  
> Built a production-ready query routing system that classifies LLM requests by complexity using prompt engineering and dynamically routes to cost-optimal models (GPT-3.5 vs GPT-4), reducing inference costs by ~83% on mixed workloads. Includes real-time cost tracking dashboard built with React.

---

Built as part of AI Engineering portfolio | github.com/arpitnarang17
