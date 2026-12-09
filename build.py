"""Build the published HTML from content.json. Python 3, no dependencies."""
from html import escape
from pathlib import Path
import json

root = Path(__file__).resolve().parent
data = json.loads((root / 'content.json').read_text(encoding='utf-8'))
main_nav = ['index','profile','experience','publications','qualifications','expertise','blog','contact-8']
extra = ['microfluidics','additive-manufacturing','nanotechnology','organ-reconstruction','blog-1']

def link(k, active):
    text=escape(data[k]['title'])
    active_attr=' aria-current="page"' if k == active else ''
    return f'<a href="{k}.html"{active_attr}>{text}</a>'

def links(active):
    first=''.join(link(k,active) for k in main_nav)
    return first + '<details><summary>More</summary><div>' + ''.join(link(k,active) for k in extra) + '</div></details>'

def wave():
    curves=''.join(f'<path d="M{i*18-120} 86q96 -7 151 -53q108 -88 190 24q28 43 64 40" />' for i in range(65))
    return '<svg aria-hidden="true" class="wave" viewBox="0 0 1130 100" preserveAspectRatio="none"><g fill="none" stroke="white" stroke-width="4">'+curves+'</g></svg>'

for k, page in data.items():
    title = escape(page['title'])
    lead = escape(page['lead'])
    blocks = ''.join(f'<article><h2>{escape(h)}</h2><div class="copy">{v if v.startswith("<ul>") else "<p>"+v+"</p>"}</div></article>' for h,v in page['blocks'])
    if k=='index':
        heading='<section class="welcome-hero"><div class="welcome-card"><h1>WELCOME</h1><p>'+lead+'</p><a class="cta" href="profile.html">Start Now</a></div></section>'
        work='<section class="about">'+blocks+wave()+'</section><section class="institutions inner"><h2>Training Supportive Units</h2><ul><li>Beijing University of Chemical Technology</li><li>National Taiwan University</li><li>The Chinese University of Hong Kong</li><li>University Hospital Leipzig</li><li>TU Dresden</li><li>University of Bern</li></ul><a href="experience.html">View training and experience</a></section>'
    else:
        heading=f'<section class="page-title inner"><h1>{title}</h1><p>{lead}</p></section>'
        portrait='<img class="portrait" src="assets/portrait.jpg" width="296" height="345" alt="Hu Meng">' if k=='profile' and (root/'assets'/'portrait.jpg').is_file() else ''
        work=f'<section class="inner page-blocks {"with-portrait" if portrait else ""}">{portrait}<div>{blocks}</div></section>'
    doc=f"""<!doctype html>
<html lang="en">
<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Hu Meng’s academic and research portfolio.">
<title>{title} | Hu Meng</title>
<link rel="stylesheet" href="styles.css?v=2">
</head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="inner header-inner">
<a href="index.html" class="brand">(Keys tiger) Hu MENG</a>
<nav aria-label="Portfolio">{links(k)}</nav>
</div></header>
<main id="main">{heading}{work}</main>
<footer class="footer"><div class="inner"><strong>(Keys tiger) Hu MENG</strong><span>Researcher</span><a href="contact-8.html">Contact</a><a href="https://orcid.org/0000-0001-8370-3411">ORCID</a></div></footer>
</body></html>
"""
    (root/(k+'.html')).write_text(doc,encoding='utf-8',newline='\n')
print(f'Built {len(data)} static pages.')
