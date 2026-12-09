# Wix-to-GitHub portfolio migration

Original public home: https://keystigerhumeng.wixsite.com/snug  
Static site: https://keysmeng.github.io/portfolio/

## Page and feature mapping

| Wix route | GitHub page | What was carried over |
| --- | --- | --- |
| / and /startsite | index.html | Lab image, Welcome panel, name, introduction, training institutions |
| /profile | profile.html | Portrait, Scholar and ORCID; five-layer research flow and compact project paths |
| /experience | experience.html | Scientific career in dated entries |
| /publications | publications.html | Selected publications, research topics, and reference to Wix's project funding archive |
| /qualifications | qualifications.html | Credentials, teaching/service, training, and link to Wix's archived honours |
| /expertise | expertise.html | Research areas, verified laboratory experience, visualization and language section |
| /blog-1 | blog-1.html | News index and original paper-digest theme categories |
| /blog | blog.html | GitHub collection index; Wix's main blog returned a generic page in the public route recheck |
| /microfluidics | microfluidics.html | Droplet projects and review |
| /additive-manufacturing | additive-manufacturing.html | Poster and topic page |
| /nanotechnology | nanotechnology.html | Biomaterial formulation and particle characterization |
| /organ-reconstruction | organ-reconstruction.html | Tissue engineering and barrier work |
| /contact-8 | contact-8.html | Public research profiles and original Wix link, no form backend |

The 17 Wix-style extensionless paths have generated directory redirects plus a visible fallback link. The original public Wix site is linked from the welcome panel and each page footer; the private editor is not linked.

## Published category routes

Wix's public category sitemap also lists Medicine, Regenerative Medicine, Nanotechnology, and Additive Manufacturing & 3D Printing. Their legacy routes now lead to separate GitHub reading pages. News and Collections use keyboard-operable topic disclosures to reach those pages. The reading pages link to verified publications or project summaries; they do not recreate unseen Wix posts.

## Source code notes

- The local Wix Velo checkout has mostly starter page scripts. Page design and app settings are stored by Wix, not included in those JavaScript files.
- Wix's master page file contains CSS instead of JavaScript, and the chart source assumes a Highcharts runtime. There is no dependency on that broken pair in the GitHub site. The flow chart was reimplemented in browser-native SVG from selected documented research records; band widths are not measurements or skill scores.
- Wix contact submissions, member-only content and CMS/Blog records are not reproduced by static hosting. Private records, submission data and unverified skill/proficiency details were not migrated. To migrate more, export only the public fields from a confirmed Wix collection and review the records before publishing.
- Photos already displayed on the public Wix portfolio are stored locally for the landing page and profile; the Wix branding wrapper is excluded.

## Research flow and evidence

The original Sankey source connects time, university, department, status and position, research activity, skills, and keywords. The GitHub map preserves that progression with five visible lanes: institution, department/unit, project/publication, method families, and research area. Dates and roles remain in the project details. For publications, use the verified author affiliation for the institution and unit. Keep topics in the project column and do not imply affiliation with any coauthor institution. The project cards supply specific methods and evidence rather than importing the old numerical weights or broad CV skill links. Training, historical authorization and CV-only techniques stay separate from the research diagram. The compact Project paths view shows the same data without horizontal scrolling.

## Working locally

Edit `content.json` or `research-map.json` and run `python build.py`; then run `python check_site.py`. Commit both source and generated pages. Work in `D:\GitHub\portfolio`.
