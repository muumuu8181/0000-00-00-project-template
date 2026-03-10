import os
import sys

# Ensure root directory is in path for tests so "src" module can be imported
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
