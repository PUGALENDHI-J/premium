#!/usr/bin/env python3
"""Build the curated, locally hosted image pool and runtime photo map."""

from __future__ import annotations

import hashlib
import json
import time
from pathlib import Path, PurePosixPath

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
PHOTO_ROOT = ROOT / "assets" / "images" / "photos"
OPENVERSE_DIR = PHOTO_ROOT / "openverse"
CURATED_DIR = PHOTO_ROOT / "curated"
MAP_JS = ROOT / "js" / "photos.js"
ATTRIBUTION_JSON = PHOTO_ROOT / "photo-attribution.json"
LEGACY_ATTRIBUTION_JSON = PHOTO_ROOT / "openverse-attribution.json"
PAGE_SIZE = 24
OUTPUT_SIZE = (1280, 800)

LOCAL_PHOTOS = [
    {"file": "blood-pressure.jpg", "alt": "Clinician measuring a patient's blood pressure", "tags": ["heart", "diabetes", "checkup"]},
    {"file": "blood-sample.jpg", "alt": "Clinician collecting a blood sample", "tags": ["blood", "kidney", "liver", "thyroid", "diabetes", "immunity", "hormonal", "vitamin", "nutrition", "diagnostic"]},
    {"file": "blood-tubes.jpg", "alt": "Blood collection tubes prepared for laboratory testing", "tags": ["blood", "diagnostic", "lab", "thyroid", "hormonal", "kidney", "liver", "diabetes", "immunity", "vitamin"]},
    {"file": "child-checkup.jpg", "alt": "Doctor examining a child during a checkup", "tags": ["kids", "checkup"]},
    {"file": "consultation.jpg", "alt": "Doctor discussing care with a patient", "tags": ["checkup", "women", "men", "seniors", "kids", "heart", "medical"]},
    {"file": "doctor-male.jpg", "alt": "Doctor in clinical clothing", "tags": ["men", "checkup"]},
    {"file": "doctor-portrait.jpg", "alt": "Doctor in a consultation room", "tags": ["checkup", "medical", "allergy", "joint", "immunity"]},
    {"file": "family-senior.jpg", "alt": "Family sharing a meal with fresh produce", "tags": ["checkup", "nutrition"]},
    {"file": "fitness.jpg", "alt": "Person exercising for overall wellness", "tags": ["nutrition", "heart", "diabetes", "wellness"]},
    {"file": "glucose-test.jpg", "alt": "Home blood glucose test", "tags": ["diabetes"]},
    {"file": "lab-centrifuge.jpg", "alt": "Laboratory centrifuge used to prepare samples", "tags": ["blood", "diagnostic", "lab", "thyroid", "hormonal", "kidney", "liver", "diabetes", "immunity", "vitamin"]},
    {"file": "lab-scientist.jpg", "alt": "Scientist working with laboratory samples", "tags": ["lab", "diagnostic", "blood", "thyroid", "hormonal", "kidney", "liver", "diabetes", "immunity", "vitamin"]},
    {"file": "lab-vials.jpg", "alt": "Laboratory sample vials", "tags": ["blood", "diagnostic", "lab", "thyroid", "hormonal", "kidney", "liver", "diabetes", "immunity", "vitamin"]},
    {"file": "medical-team.jpg", "alt": "Healthcare team discussing patient care", "tags": ["checkup", "medical", "women", "men", "seniors"]},
    {"file": "mri-scan.jpg", "alt": "Clinician reviewing a medical scan", "tags": ["bone", "joint", "diagnostic"]},
    {"file": "wellness-yoga.jpg", "alt": "Person practising yoga for wellness", "tags": ["nutrition", "women", "heart", "wellness"]},
    {"file": "women-health.jpg", "alt": "Doctor consulting with a woman", "tags": ["women", "checkup"]},
]

OPENVERSE_PHOTOS = [
    {
        "id": "8cd334bf-6090-4f19-9e64-5d0b37c3d24c",
        "alt": "Nurse examining a child during a routine checkup",
        "tags": ["kids", "checkup"],
    },
    {
        "id": "44891376-4688-445f-a080-504d1755dcaf",
        "alt": "Clinician performing a Doppler ultrasound examination",
        "tags": ["heart", "diagnostic"],
    },
    {
        "id": "53adc70d-3a41-48e1-974c-f8b4a129e704",
        "alt": "Female doctor working with children in a care setting",
        "tags": ["kids", "women", "checkup"],
    },
    {
        "id": "2ec6fb71-e4eb-42af-8c4c-98fab98396a1",
        "alt": "Medical professional reviewing chest X-rays",
        "tags": ["bone", "joint", "diagnostic"],
    },
    {
        "id": "af389f15-c015-42ce-86c3-e1e18090c633",
        "alt": "Doctor examining a child in a medical office",
        "tags": ["kids", "checkup"],
    },
    {
        "id": "be3c694c-cab5-421a-8eca-b84fd3dc0db7",
        "alt": "Female doctor speaking with a patient",
        "tags": ["women", "checkup"],
    },
    {
        "id": "15b6fe30-cda7-46b9-a77c-a1dcf0c8cee9",
        "alt": "Medical professional examining a patient's arm",
        "tags": ["checkup", "medical"],
    },
    {
        "id": "270f6c7d-98b8-4097-949f-dcd7ea47e6e2",
        "alt": "Doctor reviewing an X-ray in a medical office",
        "tags": ["bone", "joint", "diagnostic", "checkup"],
    },
    {
        "id": "828909f8-8378-41cc-a735-9eb803410348",
        "alt": "Doctor consulting with a patient",
        "tags": ["women", "checkup"],
    },
    {
        "id": "127294b0-f97a-469c-a14f-debcc88d74db",
        "alt": "Nurse assisting a patient during a clinical visit",
        "tags": ["seniors", "checkup"],
    },
    {
        "id": "3fd3e2cb-0c94-4594-a63b-ad35e9e070ff",
        "alt": "Scientist working in a diagnostic laboratory",
        "tags": ["lab", "diagnostic", "blood", "thyroid", "hormonal", "kidney", "liver", "diabetes", "immunity", "vitamin"],
    },
]

SECTION_TAGS = {
    "hero-doctor": ["checkup"],
    "promo-athlete": ["wellness", "nutrition"],
    "promo-diabetes": ["diabetes"],
    "promo-hair": ["hair"],
    "promo-vitamin": ["vitamin", "nutrition"],
    "cat-kids": ["kids"],
    "cat-men": ["men"],
    "cat-seniors": ["seniors"],
    "cat-women": ["women"],
    "cond-allergy": ["allergy"],
    "cond-diabetes": ["diabetes"],
    "cond-hair": ["hair"],
    "cond-joint": ["joint"],
    "cond-thyroid": ["thyroid"],
    "sys-blood": ["blood"],
    "sys-bone": ["bone"],
    "sys-heart": ["heart"],
    "sys-hormonal": ["hormonal"],
    "sys-immunity": ["immunity"],
    "sys-kidney": ["kidney"],
    "sys-liver": ["liver"],
    "sys-nutrition": ["nutrition", "vitamin"],
    "sys-respiratory": ["respiratory"],
    "sys-thyroid": ["thyroid"],
    "about-purpose": ["checkup"],
    "about-approach": ["checkup"],
    "about-quality": ["lab"],
    "blog-preventive": ["checkup"],
    "blog-cbc": ["blood"],
    "blog-heart": ["heart"],
    "blog-vitamin": ["vitamin", "nutrition"],
    "blog-preparing": ["lab", "blood"],
    "centre-1": ["lab", "checkup"],
    "centre-2": ["lab", "checkup"],
    "centre-3": ["lab", "checkup"],
    "centre-4": ["lab", "checkup"],
    "centre-5": ["lab", "checkup"],
}

SECTION_GROUPS = [
    ["hero-doctor"],
    ["promo-athlete", "promo-diabetes", "promo-hair", "promo-vitamin"],
    ["cat-kids", "cat-men", "cat-seniors", "cat-women"],
    ["cond-allergy", "cond-diabetes", "cond-hair", "cond-joint", "cond-thyroid"],
    [
        "sys-blood",
        "sys-bone",
        "sys-heart",
        "sys-hormonal",
        "sys-immunity",
        "sys-kidney",
        "sys-liver",
        "sys-nutrition",
        "sys-respiratory",
        "sys-thyroid",
    ],
    ["about-purpose", "about-approach", "about-quality"],
    ["blog-preventive", "blog-cbc", "blog-heart", "blog-vitamin", "blog-preparing"],
    ["centre-1", "centre-2", "centre-3", "centre-4", "centre-5"],
]


def relative_path(path: str) -> Path:
    return ROOT.joinpath(*PurePosixPath(path).parts)


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def jpeg_bytes(source: Path) -> bytes:
    with Image.open(source) as image:
        image = ImageOps.exif_transpose(image)
        if image.mode in ("RGBA", "LA") or "transparency" in image.info:
            rgba = image.convert("RGBA")
            background = Image.new("RGB", rgba.size, "white")
            background.paste(rgba, mask=rgba.getchannel("A"))
            image = background
        else:
            image = image.convert("RGB")
        image = ImageOps.fit(
            image,
            OUTPUT_SIZE,
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.30),
        )
        from io import BytesIO

        output = BytesIO()
        image.save(output, "JPEG", quality=88, optimize=True, progressive=True)
        return output.getvalue()


def openverse_source_records():
    source_file = ATTRIBUTION_JSON if ATTRIBUTION_JSON.exists() else LEGACY_ATTRIBUTION_JSON
    if not source_file.exists():
        raise FileNotFoundError(f"Missing Openverse source record: {source_file}")
    document = json.loads(source_file.read_text(encoding="utf-8"))
    records = {}
    for key, record in document.get("photos", {}).items():
        openverse_id = record.get("openverse_id")
        if not openverse_id and key.startswith("openverse:"):
            openverse_id = key.removeprefix("openverse:")
        source_file = record.get("source_file") or record.get("file")
        if openverse_id and source_file:
            records[openverse_id] = (record, relative_path(source_file))
    return records


def load_curated_assets():
    source_records = openverse_source_records()
    assets = []
    attribution = {}
    seen_hashes = set()

    definitions = []
    for item in LOCAL_PHOTOS:
        definitions.append(
            {
                "key": "pexels:" + item["file"],
                "source": relative_path("assets/images/photos/" + item["file"]),
                "alt": item["alt"],
                "tags": item["tags"],
                "provider": "Pexels",
                "license": "Pexels License",
                "license_url": "https://www.pexels.com/license/",
                "title": item["alt"],
            }
        )

    for item in OPENVERSE_PHOTOS:
        record_and_path = source_records.get(item["id"])
        if not record_and_path:
            raise ValueError(f"Openverse image {item['id']} is missing from attribution data")
        record, source = record_and_path
        definitions.append(
            {
                "key": "openverse:" + item["id"],
                "openverse_id": item["id"],
                "source": source,
                "alt": item["alt"],
                "tags": item["tags"],
                "provider": "Openverse / Wikimedia Commons",
                "license": record.get("license", ""),
                "license_version": record.get("license_version", ""),
                "license_url": record.get("license_url", ""),
                "source_url": record.get("source_url", ""),
                "landing_page": record.get("landing_page", ""),
                "creator": record.get("creator", ""),
                "title": record.get("title", ""),
                "attribution": record.get("attribution", ""),
            }
        )

    CURATED_DIR.mkdir(parents=True, exist_ok=True)
    for item in definitions:
        if not item["source"].is_file():
            raise FileNotFoundError(f"Curated source image is missing: {item['source']}")
        data = jpeg_bytes(item["source"])
        digest = sha256(data)
        if digest in seen_hashes:
            raise ValueError(f"Curated sources contain duplicate image bytes: {item['key']}")
        seen_hashes.add(digest)
        filename = f"cur-{digest[:20]}.jpg"
        target = CURATED_DIR / filename
        if not target.exists() or sha256(target.read_bytes()) != digest:
            target.write_bytes(data)
        photo = {
            "id": item["key"],
            "src": (PHOTO_ROOT / "curated" / filename).relative_to(ROOT).as_posix(),
            "alt": item["alt"],
            "tags": sorted(set(item["tags"])),
            "title": item["title"],
            "sha256": digest,
        }
        assets.append(photo)
        attribution[item["key"]] = {
            "file": photo["src"],
            "source_file": item["source"].relative_to(ROOT).as_posix(),
            "openverse_id": item.get("openverse_id", ""),
            "provider": item["provider"],
            "alt": item["alt"],
            "title": item["title"],
            "tags": photo["tags"],
            "license": item["license"],
            "license_version": item.get("license_version", ""),
            "license_url": item["license_url"],
            "source_url": item.get("source_url", ""),
            "landing_page": item.get("landing_page", ""),
            "creator": item.get("creator", ""),
            "attribution": item.get("attribution", ""),
            "sha256": digest,
        }
    return assets, attribution


def assign_sections(assets):
    sections = {}
    for group in SECTION_GROUPS:
        pending = []
        for key in group:
            tags = set(SECTION_TAGS[key])
            ranked = sorted(
                assets,
                key=lambda photo: (
                    len(tags.intersection(photo["tags"])),
                    "lab" in photo["tags"],
                    photo["id"],
                ),
                reverse=True,
            )
            matching_count = sum(bool(tags.intersection(photo["tags"])) for photo in assets)
            pending.append((key, tags, ranked, matching_count))
        pending.sort(key=lambda entry: (entry[3], entry[0]))
        used = set()
        for key, _tags, ranked, _matching_count in pending:
            photo = next((candidate for candidate in ranked if candidate["id"] not in used), None)
            if photo is None:
                raise ValueError(f"Not enough curated images for section group containing {key}")
            sections[key] = {"src": photo["src"], "alt": photo["alt"]}
            used.add(photo["id"])
    return sections


def make_map_js(products, assets, sections):
    product_info = {
        item["id"]: {"tags": item.get("tags", []), "type": item.get("type", "")}
        for item in products
    }
    payload = lambda value: json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return (
        "window.GLPhotos = (() => {\n"
        f"  const photos = {payload(assets)};\n"
        f"  const products = {payload(product_info)};\n"
        f"  const sections = {payload(sections)};\n"
        "  const itemTags = item => (item && item.tags) || (products[item && item.id] || {}).tags || [];\n"
        "  const score = (item, photo) => {\n"
        "    const tags = itemTags(item);\n"
        "    let value = photo.tags.reduce((total, tag) => total + (tags.includes(tag) ? 12 : 0), 0);\n"
        "    const type = (item && item.type) || (products[item && item.id] || {}).type;\n"
        "    if (type === 'checkup' && photo.tags.includes('checkup')) value += 5;\n"
        "    if (type !== 'checkup' && (photo.tags.includes('lab') || photo.tags.includes('diagnostic'))) value += 6;\n"
        "    return value;\n"
        "  };\n"
        "  const ranked = item => photos.map(photo => ({ photo, score: score(item, photo) }))\n"
        "    .sort((a, b) => b.score - a.score || a.photo.id.localeCompare(b.photo.id));\n"
        "  const best = item => ranked(item)[0].photo;\n"
        "  const assignProducts = items => {\n"
        "    if (items.length > photos.length) throw new Error(`Visible product batch has ${items.length} cards but only ${photos.length} curated photos.`);\n"
        "    const pending = items.map((item, index) => {\n"
        "      const choices = ranked(item);\n"
        "      return { item, index, choices, matches: choices.filter(choice => choice.score >= 18).length, best: choices[0].score };\n"
        "    }).sort((a, b) => a.matches - b.matches || b.best - a.best || a.index - b.index);\n"
        "    const used = new Set(), result = {};\n"
        "    for (const entry of pending) {\n"
        "      const photo = entry.choices.find(choice => !used.has(choice.photo.id)).photo;\n"
        "      used.add(photo.id);\n"
        "      result[entry.item.id] = photo;\n"
        "    }\n"
        "    return result;\n"
        "  };\n"
        "  const section = key => sections[key] || null;\n"
        "  return {\n"
        "    source(key) { const photo = section(key); return photo ? photo.src : `assets/images/${key}.svg`; },\n"
        "    alt(key) { const photo = section(key); return photo ? photo.alt : ''; },\n"
        "    forProduct(item) { return best(item).src; },\n"
        "    altForProduct(item) { return best(item).alt; },\n"
        "    assignProducts,\n"
        "  };\n"
        "})();\n"
    )


def parse_products():
    source = (ROOT / "js" / "data.js").read_text(encoding="utf-8")
    import re

    match = re.search(r"const\s+PRODUCTS\s*=\s*(\[.*?\]);", source, re.S)
    if not match:
        raise ValueError("Could not find PRODUCTS in js/data.js")
    products = json.loads(match.group(1))
    if not products:
        raise ValueError("The catalogue is empty")
    return products


def build():
    products = parse_products()
    assets, attribution = load_curated_assets()
    if len(assets) < PAGE_SIZE:
        raise ValueError(f"At least {PAGE_SIZE} curated images are required, found {len(assets)}")
    if set(SECTION_TAGS) != {key for group in SECTION_GROUPS for key in group}:
        raise ValueError("Every section photo key must belong to exactly one visible group")

    sections = assign_sections(assets)
    MAP_JS.write_text(make_map_js(products, assets, sections), encoding="utf-8", newline="\n")
    ATTRIBUTION_JSON.write_text(
        json.dumps(
            {
                "source": "Locally curated Pexels and Openverse/Wikimedia Commons assets",
                "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "catalogue_items": len(products),
                "visible_product_page_size": PAGE_SIZE,
                "curated_photo_pool": len(assets),
                "section_photo_keys": len(sections),
                "unique_sha256": len({photo["sha256"] for photo in assets}),
                "photos": attribution,
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
        newline="\n",
    )

    live_curated = {Path(photo["src"]).name for photo in assets}
    for old_file in CURATED_DIR.glob("cur-*.jpg"):
        if old_file.name not in live_curated:
            old_file.unlink()
    live_openverse_sources = {
        Path(entry["source_file"]).name
        for key, entry in attribution.items()
        if key.startswith("openverse:")
    }
    for old_file in OPENVERSE_DIR.glob("ov-*.jpg"):
        if old_file.name not in live_openverse_sources:
            old_file.unlink()
    if LEGACY_ATTRIBUTION_JSON.exists():
        LEGACY_ATTRIBUTION_JSON.unlink()

    print(
        f"Built a curated pool of {len(assets)} photos for {len(products)} catalogue items "
        f"and {len(sections)} section keys. Catalogue pages use {PAGE_SIZE} distinct photos per page.",
        flush=True,
    )


if __name__ == "__main__":
    build()
