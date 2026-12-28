"""Run the same indoor GPS scenarios as the release workflow in both renderers."""
from pathlib import Path
import subprocess
import sys

if __name__ == '__main__':
    page = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
    for suite in ('indoor2d.py', 'indoor3d.py'):
        subprocess.run([sys.executable, '-u', str(Path(__file__).with_name(suite)), page], check=True)

