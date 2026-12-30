"""Create a server product bundle with no developer hub, tests or demo routes."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
out = root / "dist" / "FrameKit-web.zip"
out.parent.mkdir(exist_ok=True)
entries = ["guides/*.html","guides/library.css","guides/library.js","start.py", "AUTH.md", "account/*", "index.html", "landing/index.html", "landing/style.css", "landing/atlas.css", "landing/showcase.css",
           "landing/v5.css", "landing/v6.css", "landing/finish.css", "assets/campaign.js",
           "landing/app.js", "landing/flow.js", "landing/showcase.js", "landing/atlas.js", "landing/v5.js",
           "landing/LICENSES.txt", "landing/media/*", "landing/covers/*", "studio/index.html",
           "studio/*.js", "studio/*.css", "studio/*.ttf", "studio/*.txt",
           "studio/*.jpg", "studio/*.png", "studio/brands/*",
           "assets/framekit.svg", "assets/icons/**/*", "assets/directions.js",
           "assets/ink.*","assets/compare.*", "assets/market.*", "assets/picks.*", "assets/sample.js",
           "assets/tokens.css", "assets/wire.css"]
with ZipFile(out, "w", ZIP_DEFLATED, compresslevel=6) as bundle:
    for pattern in entries:
        files = sorted(path for path in root.glob(pattern) if path.is_file())
        if not files:
            raise FileNotFoundError(pattern)
        for path in files:
            bundle.write(path, path.relative_to(root))
print(out)
