from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from services.content_parser import ContentParser
from services.ai_service import AIService
app = FastAPI(title="Am I On Track API")

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for prototype
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
parser = ContentParser()
ai_service = AIService()

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Am I On Track API is running"}

@app.get("/api/days")
def get_days():
    return {"days": parser.get_days()}

@app.get("/api/days/{day_id}/sessions")
def get_sessions(day_id: str):
    sessions = parser.get_sessions(day_id)
    return {"sessions": sessions}

@app.get("/api/content/{filename}")
def get_content(filename: str):
    content = parser.parse_file(filename)
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    return content

@app.post("/api/quiz/{filename}")
def generate_quiz(filename: str):
    content_data = parser.parse_file(filename)
    if not content_data:
        raise HTTPException(status_code=404, detail="Content not found")
    
    topic = content_data.get("metadata", {}).get("Topic", filename)
    # Combine sections for context
    context = ""
    for section, text in content_data.get("sections", {}).items():
        context += f"\n## {section}\n{text}\n"

    try:
        quiz = ai_service.generate_quiz(topic, context)
        return quiz
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from services.diagnosis_graph import DiagnosisService

diagnosis_service = DiagnosisService()

class DiagnosisRequest(BaseModel):
    code: str
    error: str

@app.post("/api/diagnose")
def diagnose_error(req: DiagnosisRequest):
    try:
        result = diagnosis_service.diagnose(req.code, req.error)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/solve")
def solve_error(req: DiagnosisRequest):
    try:
        result = diagnosis_service.solve(req.code, req.error)
        return result
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class ChatRequest(BaseModel):
    messages: List[dict] # {role: str, content: str}
    code: str

@app.post("/api/chat")
def chat_with_coach(req: ChatRequest):
    try:
        result = diagnosis_service.chat(req.messages, req.code)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class EvaluateRequest(BaseModel):
    code: str
    problem_statement: str

@app.post("/api/evaluate")
def evaluate_code(req: EvaluateRequest):
    try:
        result = diagnosis_service.evaluate(req.code, req.problem_statement)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/learn/{filename}")
def generate_learning_guide(filename: str):
    content_data = parser.parse_file(filename)
    if not content_data:
        raise HTTPException(status_code=404, detail="Content not found")
    
    # Try "Success Looks Like", then "Learning Objectives", then "Key Concepts"
    sections = content_data.get("sections", {})
    criteria = sections.get("Success Looks Like")
    if not criteria:
        criteria = sections.get("Learning Objectives")
    if not criteria:
        criteria = sections.get("Key Concepts", "General Spring Security concepts")
        
    topic = content_data.get("metadata", {}).get("Topic", filename)
    
    try:
        guide = ai_service.generate_learning_content(topic, criteria)
        return {"content": guide}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
