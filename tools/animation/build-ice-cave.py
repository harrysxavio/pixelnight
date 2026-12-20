"""Legacy entry point. Export the approved drawing sources instead of overwriting them with primitives."""
from pathlib import Path
import subprocess

if __name__ == "__main__":
    subprocess.run(["node", str(Path(__file__).with_name("nival.cjs"))], check=True)
