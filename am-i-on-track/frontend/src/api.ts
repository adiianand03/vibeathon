export const API_BASE = "http://localhost:8000/api";

export interface Day {
    id: string;
    label: string;
}

export interface Session {
    id: string;
    title: string;
    duration: string;
}

export interface CodeContext {
    filename: string;
    content: string;
}

export interface ContentMetadata {
    [key: string]: string;
}

export interface Content {
    metadata: ContentMetadata;
    sections: { [key: string]: string };
    problem_statement?: string;
    focus_on?: string[];
    success_looks_like?: string[];
    relevant_files?: string[];
    code_context?: CodeContext;
}

export interface Question {
    id: number;
    question: string;
    options: string[];
    correct: string;
    explanation: string;
}

export interface Quiz {
    questions: Question[];
}

export async function fetchDays(): Promise<string[]> {
    const res = await fetch(`${API_BASE}/days`);
    if (!res.ok) throw new Error("Failed to fetch days");
    const data = await res.json();
    return data.days;
}

export async function fetchSessions(dayId: string): Promise<Session[]> {
    const res = await fetch(`${API_BASE}/days/${dayId}/sessions`);
    if (!res.ok) throw new Error("Failed to fetch sessions");
    const data = await res.json();
    return data.sessions;
}

export async function fetchContent(filename: string): Promise<Content> {
    const res = await fetch(`${API_BASE}/content/${filename}`);
    if (!res.ok) throw new Error("Failed to fetch content");
    return res.json();
}

export async function generateQuiz(filename: string): Promise<Quiz> {
    const res = await fetch(`${API_BASE}/quiz/${filename}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: "", error: "" }),
    });
    if (!res.ok) throw new Error("Failed to generate quiz");
    return res.json();
}

export interface DiagnosisResponse {
    classification: string;
    message: string;
}

export interface SolutionResponse {
    solution: string;
}

export async function diagnoseError(code: string, error: string): Promise<DiagnosisResponse> {
    const res = await fetch(`${API_BASE}/diagnose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, error }),
    });
    if (!res.ok) throw new Error("Failed to diagnose error");
    return res.json();
}

export async function solveError(code: string, error: string): Promise<SolutionResponse> {
    const res = await fetch(`${API_BASE}/solve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, error }),
    });
    if (!res.ok) throw new Error("Failed to solve error");
    return res.json();
}

export interface EvaluateResponse {
    status: "PASS" | "FAIL";
    output: string;
    feedback?: string;
}

export interface ChatResponse {
    message: string;
}

export interface ChatMessage {
    role: "user" | "assistant";
    content: string;
}

export async function chatWithCoach(messages: ChatMessage[], code: string): Promise<ChatResponse> {
    const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, code }),
    });
    if (!res.ok) throw new Error("Failed to chat");
    return res.json();
}

export async function evaluateCode(code: string, problem_statement: string): Promise<EvaluateResponse> {
    const res = await fetch(`${API_BASE}/evaluate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, problem_statement }),
    });
    if (!res.ok) throw new Error("Failed to evaluate code");
    return res.json();
}

export interface LearningResponse {
    content: string;
}

export async function fetchLearningContent(filename: string): Promise<LearningResponse> {
    const res = await fetch(`${API_BASE}/learn/${filename}`, {
        method: "POST",
    });
    if (!res.ok) throw new Error("Failed to generate learning content");
    return res.json();
}
