#!/usr/bin/env python3
"""
CLUB SPACIA - turn VIP names into hashes for docs/club/club.js
================================================================
The page never contains the names themselves, only these hashes.
Usage (names one per line, kept OFF the repo):
    python scripts/club_vip_hash.py < vip_names.txt
Paste the printed list into VIP_HASHES in docs/club/club.js.
The normalising here must match vipKey() in club.js.
"""
import hashlib
import re
import sys
import unicodedata

SALT = "club-spacia-vip:"


def vip_key(name: str) -> str:
    s = unicodedata.normalize("NFKC", name)  # full-width -> half-width, ™ -> TM
    s = s.lower()
    s = re.sub(r"\s+", "", s)  # every space, also inside the name
    s = "".join(chr(ord(c) + 0x60) if 0x3041 <= ord(c) <= 0x3096 else c for c in s)  # hiragana -> katakana
    return s


def vip_hash(name: str) -> str:
    return hashlib.sha256((SALT + vip_key(name)).encode("utf-8")).hexdigest()


if __name__ == "__main__":
    names = [l.strip() for l in sys.stdin if l.strip()]
    print(",\n".join(f'  "{vip_hash(n)}"' for n in names))
