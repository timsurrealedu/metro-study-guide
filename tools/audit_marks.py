#!/usr/bin/env python3
"""
Metro Engine v2.0 — audit every Kit.gui / Kit.board mark on its real screenshot.

    python3 tools/audit_marks.py <guide-folder> [--out DIR]

Checks for nearly-blank box interiors (misaligned highlights) and writes zoomed
close-up contact sheets (mark_audit_*.jpg) for fast visual review.
"""
import argparse, math, pathlib, re, sys
from PIL import Image, ImageDraw, ImageStat


def audit_guide(folder: pathlib.Path, out_dir: pathlib.Path) -> int:
    vis_path = folder / "visuals.js"
    if not vis_path.is_file():
        print(f"ERROR: {vis_path} not found")
        return 1
    vis = vis_path.read_text(encoding="utf-8")
    out_dir.mkdir(parents=True, exist_ok=True)

    tiles, blank_warns = [], []
    for m in re.finditer(r'Kit\.(gui|board)\("([\w-]+)",\s*\{', vis):
        vid = m.group(2)
        bstart = m.end() - 1
        depth, bend = 0, bstart
        while bend < len(vis):
            if vis[bend] == "{":
                depth += 1
            elif vis[bend] == "}":
                depth -= 1
                if depth == 0:
                    break
            bend += 1
        block = vis[bstart : bend + 1]

        frames = {
            fm.group(1): fm.group(2)
            for fm in re.finditer(r'"?(\w+)"?:\s*\{\s*"?img"?:\s*"(assets/[^"]+)"', block)
        }
        def_m = re.search(r'^\s*"?img"?:\s*"(assets/[^"]+)"', block, re.M)
        def_img = def_m.group(1) if def_m else None

        step_starts = [sm.start() for sm in re.finditer(r'\{\s*(?:"?frame"?:\s*"\w+",\s*)?"?t"?:\s*"', block)]
        for si, ss in enumerate(step_starts):
            se = step_starts[si + 1] if si + 1 < len(step_starts) else len(block)
            sblk = block[ss:se]
            fr_m = re.search(r'"?frame"?:\s*"(\w+)"', sblk)
            img_rel = frames.get(fr_m.group(1)) if fr_m else def_img
            if not img_rel or not (folder / img_rel).is_file():
                continue
            im = Image.open(folder / img_rel).convert("RGB")
            W, H = im.size

            for mm in re.finditer(r'\{[^}]*"?kind"?:\s*"(box|type|highlight|circle|click)"[^}]*\}', sblk):
                ms, kind = mm.group(0), mm.group(1)
                nums = {k: float(v) for k, v in re.findall(r'"?\b(x|y|w|h|r)"?:\s*([0-9.]+)', ms)}
                lbl_m = re.search(r'"?(?:label|value)"?:\s*"([^"]+)"', ms)
                lbl = lbl_m.group(1)[:22] if lbl_m else kind
                x, y = nums.get("x", 0) * W / 1000, nums.get("y", 0) * H / 1000
                if kind in ("box", "type", "highlight"):
                    bw, bh = nums.get("w", 40) * W / 1000, nums.get("h", 25) * H / 1000
                    rx1, ry1, rx2, ry2 = x, y, x + bw, y + bh
                    cx, cy = (rx1 + rx2) / 2, (ry1 + ry2) / 2
                    if kind in ("box", "highlight") and rx2 > rx1 + 4 and ry2 > ry1 + 4:
                        inner = im.crop((max(0, int(rx1)), max(0, int(ry1)), min(W, int(rx2)), min(H, int(ry2)))).convert("L")
                        std = ImageStat.Stat(inner).stddev[0]
                        if std < 12.0:
                            blank_warns.append(f'{vid} s{si+1} {kind} "{lbl}" has low interior contrast (std={std:.1f}) — check alignment')
                elif kind == "circle":
                    r = nums.get("r", 25) * W / 1000
                    cx, cy = x, y
                    rx1, ry1, rx2, ry2 = x - r, y - r, x + r, y + r
                else:
                    cx, cy = x, y
                    rx1, ry1, rx2, ry2 = x - 18, y - 18, x + 18, y + 18

                pad_x, pad_y = max(70, (rx2 - rx1) * 0.45), max(45, (ry2 - ry1) * 0.65)
                c1x, c1y = max(0, int(rx1 - pad_x)), max(0, int(ry1 - pad_y))
                c2x, c2y = min(W, int(rx2 + pad_x)), min(H, int(ry2 + pad_y))
                crop = im.crop((c1x, c1y, max(c1x + 10, c2x), max(c1y + 10, c2y)))
                draw = ImageDraw.Draw(crop)
                if kind == "circle":
                    draw.ellipse([rx1 - c1x, ry1 - c1y, rx2 - c1x, ry2 - c1y], outline=(0, 255, 140), width=2)
                elif kind == "click":
                    draw.ellipse([cx - c1x - 10, cy - c1y - 10, cx - c1x + 10, cy - c1y + 10], outline=(255, 120, 40), width=2)
                    draw.line([(cx - c1x - 14, cy - c1y), (cx - c1x + 14, cy - c1y)], fill=(255, 120, 40), width=2)
                    draw.line([(cx - c1x, cy - c1y - 14), (cx - c1x, cy - c1y + 14)], fill=(255, 120, 40), width=2)
                else:
                    draw.rectangle([rx1 - c1x, ry1 - c1y, rx2 - c1x, ry2 - c1y], outline=(0, 255, 140), width=2)
                tiles.append((f"{vid} s{si+1} {kind}: {lbl}", crop))

            hm = re.search(r"target:\s*\[([0-9.,\s]+)\]", sblk)
            if hm:
                tx, ty, tw, th = [float(v) for v in hm.group(1).split(",")]
                rx1, ry1, rx2, ry2 = tx * W / 1000, ty * H / 1000, (tx + tw) * W / 1000, (ty + th) * H / 1000
                pad_x, pad_y = max(60, (rx2 - rx1) * 0.3), max(40, (ry2 - ry1) * 0.6)
                c1x, c1y = max(0, int(rx1 - pad_x)), max(0, int(ry1 - pad_y))
                c2x, c2y = min(W, int(rx2 + pad_x)), min(H, int(ry2 + pad_y))
                crop = im.crop((c1x, c1y, c2x, c2y))
                ImageDraw.Draw(crop).rectangle([rx1 - c1x, ry1 - c1y, rx2 - c1x, ry2 - c1y], outline=(80, 200, 255), width=2)
                tiles.append((f"{vid} s{si+1} HOTSPOT", crop))

    for w in blank_warns:
        print("warning:", w)

    if tiles:
        per_sheet = max(1, math.ceil(len(tiles) / 2))
        for idx_s, start in enumerate(range(0, len(tiles), per_sheet), 1):
            chunk = tiles[start : start + per_sheet]
            cols, tw, th = 4, 360, 200
            rows = math.ceil(len(chunk) / cols)
            sheet = Image.new("RGB", (cols * tw, rows * th), (20, 22, 26))
            draw = ImageDraw.Draw(sheet)
            for i, (lbl, crop) in enumerate(chunk):
                crop.thumbnail((tw - 8, th - 24), Image.Resampling.LANCZOS)
                r, c = divmod(i, cols)
                sheet.paste(crop, (c * tw + 4, r * th + 22))
                draw.text((c * tw + 6, r * th + 4), lbl, fill=(255, 220, 100))
            out_p = out_dir / f"mark_audit_{idx_s}.jpg"
            sheet.save(out_p, "JPEG", quality=88)
            print(f"wrote {out_p} ({len(chunk)} marks)")
    print(f"audited {len(tiles)} mark(s) — {len(blank_warns)} low-contrast warning(s)")
    return 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("folder", help="Guide folder containing visuals.js and assets/")
    ap.add_argument("--out", default=None, help="Output directory for mark_audit_*.jpg")
    args = ap.parse_args()
    gdir = pathlib.Path(args.folder)
    odir = pathlib.Path(args.out) if args.out else (gdir / "out" / "audit")
    sys.exit(audit_guide(gdir, odir))
