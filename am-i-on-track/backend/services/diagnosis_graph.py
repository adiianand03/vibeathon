import os
from typing import TypedDict, Literal
from langgraph.graph import StateGraph, END
from langchain_openai import AzureChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from dotenv import load_dotenv

load_dotenv()

# Define State
class AgentState(TypedDict):
    code: str
    error: str
    classification: str
    response: str

# Initialize LLM
llm = AzureChatOpenAI(
    azure_deployment=os.getenv("AZURE_OPENAI_DEPLOYMENT"),
    api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
    api_key=os.getenv("AZURE_OPENAI_API_KEY"),
    temperature=0
)

# Nodes
def classify_error(state: AgentState):
    code = state["code"]
    error = state["error"]
    
    prompt = f"""
    Analyze the following code and error:
    Code: {code}
    Error: {error}
    
    Classify the error as either "SYNTAX" or "CONCEPTUAL".
    
    SYNTAX: Typo, missing semicolon, wrong method name, import error.
    CONCEPTUAL: Misunderstanding logic, flow, security concepts, wrong usage of variables.
    
    Response must be ONLY one word: SYNTAX or CONCEPTUAL.
    """
    
    msg = llm.invoke([HumanMessage(content=prompt)])
    classification = msg.content.strip().upper()
    return {"classification": classification}

def generate_diagnosis(state: AgentState):
    classification = state["classification"]
    code = state["code"]
    error = state["error"]
    
    prompt = ""
    if classification == "SYNTAX":
        prompt = f"""
        The user has a SYNTAX error in this code:
        {code}
        Error: {error}
        
        Give a gentle hint pointing to the probable line and issue.
        Do NOT rewrite the code.
        Do NOT give the exact solution.
        Just say "This looks like a typo..." or "Check line X...".
        """
    else:
        prompt = f"""
        The user has a CONCEPTUAL error in this code:
        {code}
        Error: {error}
        
        This indicates a gap in understanding.
        Ask a SOCRATIC guiding question to help them realize their mistake.
        Do NOT explain the concept directly.
        Do NOT give the solution.
        Example: "What type does refresh_token() return?" or "Why do we need a filter here?"
        """
        
    msg = llm.invoke([HumanMessage(content=prompt)])
    return {"response": msg.content}

def generate_solution(state: AgentState):
    code = state["code"]
    error = state["error"]
    
    prompt = f"""
    The user has a bug in this code:
    {code}
    Error: {error}
    
    Provide the FIXED code.
    Explain the fix briefly in comments.
    Return ONLY the code block.
    """
    
    msg = llm.invoke([HumanMessage(content=prompt)])
    return {"response": msg.content}

# Graph Construction
workflow = StateGraph(AgentState)

workflow.add_node("classifier", classify_error)
workflow.add_node("generator", generate_diagnosis)
workflow.add_node("solver", generate_solution) # Standalone node for now

workflow.set_entry_point("classifier")

workflow.add_edge("classifier", "generator")
workflow.add_edge("generator", END)

app_graph = workflow.compile()

class DiagnosisService:
    def diagnose(self, code: str, error: str):
        inputs = {"code": code, "error": error, "classification": "", "response": ""}
        result = app_graph.invoke(inputs)
        return {
            "classification": result["classification"],
            "message": result["response"]
        }

    def solve(self, code: str, error: str):
        # Direct generation for "Fix It" feature
        # We can reuse the solver node logic or just invoke it directly.
        # For simplicity, let's use the LLM directly as it's a single step.
        inputs = {"code": code, "error": error, "classification": "SOLVE", "response": ""}
        result = generate_solution(inputs)
        return {
            "solution": result["response"]
        }

    def chat(self, messages: list, code: str):
        # Conversational AI
        # Convert list of dicts to string context for simplicity in this prototype
        # Real impl would use LangGraph memory or proper message history
        
        history = "\n".join([f"{m['role']}: {m['content']}" for m in messages[-6:]]) # Last 6 messages
        
        prompt = f"""
        You are a friendly and helpful coding tutor for a Spring Security workshop.
        
        User's current code:
        {code}
        
        Conversation History:
        {history}
        
        Respond to the user's last message. 
        If they ask for help, give a hint but don't give the full code unless they are very stuck.
        Be encouraging.
        """
        
        msg = llm.invoke([HumanMessage(content=prompt)])
        return {"message": msg.content}

    def evaluate(self, code: str, problem_statement: str):
        # Simulated Code Execution
        prompt = f"""
        You are a Code Evaluator.
        
        Problem Statement:
        {problem_statement}
        
        User's Code:
        {code}
        
        Analyze if the code satisfies the problem statement and is syntactically correct (mostly).
        
        Output JSON ONLY:
        {{
            "status": "PASS" or "FAIL",
            "output": "Simulated terminal output...",
            "feedback": "Short feedback if fail"
        }}
        
        If PASS, output should look like Spring Boot successful startup logs.
        If FAIL, output should look like a Java compilation error or Runtime exception stack trace relevant to the mistake.
        """
        
        msg = llm.invoke([HumanMessage(content=prompt)])
        content = msg.content.strip()
        
        # Cleanup json markdown if present
        if content.startswith("```json"):
            content = content.replace("```json", "").replace("```", "")
        elif content.startswith("```"):
            content = content.replace("```", "")
            
        import json
        try:
            result = json.loads(content)
        except:
             result = {"status": "FAIL", "output": "Error evaluating code. AI returned invalid format.", "feedback": "System Error"}
             
        return result
