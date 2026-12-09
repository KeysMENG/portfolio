"""Check generated portfolio links and the Wix migration surfaces without network requests."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json
root=Path(__file__).resolve().parent
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links=[]
        self.headings=0
        self.ids=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get("id"):self.ids.add(a["id"])
        self.headings += tag == 'h1'
        for k in ('href','src'):
            if k in a:self.links.append(a[k])
data=json.loads((root/'content.json').read_text(encoding='utf-8'))
pages=[root/(k+'.html') for k in data]
aliases=[root/k/'index.html' for k in ['startsite',*(k for k in data if k!='index' and not k.startswith('reading-'))]]
aliases.extend(root/'blog'/'categories'/k.removeprefix('reading-')/'index.html' for k in data if k.startswith('reading-'))
for f in [*pages,*aliases]:
    p=Page();s=f.read_text(encoding='utf-8');p.feed(s)
    if f in pages:
        assert p.headings==1,f
        assert 'https://keystigerhumeng.wixsite.com/snug' in p.links,f
    for link in p.links:
        u=urlsplit(link)
        if not u.netloc and not u.scheme:
            target=f.parent/u.path if u.path else f
            assert target.is_file(),(f,link)
            if u.fragment and target.suffix==".html":
                q=Page();q.feed(target.read_text(encoding="utf-8"))
                assert u.fragment in q.ids,(f,link)
profile=(root/'profile.html').read_text(encoding='utf-8')
projects=json.loads((root/'research-map.json').read_text(encoding='utf-8'))
assert len({entry['project'] for entry in projects})==len(projects)
assert all(entry.get('period') and entry.get('status') and entry.get('detail') for entry in projects)
assert profile.count('data-map-card=')==len(projects)
assert 'data-research-map' in profile and 'data-map-project' in profile
assert '2026 publication' in profile and 'data-map-evidence' in profile
assert all(e.get('source') and e.get('evidence') and e.get('methods') for e in projects)
assert profile.count('class="map-methods"')==len(projects)
assert len([p for p in data if p.startswith('reading-')])==4
assert (root/'blog-1.html').read_text(encoding='utf-8').count('<details class="reading-topic">')==4
assert 'Paper digests and research themes' in (root/'blog-1.html').read_text(encoding='utf-8')
print(f'Passed: {len(pages)} pages, {len(aliases)} aliases, internal links, original Wix links and chart.')
