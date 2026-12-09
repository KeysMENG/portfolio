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
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        self.headings += tag == 'h1'
        for k in ('href','src'):
            if k in a:self.links.append(a[k])
data=json.loads((root/'content.json').read_text(encoding='utf-8'))
pages=[root/(k+'.html') for k in data]
aliases=[root/k/'index.html' for k in ['startsite',*(k for k in data if k!='index')]]
for f in [*pages,*aliases]:
    p=Page();s=f.read_text(encoding='utf-8');p.feed(s)
    if f in pages:
        assert p.headings==1,f
        assert 'https://keystigerhumeng.wixsite.com/snug' in p.links,f
    for link in p.links:
        u=urlsplit(link)
        if not u.netloc and u.path:
            assert (f.parent/u.path).is_file(),(f,link)
assert 'data-research-map' in (root/'profile.html').read_text(encoding='utf-8')
assert 'Paper digests and research themes' in (root/'blog-1.html').read_text(encoding='utf-8')
print(f'Passed: {len(pages)} pages, {len(aliases)} aliases, internal links, original Wix links and chart.')
