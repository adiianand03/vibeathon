import sys
import os

# Add current directory to path so we can import services
sys.path.append(os.getcwd())

from services.content_parser import ContentParser

def test():
    try:
        parser = ContentParser()
        print(f"Data path: {parser.data_path}")
        
        # Test get_days
        days = parser.get_days()
        print(f"Days found: {days}")
        
        # Test get_sessions for Day 1
        if "day1" in days:
            sessions = parser.get_sessions("day1")
            print(f"Sessions for Day 1: {len(sessions)}")
            for s in sessions:
                print(f" - {s['id']}: {s['title']}")
                
            # Test parse_file for first session
            if sessions:
                first_session_id = sessions[0]["id"]
                filename = f"{first_session_id}.md"
                print(f"Parsing {filename}...")
                content = parser.parse_file(filename)
                print("Parse result keys:", content.keys())
                print("Metadata:", content.get("metadata"))
                print("Focus On:", content.get("focus_on"))
                print("Success Looks Like:", content.get("success_looks_like"))
        else:
            print("Day 1 not found.")

    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test()
