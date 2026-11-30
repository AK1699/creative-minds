#!/usr/bin/env python3
"""Dependency-free Markdown -> self-contained developer-docs HTML for the
runbook. Produces a two-pane docs layout: a sticky sidebar table of contents
(scroll-spy), heading anchors, per-code-block copy buttons, a light/dark theme
toggle, and a responsive collapse on narrow screens. No external assets."""
import html
import re
import sys

SRC, OUT = sys.argv[1], sys.argv[2]
lines = open(SRC, encoding="utf-8").read().split("\n")

_slugs = {}
def slug(text):
    s = re.sub(r"[^a-z0-9]+", "-", re.sub(r"<[^>]+>", "", text).lower()).strip("-")
    s = s or "section"
    if s in _slugs:
        _slugs[s] += 1
        s = f"{s}-{_slugs[s]}"
    else:
        _slugs[s] = 0
    return s


def inline(text):
    text = html.escape(text, quote=False)
    codes = []
    def stash(m):
        codes.append(m.group(1))
        return f"\x00{len(codes)-1}\x00"
    text = re.sub(r"`([^`]+)`", stash, text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\x00(\d+)\x00", lambda m: f"<code>{codes[int(m.group(1))]}</code>", text)
    return text


def is_sep(s):
    return bool(re.match(r"^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$", s)) and "-" in s


def cells(row):
    row = row.strip()
    row = row[1:] if row.startswith("|") else row
    row = row[:-1] if row.endswith("|") else row
    return [c.strip() for c in row.split("|")]


out, toc, i, n = [], [], 0, len(lines)
while i < n:
    line = lines[i]
    if line.startswith("```"):
        i += 1
        buf = []
        while i < n and not lines[i].startswith("```"):
            buf.append(html.escape(lines[i], quote=False))
            i += 1
        i += 1
        code = "\n".join(buf)
        out.append('<div class="codeblock"><button class="copy" aria-label="Copy">'
                   'Copy</button><pre><code>' + code + "</code></pre></div>")
        continue
    if "|" in line and i + 1 < n and is_sep(lines[i + 1]):
        header = cells(line); i += 2; body = []
        while i < n and "|" in lines[i] and lines[i].strip():
            body.append(cells(lines[i])); i += 1
        t = ['<div class="tablewrap"><table><thead><tr>']
        t += [f"<th>{inline(c)}</th>" for c in header]
        t.append("</tr></thead><tbody>")
        for r in body:
            t.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>")
        t.append("</tbody></table></div>")
        out.append("".join(t)); continue
    m = re.match(r"^(#{1,6})\s+(.*)$", line)
    if m:
        lvl = len(m.group(1)); txt = m.group(2); sid = slug(txt)
        if lvl in (2, 3):
            toc.append((lvl, sid, re.sub(r"<[^>]+>", "", inline(txt))))
        anchor = f'<a class="anchor" href="#{sid}" aria-hidden="true">#</a>'
        out.append(f'<h{lvl} id="{sid}">{inline(txt)}{anchor}</h{lvl}>')
        i += 1; continue
    if re.match(r"^(-{3,}|\*{3,})\s*$", line):
        out.append("<hr>"); i += 1; continue
    if re.match(r"^\s*-\s+", line):
        items = []
        while i < n and re.match(r"^\s*-\s+", lines[i]):
            items.append("<li>" + inline(re.sub(r"^\s*-\s+", "", lines[i])) + "</li>")
            i += 1
        out.append("<ul>" + "".join(items) + "</ul>"); continue
    if not line.strip():
        i += 1; continue
    buf = [line]; i += 1
    while i < n and lines[i].strip() and not re.match(
            r"^(#{1,6}\s|```|\s*-\s|-{3,}\s*$)", lines[i]) and not (
            "|" in lines[i] and i + 1 < n and is_sep(lines[i + 1])):
        buf.append(lines[i]); i += 1
    out.append("<p>" + inline(" ".join(buf)) + "</p>")

body_html = "\n".join(out)
toc_html = "\n".join(
    f'<a class="toc-{lvl}" href="#{sid}">{txt}</a>' for lvl, sid, txt in toc)

CSS = """
:root{--bg:#ffffff;--fg:#1f2328;--muted:#656d76;--border:#d9dde3;--sidebar:#f7f8fa;
--code-bg:#f3f4f6;--pre-bg:#0d1117;--pre-fg:#e6edf3;--accent:#2563eb;--accent-soft:#e8f0fe;
--th-bg:#f4f6f8;--shadow:rgba(16,22,26,.06);}
:root[data-theme=dark]{--bg:#0d1117;--fg:#e6edf3;--muted:#8b949e;--border:#21262d;
--sidebar:#0b0e14;--code-bg:#161b22;--pre-bg:#010409;--pre-fg:#e6edf3;--accent:#539bf5;
--accent-soft:#132132;--th-bg:#11161d;--shadow:rgba(0,0,0,.4);}
@media(prefers-color-scheme:dark){:root:not([data-theme]){--bg:#0d1117;--fg:#e6edf3;
--muted:#8b949e;--border:#21262d;--sidebar:#0b0e14;--code-bg:#161b22;--pre-bg:#010409;
--pre-fg:#e6edf3;--accent:#539bf5;--accent-soft:#132132;--th-bg:#11161d;--shadow:rgba(0,0,0,.4);}}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:72px}
body{margin:0;background:var(--bg);color:var(--fg);
font:15.5px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;}
.topbar{position:sticky;top:0;z-index:30;height:56px;display:flex;align-items:center;gap:12px;
padding:0 20px;background:color-mix(in srgb,var(--bg) 88%,transparent);
backdrop-filter:blur(8px);border-bottom:1px solid var(--border);}
.topbar .brand{font-weight:700;letter-spacing:-.01em;}
.topbar .brand span{color:var(--muted);font-weight:500;}
.topbar .spacer{flex:1}
.iconbtn{appearance:none;border:1px solid var(--border);background:var(--bg);color:var(--fg);
border-radius:8px;height:34px;padding:0 10px;cursor:pointer;font-size:14px;display:inline-flex;
align-items:center;gap:6px;}.iconbtn:hover{border-color:var(--accent);color:var(--accent)}
#menu{display:none}
.layout{display:grid;grid-template-columns:272px minmax(0,1fr);max-width:1180px;margin:0 auto;}
.sidebar{position:sticky;top:56px;align-self:start;height:calc(100vh - 56px);overflow-y:auto;
padding:24px 14px 60px;border-right:1px solid var(--border);background:var(--sidebar);}
.sidebar .toc-title{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);
padding:0 10px 8px;}
.sidebar a{display:block;color:var(--muted);text-decoration:none;padding:5px 10px;border-radius:7px;
font-size:13.5px;line-height:1.35;border-left:2px solid transparent;}
.sidebar a:hover{color:var(--fg);background:color-mix(in srgb,var(--accent) 8%,transparent)}
.sidebar a.toc-3{padding-left:22px;font-size:13px}
.sidebar a.active{color:var(--accent);background:var(--accent-soft);border-left-color:var(--accent);font-weight:600}
.content{min-width:0;padding:16px 48px 120px;}
.content>*{max-width:820px}
h1{font-size:2rem;margin:.4em 0 .5em;letter-spacing:-.02em}
h2{font-size:1.45rem;margin:2.2em 0 .7em;padding-bottom:.3em;border-bottom:1px solid var(--border);letter-spacing:-.01em}
h3{font-size:1.15rem;margin:1.8em 0 .5em}
h1 .anchor,h2 .anchor,h3 .anchor{opacity:0;color:var(--muted);text-decoration:none;margin-left:.4em;font-weight:400}
h2:hover .anchor,h3:hover .anchor{opacity:1}
p{margin:.75em 0}a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
ul{margin:.6em 0;padding-left:1.35em}li{margin:.3em 0}
code{background:var(--code-bg);border:1px solid var(--border);border-radius:5px;padding:.1em .38em;
font:.85em "SF Mono",ui-monospace,Menlo,Consolas,monospace;}
.codeblock{position:relative;margin:1.1em 0}
.codeblock pre{background:var(--pre-bg);color:var(--pre-fg);border-radius:10px;padding:16px 18px;
overflow-x:auto;margin:0;line-height:1.55;box-shadow:0 1px 3px var(--shadow)}
.codeblock pre code{background:none;border:0;padding:0;color:inherit;font-size:.84rem}
.copy{position:absolute;top:8px;right:8px;appearance:none;border:1px solid #30363d;background:#21262d;
color:#c9d1d9;border-radius:6px;font-size:11.5px;padding:4px 9px;cursor:pointer;opacity:0;transition:opacity .12s}
.codeblock:hover .copy{opacity:1}.copy:hover{background:#30363d}.copy.ok{color:#3fb950;border-color:#238636}
hr{border:0;border-top:1px solid var(--border);margin:2.4em 0}
.tablewrap{overflow-x:auto;margin:1.1em 0}
table{border-collapse:collapse;width:100%;font-size:.9rem}
th,td{border:1px solid var(--border);padding:8px 12px;text-align:left;vertical-align:top}
th{background:var(--th-bg);font-weight:600}tbody tr:nth-child(even){background:var(--th-bg)}
@media(max-width:900px){.layout{grid-template-columns:1fr}
.sidebar{position:fixed;top:56px;left:0;width:280px;z-index:25;transform:translateX(-100%);
transition:transform .2s;box-shadow:0 8px 30px var(--shadow)}
.sidebar.open{transform:none}.content{padding:16px 22px 100px}#menu{display:inline-flex}}
"""

JS = """
const root=document.documentElement;
const saved=localStorage.getItem('rb-theme');if(saved)root.setAttribute('data-theme',saved);
function sysDark(){return matchMedia('(prefers-color-scheme:dark)').matches}
document.getElementById('theme').onclick=()=>{
 const cur=root.getAttribute('data-theme')||(sysDark()?'dark':'light');
 const next=cur==='dark'?'light':'dark';root.setAttribute('data-theme',next);
 localStorage.setItem('rb-theme',next);};
const sb=document.querySelector('.sidebar');
document.getElementById('menu').onclick=()=>sb.classList.toggle('open');
sb.addEventListener('click',e=>{if(e.target.tagName==='A')sb.classList.remove('open')});
document.querySelectorAll('.copy').forEach(b=>b.onclick=()=>{
 const t=b.parentElement.querySelector('code').innerText;
 navigator.clipboard.writeText(t).then(()=>{const o=b.textContent;b.textContent='Copied';
 b.classList.add('ok');setTimeout(()=>{b.textContent=o;b.classList.remove('ok')},1200)});});
const links=[...document.querySelectorAll('.sidebar a')];
const map=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
const spy=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){
 links.forEach(l=>l.classList.remove('active'));const a=map.get(e.target.id);if(a)a.classList.add('active');}});},
 {rootMargin:'-64px 0px -75% 0px'});
document.querySelectorAll('h2[id],h3[id]').forEach(h=>spy.observe(h));
"""

doc = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Creative Minds — Runbook</title>
<style>{CSS}</style></head>
<body>
<header class="topbar">
<button id="menu" class="iconbtn" aria-label="Menu">☰</button>
<div class="brand">Creative Minds <span>· Runbook</span></div>
<div class="spacer"></div>
<button id="theme" class="iconbtn" aria-label="Toggle theme">◐ Theme</button>
</header>
<div class="layout">
<nav class="sidebar"><div class="toc-title">On this page</div>
{toc_html}
</nav>
<main class="content">
{body_html}
</main>
</div>
<script>{JS}</script>
</body></html>"""
open(OUT, "w", encoding="utf-8").write(doc)
print(f"wrote {OUT} ({len(doc)} bytes), {len(toc)} TOC entries")
