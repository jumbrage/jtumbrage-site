#!/usr/bin/env python3
"""WCAG contrast check for the palette pairs used in site.css."""

def lum(hexc):
    hexc = hexc.lstrip("#")
    rgb = [int(hexc[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]

def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)

PAIRS = [
    ("ink on bone", "#1c1a17", "#f3eee5"),
    ("ink-2 on bone", "#3b362f", "#f3eee5"),
    ("muted on bone", "#5d564c", "#f3eee5"),
    ("muted on tint (#ebe4d7)", "#5d564c", "#ebe4d7"),
    ("accent on bone", "#842a20", "#f3eee5"),
    ("button text on accent", "#fbf6ee", "#842a20"),
    ("muted on paper", "#5d564c", "#faf7f1"),
    ("input border vs paper (UI, ≥3)", "#8a7f6d", "#faf7f1"),
    ("dashed disabled border (decorative)", "#d6cdbd", "#f3eee5"),
]
for name, fg, bg in PAIRS:
    r = ratio(fg, bg)
    print(f"{r:5.2f}:1  {'AA' if r >= 4.5 else 'AA-large/UI' if r >= 3 else 'FAIL'}  {name}")
