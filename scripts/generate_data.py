#!/usr/bin/env python3
"""Generate static Quran data files (Arabic + Bengali) from alquran.cloud downloads."""
import json
import os
import re

BN_NAMES = [
    "ফাতিহা", "বাকারা", "আলে ইমরান", "নিসা", "মায়েদা", "আনআম", "আরাফ", "আনফাল",
    "তাওবা", "ইউনুস", "হুদ", "ইউসুফ", "আর-রাদ", "ইব্রাহীম", "আল-হিজর", "আন-নাহল",
    "আল-ইসরা", "আল-কাহফ", "মারইয়াম", "ত্বহা", "আল-আনবিয়া", "আল-হজ্ব", "আল-মু'মিনূন",
    "আন-নূর", "আল-ফুরক্বান", "আশ-শু'আরা", "আন-নামল", "আল-কাসাস", "আল-আনকাবূত",
    "আর-রুম", "লুকমান", "আস-সাজদা", "আল-আহজাব", "সাবা", "ফাতির", "ইয়াসীন",
    "আস-সাফফাত", "সাদ", "আজ-জুমার", "গাফির", "ফুসসিলাত", "আশ-শুরা", "যুখরুফ",
    "আদ-দুখান", "আল-জাসিয়া", "আল-আহকাফ", "মুহাম্মদ", "আল-ফাতহ", "আল-হুজুরাত",
    "কাফ", "যারিয়াত", "আত-তূর", "আন-নাজম", "আল-কামার", "আর-রাহমান", "আল-ওয়াকিয়া",
    "আল-হাদীদ", "আল-মুজাদিলা", "আল-হাশর", "মুমতাহিনা", "আস-সাফ", "আল-জুমআ",
    "মুনাফিকূন", "আত-তাগাবুন", "আত-তালাক", "আত-তাহরীম", "আল-মুলক", "আল-কালাম",
    "আল-হাক্কাহ", "আল-মাআরিজ", "নূহ", "আল-জিন্ন", "আল-মুজ্জাহিল", "আল-মুদ্দাসসির",
    "আল-কিয়ামাহ", "আল-ইনসান", "আল-মুরসালাত", "আন-নাবা", "আন-নাজিয়াত", "আবাসা",
    "আত-তাক্বীর", "আল-ইনফিতার", "আল-মুতাফিফীন", "আল-ইনশিকাক", "আল-বুরূজ",
    "আত-তারিক", "আল-আলা", "আল-গাশিয়া", "আল-ফজর", "আল-বালাদ", "আশ-শামস",
    "আল-লাইল", "আদ-দুহা", "আশ-শারহ", "আত-তীন", "আল-আলাক", "আল-কাদর",
    "আল-বায়্যিনা", "আজ-জালজালা", "আল-আদিয়াত", "আল-কারিয়া", "আত-তাক্বাসুর",
    "আল-আসর", "আল-হুমজা", "আল-ফীল", "কুরাইশ", "আল-মা-উন", "আল-কাওয়সার",
    "আল-কাফিরূন", "আন-নাসর", "আল-মাসাদ", "আল-ইখলাস", "আল-ফালাক", "আন-নাস",
]

BASMALA_CLEAN = "بسم الله الرحمن الرحيم"
DIACRITICS = set(range(0x064B, 0x0660)) | {0x0670}


def strip_basmala(text: str) -> str:
    """Strip a leading basmala using a diacritic-normalized prefix match."""
    clean_chars = []
    orig_index = []
    for i, ch in enumerate(text):
        if ord(ch) not in DIACRITICS:
            clean_chars.append(ch)
            orig_index.append(i)
    clean = "".join(clean_chars)
    if clean.startswith(BASMALA_CLEAN):
        if len(clean) == len(BASMALA_CLEAN):
            return ""
        end_orig = orig_index[len(BASMALA_CLEAN)]
        return text[end_orig:].lstrip()
    return text

ar = json.load(open("/tmp/quran/ar.json"))["data"]["surahs"]
bn = json.load(open("/tmp/quran/bn.json"))["data"]["surahs"]
assert len(ar) == 114 and len(bn) == 114 and len(BN_NAMES) == 114

os.makedirs("src/data/surah", exist_ok=True)
index = []
warnings = []
for s in ar:
    n = s["number"]
    b = bn[n - 1]
    assert len(s["ayahs"]) == len(b["ayahs"]), f"ayah count mismatch surah {n}"
    ayahs = []
    for a, ba in zip(s["ayahs"], b["ayahs"]):
        text = a["text"].replace("\ufeff", "").strip()
        if n not in (1, 9) and a["numberInSurah"] == 1:
            new = strip_basmala(text)
            if new == text:
                warnings.append(f"surah {n}: basmala not stripped: {text[:60]}")
            text = new
        ayahs.append(
            {
                "n": a["numberInSurah"],
                "ar": text,
                "bn": ba["text"].strip(),
                "juz": a["juz"],
                "page": a["page"],
                "sajda": bool(a.get("sajda")),
            }
        )
    surah = {
        "number": n,
        "name": s["name"],
        "englishName": s["englishName"],
        "englishNameTranslation": s["englishNameTranslation"],
        "revelationType": s["revelationType"].lower(),
        "bengaliName": BN_NAMES[n - 1],
        "ayahCount": len(ayahs),
        "pageStart": ayahs[0]["page"],
        "pageEnd": ayahs[-1]["page"],
        "juzStart": ayahs[0]["juz"],
        "juzEnd": ayahs[-1]["juz"],
        "hasBasmala": n != 9,
        "ayahs": ayahs,
    }
    with open(f"src/data/surah/{n:03d}.json", "w", encoding="utf-8") as f:
        json.dump(surah, f, ensure_ascii=False, separators=(",", ":"))
    index.append({k: v for k, v in surah.items() if k != "ayahs"})

with open("src/data/surahs.json", "w", encoding="utf-8") as f:
    json.dump(index, f, ensure_ascii=False, separators=(",", ":"))

total_ayahs = sum(s["ayahCount"] for s in index)
print(f"Generated {len(index)} surahs, {total_ayahs} ayahs")
for w in warnings:
    print("WARN", w)
