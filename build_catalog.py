#!/usr/bin/env python3
"""
Сборка каталога «renard. Market» для GitHub Pages — всё в одной плоской папке,
без вложенных каталогов, чтобы файлы можно было загрузить на GitHub с телефона.

Что делает:
  1. находит в этой папке файлы вида <id>-meta.json;
  2. считает размер APK и SHA-256;
  3. уменьшает скриншоты и иконки и вклеивает их в страницы как data-URI
     (страницы работают даже в офлайне);
  4. подставляет base.css и pwa.js в каркасы index.tpl.html / app.tpl.html;
  5. пишет index.html и app.html.

Добавить приложение = положить рядом <id>-meta.json, APK, <id>-icon.png,
скриншоты <id>-1.png, <id>-2.png… и запустить:  python3 build_catalog.py
"""
import base64
import glob
import hashlib
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SHOT_W = 420
SHOT_Q = 82
ICON_PX = 160


def human(n):
    if n < 1024:
        return "%d Б" % n
    kb = n / 1024.0
    if kb < 100:
        return "%.1f КБ" % kb
    if kb < 1024:
        return "%.0f КБ" % kb
    return "%.1f МБ" % (kb / 1024.0)


def data_uri(path, width=None, quality=None):
    if not path or not os.path.exists(path):
        return None
    with open(path, "rb") as f:
        raw = f.read()
    mime = "image/png"
    if width:
        try:
            from PIL import Image
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            if im.width > width:
                h = int(im.height * width / im.width)
                im = im.resize((width, h), Image.LANCZOS)
            out = io.BytesIO()
            im.save(out, "JPEG", quality=quality or 82, optimize=True)
            raw = out.getvalue()
            mime = "image/jpeg"
        except Exception as e:
            sys.stderr.write("  ! Pillow недоступен (%s), вставляю оригинал\n" % e)
    return "data:%s;base64,%s" % (mime, base64.b64encode(raw).decode("ascii"))


def id_from_apk(name):
    """SuperApp-2.1.apk -> ("superapp", "SuperApp", "2.1")"""
    base = os.path.splitext(os.path.basename(name))[0]
    m = re.match(r"^(.*?)[-_ .]?v?(\d+(?:\.\d+)*)$", base)
    title, version = (m.group(1), m.group(2)) if m else (base, "")
    title = title.strip("-_ .") or base
    ident = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "app"
    pretty = title.replace("-", " ").replace("_", " ").strip()
    return ident, pretty, version


def load_apps():
    apps = []
    known_apks = set()
    for meta_path in sorted(glob.glob(os.path.join(ROOT, "*-meta.json"))):
        with open(meta_path, encoding="utf-8") as f:
            meta = json.load(f)
        meta.setdefault("id", os.path.basename(meta_path)[:-len("-meta.json")])
        meta.setdefault("tags", [])
        meta.setdefault("changelog", [])
        meta.setdefault("description", [])
        meta.setdefault("screenshots", [])
        meta.setdefault("minAndroid", "7.0")
        meta.setdefault("updated", "")
        meta.setdefault("developer", "")
        meta.setdefault("package", "")
        meta.setdefault("version", "")
        meta.setdefault("tagline", "")
        meta.setdefault("name", meta["id"])

        # APK: имя из meta или первый *.apk с этим префиксом.
        # Файла может не быть рядом (он уже лежит в репозитории) — тогда
        # размер и SHA-256 берутся прямо из meta, карточка всё равно собирается.
        apk = meta.get("apk")
        if not apk:
            found = sorted(glob.glob(os.path.join(ROOT, meta["id"] + "*.apk")))
            if not found:
                found = sorted(glob.glob(os.path.join(ROOT, "*.apk")))
            if not found and not meta.get("sha256"):
                sys.stderr.write("  ! %s: нет APK, пропускаю\n" % meta["id"])
                continue
            apk = os.path.basename(found[0]) if found else ""
        if not apk:
            apk = "%s-%s.apk" % (meta["id"], meta.get("version", "1.0"))
        meta["apkFile"] = apk
        meta["apk"] = apk
        known_apks.add(apk)
        apk_path = os.path.join(ROOT, apk)
        if os.path.exists(apk_path):
            with open(apk_path, "rb") as f:
                blob = f.read()
            meta["size"] = human(len(blob))
            meta["sha256"] = hashlib.sha256(blob).hexdigest()
        else:
            meta["size"] = meta.get("size") or "—"
            meta["sha256"] = meta.get("sha256") or ""
            sys.stderr.write("  · %s: APK %s нет рядом — размер и SHA-256 из meta\n" % (meta["id"], apk))

        icon = meta.get("icon") or (meta["id"] + "-icon.png")
        meta["icon"] = data_uri(os.path.join(ROOT, icon), width=ICON_PX) or ""

        shots, fulls = [], []
        for s in meta["screenshots"]:
            u = data_uri(os.path.join(ROOT, s), width=SHOT_W, quality=SHOT_Q)
            if u:
                shots.append(u)
                fulls.append(s)          # оригинал для просмотра на весь экран
        meta["screenshots"] = shots
        meta["screenshotsFull"] = fulls
        apps.append(meta)

    # APK без своей карточки всё равно попадают в каталог — просто залей файл
    for apk_path in sorted(glob.glob(os.path.join(ROOT, "*.apk"))):
        apk = os.path.basename(apk_path)
        if apk in known_apks:
            continue
        ident, name, version = id_from_apk(apk)
        with open(apk_path, "rb") as f:
            blob = f.read()
        icon_file = os.path.join(ROOT, ident + "-icon.png")
        if not os.path.exists(icon_file):
            icon_file = os.path.join(ROOT, "app-icon.png")
        shots, fulls = [], []
        for sfile in sorted(glob.glob(os.path.join(ROOT, ident + "-[0-9]*.png"))):
            u = data_uri(sfile, width=SHOT_W, quality=SHOT_Q)
            if u:
                shots.append(u)
                fulls.append(os.path.basename(sfile))
        apps.append({
            "id": ident,
            "name": name,
            "developer": "renard",
            "tagline": "Добавлено в каталог — описание можно дописать в %s-meta.json" % ident,
            "version": version or "1.0",
            "package": "",
            "minAndroid": "7.0",
            "updated": "",
            "apk": apk,
            "apkFile": apk,
            "size": human(len(blob)),
            "sha256": hashlib.sha256(blob).hexdigest(),
            "icon": data_uri(icon_file, width=ICON_PX) or "",
            "tags": [],
            "description": ["Карточка создана автоматически: рядом с APK лежит только файл. "
                            "Чтобы добавить описание и скриншоты — положи %s-meta.json и %s-1.png, %s-2.png…" % (ident, ident, ident)],
            "changelog": [],
            "screenshots": shots,
            "screenshotsFull": fulls,
        })

    apps.sort(key=lambda a: a.get("updated", ""), reverse=True)
    return apps


def main():
    apps = load_apps()
    with open(os.path.join(ROOT, "base.css"), encoding="utf-8") as f:
        css = f.read()
    with open(os.path.join(ROOT, "pwa.js"), encoding="utf-8") as f:
        pwa = f.read()
    payload = json.dumps(apps, ensure_ascii=False)

    for tpl, out in (("index.tpl.html", "index.html"), ("app.tpl.html", "app.html")):
        with open(os.path.join(ROOT, tpl), encoding="utf-8") as f:
            html = f.read()
        html = html.replace("/*__CSS__*/", css).replace("/*__PWA__*/", pwa)
        html = html.replace("/*__APPS__*/", payload)
        with open(os.path.join(ROOT, out), "w", encoding="utf-8") as f:
            f.write(html)
        print("OK -> %s (%.0f КБ)" % (out, os.path.getsize(os.path.join(ROOT, out)) / 1024))

    print("Приложений в каталоге: %d" % len(apps))
    for a in apps:
        print("  · %s %s — %s, %d скриншотов, файл %s"
              % (a["name"], a.get("version", ""), a.get("size", "?"), len(a["screenshots"]), a["apkFile"]))


if __name__ == "__main__":
    main()
