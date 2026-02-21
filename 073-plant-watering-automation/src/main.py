import uvicorn
import os
import sys

# Ensure src is in path if run directly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))

    # Use reload only if explicitly requested, otherwise production mode
    reload = os.getenv("RELOAD", "False").lower() == "true"

    uvicorn.run("src.web:app", host=host, port=port, reload=reload)
