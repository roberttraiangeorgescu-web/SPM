"""Validate and package the bilingual Play listing using Python's standard library."""
import json
import struct
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
GRAPHICS = ROOT / "store" / "graphics"
LIMITS = {"title": 30, "short_description": 80, "full_description": 4000, "release_notes": 500}
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"


def png_size(file):
    with file.open("rb") as stream:
        header = stream.read(24)
    if len(header) != 24 or header[:8] != PNG_SIGNATURE or header[12:16] != b"IHDR":
        raise ValueError(f"Invalid PNG: {file}")
    return struct.unpack(">II", header[16:24])


def package():
    manifest = ET.parse(ROOT / "android" / "AndroidManifest.xml").getroot()
    version = manifest.attrib["{http://schemas.android.com/apk/res/android}versionCode"]
    listings = json.loads((ROOT / "store" / "listings.json").read_text())
    if set(listings) != {"en-US", "ro"}:
        raise ValueError("Both Play Store locales are required")
    if png_size(GRAPHICS / "icon.png") != (512, 512):
        raise ValueError("Expected a 512 × 512 store icon")
    destination = ROOT / "dist" / "SPM-Play-listing.zip"
    destination.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=destination.parent) as temp:
        candidate = Path(temp) / destination.name
        with ZipFile(candidate, "w", ZIP_DEFLATED) as archive:
            for locale, listing in listings.items():
                base = f"metadata/android/{locale}"
                for key, limit in LIMITS.items():
                    value = listing[key].strip()
                    if not 0 < len(value) <= limit:
                        raise ValueError(f"Invalid {locale} {key} length")
                    name = f"changelogs/{version}.txt" if key == "release_notes" else f"{key}.txt"
                    archive.writestr(f"{base}/{name}", value + "\n")
                localized = GRAPHICS / locale
                if png_size(localized / "feature.png") != (1024, 500):
                    raise ValueError(f"Invalid feature graphic for {locale}")
                archive.write(localized / "feature.png", f"{base}/images/featureGraphic.png")
                archive.write(GRAPHICS / "icon.png", f"{base}/images/icon.png")
                screenshots = sorted(localized.glob("phone-*.png"))
                if not 2 <= len(screenshots) <= 8:
                    raise ValueError(f"Expected 2–8 phone screenshots for {locale}")
                for photo in screenshots:
                    if png_size(photo) != (1080, 1920):
                        raise ValueError(f"Unexpected phone screenshot dimensions: {photo}")
                    archive.write(photo, f"{base}/images/phoneScreenshots/{photo.name}")
            archive.write(ROOT / "docs" / "play-release.md", "publisher-notes.md")
        with ZipFile(candidate) as archive:
            if archive.testzip() is not None:
                raise ValueError("Corrupt listing archive")
        candidate.replace(destination)
    print(destination)


if __name__ == "__main__":
    package()
