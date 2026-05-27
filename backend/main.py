"""
Smart LLM Router - Backend
Analyzes query complexity and routes to appropriate LLM
MOCK MODE: API key nahi hai toh bhi kaam karta hai (demo ke liye)
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import time
import random
import re

app = FastAPI(title="Smart LLM Router")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

FAST_MODEL = "gpt-3.5-turbo"
SMART_MODEL = "gpt-4"

COST_PER_1K = {
    "gpt-3.5-turbo": {"input": 0.0005, "output": 0.0015},
    "gpt-4":         {"input": 0.03,   "output": 0.06},
}

# ----- Check if real API is available -----
API_KEY = os.getenv("OPENAI_API_KEY", "")
USE_MOCK = not API_KEY or API_KEY == "your_openai_api_key_here"

class QueryRequest(BaseModel):
    query: str

class RouterResponse(BaseModel):
    query: str
    complexity: str
    reason: str
    model_used: str
    answer: str
    tokens_used: int
    cost_usd: float
    cost_saved_usd: float
    latency_ms: int
    mock_mode: bool


# ----- Rule-based classifier (no API needed) -----
SIMPLE_PATTERNS = [
    r"\b(capital|currency|translate|meaning of|how many|what is \d|convert|full form|synonym|antonym)\b",
    r"\b(population of|president of|who invented|when was|birth|born|died|age of)\b",
    r"^\d[\d\s\+\-\*\/\(\)]*$",  # pure math
]

COMPLEX_KEYWORDS = [
    "explain", "why does", "how does", "difference between", "compare",
    "write a", "create a", "build", "design", "strategy", "analyze",
    "code", "function", "algorithm", "debug", "pros and cons", "essay",
    "impact of", "future of", "implications"
]

def classify_query_local(query: str):
    q = query.lower().strip()

    for pat in SIMPLE_PATTERNS:
        if re.search(pat, q):
            return "simple", "Factual or lookup query — fast model kaafi hai"

    for kw in COMPLEX_KEYWORDS:
        if kw in q:
            return "complex", f"'{kw}' jaise words deep reasoning ya generation suggest karte hain"

    # Word count heuristic
    words = q.split()
    if len(words) <= 8:
        return "simple", "Short query — likely factual or conversational"
    return "complex", "Long descriptive query — complex reasoning expected"


# ----- Mock answers -----
MOCK_ANSWERS = {
    "simple": [
        "Paris is the capital of France.",
        "The boiling point of water is 100°C (212°F) at sea level.",
        "Python was created by Guido van Rossum in 1991.",
        "The speed of light is approximately 299,792 km/s.",
        "India's capital is New Delhi.",
    ],
    "complex": [
        "Great question! Here's a structured breakdown:\n\n1. **Core concept**: This involves multiple interconnected systems working together.\n2. **Key considerations**: Performance, scalability, and maintainability are the main pillars.\n3. **Recommended approach**: Start with a modular architecture, then optimize iteratively.\n4. **Trade-offs**: Every design decision involves balancing speed vs complexity vs cost.\n\nWould you like me to dive deeper into any specific aspect?",
        "This is a nuanced topic that requires careful analysis:\n\n**Pros**: High performance, well-documented, widely adopted in industry.\n**Cons**: Steeper learning curve, requires careful setup.\n\n**My recommendation**: Start simple, benchmark early, and scale based on actual data rather than assumptions.",
        "Here's a practical strategy:\n\n**Phase 1 (Week 1-2)**: Research and planning — define clear objectives and success metrics.\n**Phase 2 (Week 3-4)**: Implementation — build MVP with core features only.\n**Phase 3 (Week 5+)**: Iterate based on feedback and real usage data.\n\nKey insight: Done is better than perfect. Ship early, learn fast.",
    ]
}

def calculate_cost(model: str, input_tokens: int, output_tokens: int) -> float:
    rates = COST_PER_1K[model]
    return (input_tokens / 1000) * rates["input"] + (output_tokens / 1000) * rates["output"]


# ----- Main Route Endpoint -----
@app.post("/route", response_model=RouterResponse)
async def route_query(req: QueryRequest):
    start = time.time()

    complexity, reason = classify_query_local(req.query)
    model = FAST_MODEL if complexity == "simple" else SMART_MODEL

    if USE_MOCK:
        # Realistic latency simulation
        time.sleep(random.uniform(0.3, 0.9) if complexity == "simple" else random.uniform(0.8, 1.8))
        answer = random.choice(MOCK_ANSWERS[complexity])
        input_tokens = len(req.query.split()) * 2
        output_tokens = len(answer.split()) * 2
    else:
        from openai import OpenAI
        client = OpenAI(api_key=API_KEY)
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": req.query}],
            max_tokens=500,
        )
        answer = response.choices[0].message.content.strip()
        input_tokens = response.usage.prompt_tokens
        output_tokens = response.usage.completion_tokens

    latency = int((time.time() - start) * 1000)
    actual_cost = calculate_cost(model, input_tokens, output_tokens)
    gpt4_cost = calculate_cost(SMART_MODEL, input_tokens, output_tokens)
    cost_saved = gpt4_cost - actual_cost

    return RouterResponse(
        query=req.query,
        complexity=complexity,
        reason=reason,
        model_used=model,
        answer=answer,
        tokens_used=input_tokens + output_tokens,
        cost_usd=round(actual_cost, 6),
        cost_saved_usd=round(cost_saved, 6),
        latency_ms=latency,
        mock_mode=USE_MOCK,
    )


@app.get("/health")
def health():
    return {
        "status": "ok",
        "mode": "MOCK (demo)" if USE_MOCK else "LIVE (real API)",
        "message": "Smart LLM Router is running"
    }
