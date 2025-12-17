import os
import json
import random
from typing import List, Dict, Any
from dotenv import load_dotenv
from openai import AzureOpenAI

load_dotenv()

class AIService:
    def __init__(self):
        self.api_key = os.getenv("AZURE_OPENAI_API_KEY")
        self.endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
        self.deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT")
        self.api_version = os.getenv("AZURE_OPENAI_API_VERSION", "2023-05-15")
        
        self.client = None
        if self.api_key and self.endpoint and self.deployment:
            try:
                self.client = AzureOpenAI(
                    api_key=self.api_key,
                    api_version=self.api_version,
                    azure_endpoint=self.endpoint
                )
            except Exception as e:
                print(f"Failed to initialize AzureOpenAI client: {e}")

    def generate_quiz(self, topic: str, content_context: str) -> Dict[str, Any]:
        """
        Generates a 2-question quiz based on the provided content context.
        Returns a dictionary with 'questions'.
        """
        if not self.client:
            print("Azure OpenAI client not initialized. Returning mock quiz.")
            return self._generate_mock_quiz(topic)

        prompt = f"""
        You are an expert technical trainer.
        Create a short 2-question multiple-choice quiz based on the following training content about "{topic}".
        
        The questions should test conceptual understanding, not just syntax memorization.
        Identify specific "Ah-ha" moments or common misconceptions.
        
        Content:
        {content_context[:4000]}  # Truncate to avoid context limit issues
        
        Output must be a valid JSON object with the following structure:
        {{
            "questions": [
                {{
                    "id": 1,
                    "question": "The question text",
                    "options": ["Option A", "Option B", "Option C", "Option D"],
                    "correct": "The correct option text (must match one option exactly)",
                    "explanation": "Why this is correct and others are wrong."
                }},
                ...
            ]
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model=self.deployment,
                messages=[
                    {"role": "system", "content": "You apply Socratic teaching methods. You output JSON only."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                response_format={"type": "json_object"}
            )
            
            result_text = response.choices[0].message.content
            return json.loads(result_text)
            
        except Exception as e:
            print(f"Error generating quiz from AI: {e}")
            return self._generate_mock_quiz(topic)

    def _generate_mock_quiz(self, topic: str) -> Dict[str, Any]:
        """Fallback mock quiz generator."""
        return {
            "questions": [
                {
                    "id": 1,
                    "question": f"Simulation: What is the primary purpose of {topic}?",
                    "options": [
                        "To look cool",
                        "To secure the application",
                        "To increase latency",
                        "To use more RAM"
                    ],
                    "correct": "To secure the application",
                    "explanation": "Security is the main goal."
                },
                {
                    "id": 2,
                    "question": f"Simulation: Which component is key in {topic}?",
                    "options": [
                        "The flux capacitor",
                        "The filter chain",
                        "The warp drive",
                        "The magic wand"
                    ],
                    "correct": "The filter chain",
                    "explanation": "Spring Security relies heavily on standard Servlet Filters."
                }
            ]
        }

    def generate_learning_content(self, topic: str, criteria: str) -> str:
        """
        Generates a 3-paragraph (or bulleted) learning guide based on Success Criteria.
        """
        if not self.client:
            return f"### Learning Guide (Mock)\n\nHere is how to master {topic}...\n(Azure OpenAI not configured)"

        prompt = f"""
        You are an expert technical tutor.
        Create a "Let's Begin with Learning" guide for the topic "{topic}".
        
        Focus specifically on explaining the following "Success Criteria" or "Learning Objectives":
        {criteria}
        
        Format the output as a friendly, engaging markdown tutorial.
        Use analogies where helpful.
        Break it down into sections corresponding to the criteria.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.deployment,
                messages=[
                    {"role": "system", "content": "You are a helpful coding tutor. Output Markdown."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"Error generating learning content: {e}")
            return "## Error\nCould not generate content at this time."
