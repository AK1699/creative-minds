#!/usr/bin/env python3
"""Dependency-free Markdown -> self-contained developer-docs HTML for the
runbook. Two-pane docs layout with a hero, scroll-spy sidebar TOC, heading
anchors, code blocks with a title bar + language label + copy button, callout
cards, a light/dark theme toggle, and a responsive collapse. No external assets."""
import html
import re
import sys

SRC, OUT = sys.argv[1], sys.argv[2]
lines = open(SRC, encoding="utf-8").read().split("\n")

_slugs = {}
def slug(text):
    s = re.sub(r"[^a-z0-9]+", "-", re.sub(r"<[^>]+>", "", text).lower()).strip("-") or "section"
    if s in _slugs:
        _slugs[s] += 1; s = f"{s}-{_slugs[s]}"
    else:
        _slugs[s] = 0
    return s


def inline(text):
    text = html.escape(text, quote=False)
    codes = []
    def stash(m):
        codes.append(m.group(1)); return f"\x00{len(codes)-1}\x00"
    text = re.sub(r"`([^`]+)`", stash, text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"\*([^*\n]+)\*", r"<em>\1</em>", text)  # after bold, so ** is gone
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


LANG = {"bash": "bash", "sh": "shell", "shell": "shell", "python": "python",
        "py": "python", "json": "json", "js": "javascript", "": "text"}

out, toc, i, n = [], [], 0, len(lines)
while i < n:
    line = lines[i]
    if line.startswith("```"):
        lang = line[3:].strip().lower()
        label = LANG.get(lang, lang or "text")
        i += 1; buf = []
        while i < n and not lines[i].startswith("```"):
            buf.append(html.escape(lines[i], quote=False)); i += 1
        i += 1
        out.append(
            '<div class="codeblock"><div class="cb-bar"><span class="cb-dots">'
            '<i></i><i></i><i></i></span><span class="cb-lang">' + label + '</span>'
            '<button class="copy" aria-label="Copy">Copy</button></div>'
            '<pre><code>' + "\n".join(buf) + "</code></pre></div>")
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
    para = " ".join(buf)
    # callout: a paragraph that opens with a status emoji becomes a card
    mm = re.match(r"^\s*(⚠️|🛑|✅|❌|ℹ️|💡)\s*", para)
    if mm:
        kind = {"⚠️": "warn", "🛑": "warn", "❌": "warn", "✅": "ok",
                "ℹ️": "info", "💡": "info"}[mm.group(1)]
        out.append(f'<div class="callout {kind}">{inline(para)}</div>')
    else:
        out.append("<p>" + inline(para) + "</p>")

# fold the leading H1 + its intro (everything up to the first H2) into a hero
first_h2 = next((k for k, s in enumerate(out) if s.startswith("<h2")), len(out))
hero = "\n".join(out[:first_h2])
rest = "\n".join(out[first_h2:])

toc_html = "\n".join(
    f'<a class="toc-{lvl}" href="#{sid}">{txt}</a>' for lvl, sid, txt in toc)

CSS = """
:root{--bg:#ffffff;--bg-soft:#fbfbfd;--fg:#1c1e26;--muted:#6b7280;--border:#e8eaf0;
--sidebar:#fafbfe;--code-bg:#eef1f8;--pre-bg:#0f1420;--pre-fg:#e7ecf5;--pre-bar:#1a2130;
--accent:#6d5ef0;--accent-2:#9d6ef0;--accent-soft:#f0edff;--th-bg:#f6f7fb;
--ok:#1a9c6b;--ok-bg:#e9f8f1;--warn:#c2410c;--warn-bg:#fdf1e7;--info:#2563c9;--info-bg:#eaf1fd;
--shadow:0 1px 3px rgba(20,24,40,.06),0 8px 24px -12px rgba(20,24,40,.12);}
:root[data-theme=dark]{--bg:#0c0e14;--bg-soft:#0f121a;--fg:#e9edf5;--muted:#8b93a7;
--border:#20242f;--sidebar:#0a0c12;--code-bg:#1a1f2b;--pre-bg:#070a10;--pre-fg:#e9edf5;
--pre-bar:#121722;--accent:#8b7cf6;--accent-2:#b18cf6;--accent-soft:#1a1830;--th-bg:#12161f;
--ok:#4ade9a;--ok-bg:#10231c;--warn:#f59e6b;--warn-bg:#2a1a12;--info:#7aaaf5;--info-bg:#121e30;
--shadow:0 1px 3px rgba(0,0,0,.4),0 10px 30px -14px rgba(0,0,0,.6);}
@media(prefers-color-scheme:dark){:root:not([data-theme]){--bg:#0c0e14;--bg-soft:#0f121a;
--fg:#e9edf5;--muted:#8b93a7;--border:#20242f;--sidebar:#0a0c12;--code-bg:#1a1f2b;
--pre-bg:#070a10;--pre-fg:#e9edf5;--pre-bar:#121722;--accent:#8b7cf6;--accent-2:#b18cf6;
--accent-soft:#1a1830;--th-bg:#12161f;--ok:#4ade9a;--ok-bg:#10231c;--warn:#f59e6b;
--warn-bg:#2a1a12;--info:#7aaaf5;--info-bg:#121e30;--shadow:0 1px 3px rgba(0,0,0,.4),0 10px 30px -14px rgba(0,0,0,.6);}}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:76px}
body{margin:0;background:var(--bg);color:var(--fg);-webkit-font-smoothing:antialiased;
font:15.5px/1.72 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;}
.topbar{position:sticky;top:0;z-index:30;height:58px;display:flex;align-items:center;gap:12px;
padding:0 22px;background:color-mix(in srgb,var(--bg) 82%,transparent);backdrop-filter:blur(12px);
border-bottom:1px solid var(--border);}
.topbar .logo{width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,var(--accent),var(--accent-2));
box-shadow:0 2px 8px -2px var(--accent)}
.topbar .brand{font-weight:700;letter-spacing:-.01em}.topbar .brand span{color:var(--muted);font-weight:500}
.topbar .spacer{flex:1}
.iconbtn{appearance:none;border:1px solid var(--border);background:var(--bg-soft);color:var(--fg);
border-radius:9px;height:34px;padding:0 12px;cursor:pointer;font-size:13.5px;display:inline-flex;
align-items:center;gap:6px;transition:all .14s}.iconbtn:hover{border-color:var(--accent);color:var(--accent)}
#menu{display:none}
.layout{display:grid;grid-template-columns:270px minmax(0,1fr);max-width:1200px;margin:0 auto}
.sidebar{position:sticky;top:58px;align-self:start;height:calc(100vh - 58px);overflow-y:auto;
padding:26px 14px 60px;border-right:1px solid var(--border);background:var(--sidebar)}
.sidebar .toc-title{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);
font-weight:600;padding:0 12px 10px}
.sidebar a{display:block;color:var(--muted);text-decoration:none;padding:6px 12px;border-radius:8px;
font-size:13.5px;line-height:1.35;transition:all .12s}
.sidebar a:hover{color:var(--fg);background:color-mix(in srgb,var(--accent) 9%,transparent)}
.sidebar a.toc-3{padding-left:26px;font-size:13px}
.sidebar a.active{color:var(--accent);background:var(--accent-soft);font-weight:600}
.content{min-width:0;padding:8px 56px 120px}.content>*{max-width:830px}
.hero{max-width:830px;margin:28px 0 8px;padding:32px 34px;border:1px solid var(--border);border-radius:18px;
background:
 radial-gradient(1200px 300px at -5% -40%,color-mix(in srgb,var(--accent) 16%,transparent),transparent 60%),
 radial-gradient(900px 260px at 105% -30%,color-mix(in srgb,var(--accent-2) 14%,transparent),transparent 55%),
 var(--bg-soft);box-shadow:var(--shadow)}
.hero h1{margin:0 0 .35em;font-size:2.15rem;letter-spacing:-.025em;line-height:1.12}
.hero p{color:var(--muted);font-size:1.02rem;margin:.5em 0}
.hero .codeblock{margin-top:1.1em}
h1{font-size:2rem;letter-spacing:-.02em}
h2{font-size:1.5rem;margin:2.4em 0 .7em;padding-bottom:.35em;letter-spacing:-.015em;
border-bottom:1px solid var(--border);scroll-margin-top:76px}
h3{font-size:1.16rem;margin:1.9em 0 .5em;letter-spacing:-.01em;scroll-margin-top:76px}
h2 .anchor,h3 .anchor{opacity:0;color:var(--accent);text-decoration:none;margin-left:.4em;font-weight:500}
h2:hover .anchor,h3:hover .anchor{opacity:1}
p{margin:.78em 0}a{color:var(--accent);text-decoration:none;font-weight:500}a:hover{text-decoration:underline}
ul{margin:.6em 0;padding-left:1.4em}li{margin:.32em 0}li::marker{color:var(--accent)}
code{background:var(--code-bg);border-radius:6px;padding:.12em .42em;color:var(--fg);
font:.85em "SF Mono",ui-monospace,Menlo,Consolas,monospace}
.codeblock{margin:1.15em 0;border-radius:12px;overflow:hidden;box-shadow:var(--shadow);border:1px solid var(--border)}
.cb-bar{display:flex;align-items:center;gap:10px;background:var(--pre-bar);padding:9px 12px;border-bottom:1px solid rgba(255,255,255,.05)}
.cb-dots{display:inline-flex;gap:6px}.cb-dots i{width:11px;height:11px;border-radius:50%;background:#ff5f57}
.cb-dots i:nth-child(2){background:#febc2e}.cb-dots i:nth-child(3){background:#28c840}
.cb-lang{color:#8b93a7;font:600 11px/1 "SF Mono",ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;flex:1}
.copy{appearance:none;border:1px solid #2a3344;background:#1a2130;color:#c9d4e5;border-radius:7px;
font-size:11.5px;padding:4px 10px;cursor:pointer;transition:all .12s}.copy:hover{background:#242e40;color:#fff}
.copy.ok{color:#4ade9a;border-color:#1f7a52}
.codeblock pre{background:var(--pre-bg);color:var(--pre-fg);padding:16px 18px;overflow-x:auto;margin:0;line-height:1.6}
.codeblock pre code{background:none;border:0;padding:0;color:inherit;font-size:.845rem}
.callout{margin:1.2em 0;padding:14px 18px;border-radius:12px;border:1px solid var(--border);
border-left:4px solid var(--muted);background:var(--bg-soft)}
.callout.ok{border-left-color:var(--ok);background:var(--ok-bg)}
.callout.warn{border-left-color:var(--warn);background:var(--warn-bg)}
.callout.info{border-left-color:var(--info);background:var(--info-bg)}
hr{border:0;border-top:1px solid var(--border);margin:2.6em 0}
.tablewrap{overflow-x:auto;margin:1.2em 0;border:1px solid var(--border);border-radius:12px;box-shadow:var(--shadow)}
table{border-collapse:collapse;width:100%;font-size:.9rem}
th,td{padding:10px 14px;text-align:left;vertical-align:top;border-bottom:1px solid var(--border)}
th{background:var(--th-bg);font-weight:600;border-bottom:1px solid var(--border);white-space:nowrap}
td{border-right:1px solid color-mix(in srgb,var(--border) 60%,transparent)}
tr td:last-child,tr th:last-child{border-right:0}
tbody tr:last-child td{border-bottom:0}tbody tr:hover{background:var(--th-bg)}
@media(max-width:900px){.layout{grid-template-columns:1fr}
.sidebar{position:fixed;top:58px;left:0;width:284px;z-index:25;transform:translateX(-100%);
transition:transform .22s;box-shadow:var(--shadow)}.sidebar.open{transform:none}
.content{padding:8px 20px 100px}.hero{padding:26px 22px}#menu{display:inline-flex}}
"""

JS = """
const root=document.documentElement;
const saved=localStorage.getItem('rb-theme');if(saved)root.setAttribute('data-theme',saved);
const sysDark=()=>matchMedia('(prefers-color-scheme:dark)').matches;
document.getElementById('theme').onclick=()=>{const cur=root.getAttribute('data-theme')||(sysDark()?'dark':'light');
const next=cur==='dark'?'light':'dark';root.setAttribute('data-theme',next);localStorage.setItem('rb-theme',next);};
const sb=document.querySelector('.sidebar');
document.getElementById('menu').onclick=()=>sb.classList.toggle('open');
sb.addEventListener('click',e=>{if(e.target.tagName==='A')sb.classList.remove('open')});
document.querySelectorAll('.copy').forEach(b=>b.onclick=()=>{const t=b.closest('.codeblock').querySelector('code').innerText;
navigator.clipboard.writeText(t).then(()=>{const o=b.textContent;b.textContent='Copied';b.classList.add('ok');
setTimeout(()=>{b.textContent=o;b.classList.remove('ok')},1200)})});
const links=[...document.querySelectorAll('.sidebar a')];const map=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
const spy=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.remove('active'));
const a=map.get(e.target.id);if(a)a.classList.add('active')}})},{rootMargin:'-70px 0px -75% 0px'});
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
<div class="logo"></div>
<div class="brand">Creative Minds <span>· Runbook</span></div>
<div class="spacer"></div>
<button id="theme" class="iconbtn" aria-label="Toggle theme">◐ Theme</button>
</header>
<div class="layout">
<nav class="sidebar"><div class="toc-title">On this page</div>
{toc_html}
</nav>
<main class="content">
<div class="hero">
{hero}
</div>
{rest}
</main>
</div>
<script>{JS}</script>
</body></html>"""
open(OUT, "w", encoding="utf-8").write(doc)
print(f"wrote {OUT} ({len(doc)} bytes), {len(toc)} TOC entries")
