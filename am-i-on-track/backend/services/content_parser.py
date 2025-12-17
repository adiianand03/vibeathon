import os
import re
from typing import List, Dict, Optional

# Path to the spring-security data
# In a real app, this might be configured via env var, but for this prototype we hardcode or use a relative path if possible.
# Given the user context: c:/Users/adityaanand.g/Downloads/Vibe-a-thon/spring-security
DATA_PATH = r"c:/Users/adityaanand.g/Downloads/Vibe-a-thon/spring-security"

class ContentParser:
    def __init__(self, data_path: str = DATA_PATH):
        self.data_path = data_path

    def get_days(self) -> List[str]:
        """Returns a list of available days based on filenames."""
        files = os.listdir(self.data_path)
        days = set()
        for f in files:
            if f.startswith("day") and f.endswith(".md"):
                # Extract 'dayX'
                match = re.search(r"(day\d+)", f)
                if match:
                    days.add(match.group(1))
        return sorted(list(days))

    def get_sessions(self, day: str) -> List[Dict]:
        """Returns sessions for a given day."""
        files = os.listdir(self.data_path)
        sessions = []
        for f in files:
            if f.startswith(day) and f.endswith(".md"):
                # Parse metadata to get details
                content = self.parse_file(f)
                sessions.append({
                    "id": f.replace(".md", ""),
                    "title": content.get("metadata", {}).get("Topic", "Unknown Session"),
                    "duration": content.get("metadata", {}).get("Duration", "Unknown")
                })
        return sorted(sessions, key=lambda x: x["id"])

    def parse_file(self, filename: str) -> Dict:
        """Parses a specific markdown file into structured data."""
        filepath = os.path.join(self.data_path, filename)
        if not os.path.exists(filepath):
            return {}

        with open(filepath, 'r', encoding='utf-8') as f:
            text = f.read()

        data = {
            "metadata": {},
            "sections": {}
        }

        # 1. Parse Metadata (Header)
        # Looks for lines starting with Key: Value at the top
        lines = text.split('\n')
        for line in lines:
            line = line.strip()
            if not line:
                continue
            if line.startswith('#'):
                # Ignore the specific header "Session Metadata" or just skip it if it's the first line
                if "Session Metadata" in line:
                    continue
                break # End of metadata section usually
            if ':' in line:
                key, val = line.split(':', 1)
                data["metadata"][key.strip()] = val.strip()

        # 2. Parse Sections (Learning Objectives, Key Concepts, etc.)
        # We'll use a simple regex or line scanning
        current_section = None
        buffer = []
        
        for line in lines:
            if line.startswith('## '):
                if current_section:
                    data["sections"][current_section] = '\n'.join(buffer).strip()
                current_section = line.replace('## ', '').strip()
                buffer = []
            elif current_section:
                buffer.append(line)
        
        # Add the last section
        if current_section:
            data["sections"][current_section] = '\n'.join(buffer).strip()

        # 3. Post-process specific sections for the UI
        # "Focus On" -> Key Concepts
        if "Key Concepts" in data["sections"]:
            data["focus_on"] = [
                line.replace('- **', '').replace('**', '').replace('-', '').split(':')[0].strip()
                for line in data["sections"]["Key Concepts"].split('\n')
                if line.strip().startswith('-')
            ]
        
        # "Success Looks Like" -> Learning Objectives
        if "Learning Objectives" in data["sections"]:
            data["success_looks_like"] = [
                line.replace('-', '').strip()
                for line in data["sections"]["Learning Objectives"].split('\n')
                if line.strip().startswith('-')
            ]
            
        if "Code Context" in data["sections"]:
            # Extract relevant files
            relevant_files_text = data["sections"]["Code Context"]
            # Regex to find items in list: - `filename` or - filename
            # We want to capture the path inside the backticks or just the word
            matches = re.findall(r"-\s+(?:`([^`]+)`|([^\n\r]+))", relevant_files_text)
            
            # Flatten matches (findall returns tuples)
            file_paths = []
            for m in matches:
                path = m[0] if m[0] else m[1]
                if path:
                    file_paths.append(path.strip())
            
            data["relevant_files"] = file_paths
            
            # Try to read the content of the first file that exists
            data["code_context"] = None
            for rel_path in file_paths:
                # Sanitize path
                clean_path = rel_path.strip().replace('/', os.sep).replace('\\', os.sep)
                # Try finding it relative to data_path
                full_path = os.path.join(self.data_path, clean_path)
                
                # If not found, try recursive search if it's a source file
                if not os.path.exists(full_path) and "src" in clean_path:
                     # Attempt to find it by walking (fallback)
                     basename = os.path.basename(clean_path)
                     for root, dirs, files in os.walk(self.data_path):
                         if basename in files:
                             full_path = os.path.join(root, basename)
                             break
                
                if os.path.exists(full_path) and os.path.isfile(full_path):
                    try:
                        with open(full_path, 'r', encoding='utf-8') as code_f:
                            data["code_context"] = {
                                "filename": rel_path,
                                "content": code_f.read()
                            }
                        break # Found one, stop
                    except Exception as e:
                        print(f"Error reading code file {full_path}: {e}")

        # Extract "Hands-On Tasks" as the Problem Statement
        if "Hands-On Tasks" in data["sections"]:
            data["problem_statement"] = data["sections"]["Hands-On Tasks"]
        else:
             # Fallback if specific section is missing
            data["problem_statement"] = "Follow the instructions in the markdown content."

        return data

if __name__ == "__main__":
    # Test
    parser = ContentParser()
    print(parser.get_days())
    print(parser.parse_file("day1_session1.md"))
