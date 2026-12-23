"""Print the local link for a feedback file without its comment."""
import json
import sys
from pathlib import Path
from urllib.parse import quote

note = json.loads(Path(sys.argv[1]).read_text())
state = {k: note[k] for k in ('design','lighting','curtain','room','mode','sheet','layers','height','camera','target','zoom','overlay') if k in note}
print('http://127.0.0.1:4611/#view=' + quote(json.dumps(state,separators=(',',':'))))
