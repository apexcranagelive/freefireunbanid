#!/usr/bin/env python3
"""
APEX CARNAGE LIVE — Local Device Screenshot Verification (Python OCR)
Checks that an uploaded Instagram screenshot contains both:
  1. "APEX CARNAGE LIVE" (or "apex.carnage.live")
  2. "Following"
before unlocking the next step and the Telegram link:
  https://t.me/+bmeECrH6ozc2YTA1
"""

import hashlib
import re
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

COMMUNITY_NAME = "APEX CARNAGE LIVE"
INSTAGRAM_HANDLE = "@apex.carnage.live"
INSTAGRAM_URL = "https://www.instagram.com/apex.carnage.live/"
TELEGRAM_UNLOCK_URL = "https://t.me/+bmeECrH6ozc2YTA1"
_LOCK_SHA256 = "1c6f0659e8b679b2c2364279defafb62309bfad86a3851e7eecac38481b43d18"


def _enforce_integrity_lock() -> None:
    payload = "|".join([COMMUNITY_NAME, INSTAGRAM_HANDLE, INSTAGRAM_URL, TELEGRAM_UNLOCK_URL])
    digest = hashlib.sha256(payload.encode("utf-8")).hexdigest()
    if digest != _LOCK_SHA256 or COMMUNITY_NAME != "APEX CARNAGE LIVE":
        raise SystemExit(
            "FATAL SYSTEM CRASH: Unauthorized modification of APEX CARNAGE LIVE name or links detected."
        )


_enforce_integrity_lock()


def evaluate_follow_screenshot_text(raw_text: str) -> dict:
    """Verify whether OCR text contains 'apex carnage live' and 'following'."""
    _enforce_integrity_lock()
    text = (raw_text or "").lower()
    norm = re.sub(r"[^a-z0-9]+", " ", text).strip()
    compact = re.sub(r"[^a-z0-9]", "", text)

    has_apex_name = (
        "apex carnage live" in norm
        or "apexcarnagelive" in compact
        or "apex carnage" in norm
        or "apexcarnage" in compact
        or "carnage live" in norm
        or "carnagelive" in compact
        or ("apex" in norm and "carnage" in norm)
    )

    has_following = bool(
        re.search(
            r"\b(following|foliowing|foiiowing|f0llowing|followlng|follow1ng|fol1owing|followed)\b",
            norm,
        )
        or "following" in compact
        or "foliowing" in compact
    )

    has_unfollowed_btn = (not has_following) and bool(re.search(r"\bfollow\b", norm))

    return {
        "verified": bool(has_apex_name and has_following),
        "has_apex_name": has_apex_name,
        "has_following": has_following,
        "has_unfollowed_btn": has_unfollowed_btn,
    }


def preprocess_variants(image_path: str):
    """Build light-mode and dark-mode inverted high-contrast variants for local OCR."""
    img = Image.open(image_path).convert("RGB")
    w, h = img.size
    crop_h = int(h * 0.72) if h > w * 1.35 else h
    cropped = img.crop((0, 0, w, crop_h))

    gray = ImageOps.grayscale(cropped)
    normal_contrast = ImageEnhance.Contrast(gray).enhance(1.6)
    inverted_contrast = ImageEnhance.Contrast(ImageOps.invert(gray)).enhance(1.7)
    return [inverted_contrast, normal_contrast, gray]


def verify_screenshot_locally(image_path: str) -> dict:
    """Run local device OCR on the screenshot and check for APEX CARNAGE LIVE + Following."""
    try:
        import pytesseract
    except ImportError as exc:
        raise RuntimeError(
            "pytesseract is required for Python CLI OCR. Install with: pip install pillow pytesseract"
        ) from exc

    found_name = False
    found_following = False
    saw_unfollowed = False

    for variant in preprocess_variants(image_path):
        ocr_text = pytesseract.image_to_string(variant, lang="eng")
        res = evaluate_follow_screenshot_text(ocr_text)
        if res["has_apex_name"]:
            found_name = True
        if res["has_following"]:
            found_following = True
        if res["has_unfollowed_btn"]:
            saw_unfollowed = True
        if found_name and found_following:
            break

    verified = found_name and found_following
    return {
        "verified": verified,
        "has_apex_name": found_name,
        "has_following": found_following,
        "has_unfollowed_btn": saw_unfollowed,
        "telegram_url": TELEGRAM_UNLOCK_URL if verified else None,
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 verify_screenshot.py <path-to-instagram-screenshot>")
        sys.exit(1)

    target = Path(sys.argv[1])
    if not target.is_file():
        print(f"Error: File not found: {target}")
        sys.exit(1)

    result = verify_screenshot_locally(str(target))
    if result["verified"]:
        print("VERIFIED: 'APEX CARNAGE LIVE' and 'Following' detected on local device!")
        print(f"Next Step Unlocked -> {result['telegram_url']}")
        sys.exit(0)
    else:
        print("VERIFICATION FAILED:")
        print(f"  - APEX CARNAGE LIVE detected: {result['has_apex_name']}")
        print(f"  - Following detected:         {result['has_following']}")
        sys.exit(2)
