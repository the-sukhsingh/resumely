"""Regenerate webfont subsets with: pip install fonttools brotli; python scripts/subset-webfonts.py."""
from pathlib import Path
from fontTools import subset

root = Path(__file__).resolve().parent.parent
for family in ("Geist", "GeistMono"):
    options = subset.Options()
    options.flavor = "woff2"
    source = root / f"public/fonts/{family}-Variable.woff2"
    target = root / f"src/assets/{family}-latin.woff2"
    target.parent.mkdir(exist_ok=True)
    font = subset.load_font(str(source), options)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=list(range(256)) + list(range(0x2000, 0x2070)) + [0x03B5, 0x20AC, 0x2122, 0x2192, 0x2197, 0x2212, 0x2318])
    subsetter.subset(font)
    subset.save_font(font, str(target), options)
    print(f"{family}: {source.stat().st_size:,} -> {target.stat().st_size:,} bytes")
