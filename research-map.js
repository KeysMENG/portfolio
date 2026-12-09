(() => {
  'use strict';
  const root = document.querySelector('[data-research-map]');
  if (!root) return;
  const records = JSON.parse(root.querySelector('script[type="application/json"]').textContent);
  const $ = selector => root.querySelector(selector);
  const plot = $('.map-plot'), svg = plot.querySelector('svg'), labels = plot.querySelector('.map-labels');
  const diagram = $('[data-map-diagram]'), pathView = $('[data-map-paths]');
  const focus = $('[data-map-focus]'), clear = $('[data-map-clear]'), summary = $('[data-map-summary]');
  const project = $('[data-map-project]'), area = $('[data-map-filter]'), evidence = $('[data-map-evidence]');
  const cols = [
    ['Institution / collaboration', 'institution'], ['Department / unit', 'unit'],
    ['Project / publication', 'project'], ['Method families', 'families'],
    ['Research area', 'area']
  ];
  const projectLayer = cols.findIndex(([,key]) => key==='project');
  const areas = [...new Set(records.map(r => r.area))];
  const colors = ['#75c9ee','#f2ae70','#77dcca','#d1a4ed','#f0d778','#94a9ff','#f0a4b4'];
  const nodes = cols.map(() => new Map()), edges = new Map();
  const H = 56, STEP = 66, Y = 74, BOX = 238, GAP = 32, W = 14 + cols.length*(BOX+GAP) - GAP + 14;
  const cardResults = [...root.querySelectorAll('[data-map-card]')];
  const views = [...root.querySelectorAll('[data-map-view]')];
  const ns = 'http://www.w3.org/2000/svg';
  const options = (select, values) => values.forEach(([id, title]) => {
    const option = document.createElement('option');
    option.value = id; option.textContent = title; select.append(option);
  });
  const membership = records.map(r => cols.map(([,key]) => [].concat(r[key])));
  const pct = x => (100*x/W)+'%';
  const x = i => 14 + i*(BOX+GAP);
  const make = (tag,className,text) => {
    const el = document.createElement(tag);
    if(className) el.className=className;
    if(text) el.textContent=text;
    return el;
  };
  membership.forEach((row,i) => row.forEach((titles,c) => titles.forEach(title => {
    if(!nodes[c].has(title)) nodes[c].set(title,{title, ids:new Set()});
    nodes[c].get(title).ids.add(i);
  })));
  // Order related nodes near the contributions they connect to.
  const mean = node => [...node.ids].reduce((sum,i)=>sum+i,0)/node.ids.size;
  const count = Math.max(...nodes.map(n=>n.size));
  const height = Y+(count-1)*STEP+H/2+16;
  plot.style.height=height+'px';
  plot.style.minWidth=W+'px';
  svg.setAttribute('viewBox','0 0 '+W+' '+height);
  let selected=null;
  const toOption = values => values.map(v=>[v,v]);
  options(area,toOption(areas));
  options(evidence,toOption([...new Set(records.map(r=>r.evidence))]));
  options(project,records.map((r,i)=>[String(i),r.project]));
  function selectNode(c,title) {
    const current = selected && selected.c===c && selected.title===title;
    selected = current ? null : {c,title};
    if(!current){
      // Preserve filters that still have at least one matching connection.
      const ids = [...nodes[c].get(title).ids];
      if(!ids.some(i=>records[i].area===area.value)) area.value='';
      if(!ids.some(i=>(!area.value||records[i].area===area.value)&&records[i].evidence===evidence.value)) evidence.value='';
    }
    render();
  }
  cols.forEach(([title],c)=>{
    const heading=make('div','map-column-title',title);
    heading.style.left=pct(x(c)); heading.style.width=pct(BOX); labels.append(heading);
    const ordered=[...nodes[c].values()].sort((a,b)=>mean(a)-mean(b));
    ordered.forEach((n,i)=>{
      n.cy=Y+(i+(count-ordered.length)/2)*STEP;
      const b=make('button','map-node');
      b.type='button';
      b.title=title+': '+n.title;
      b.setAttribute('aria-label',b.title);
      b.setAttribute('aria-controls','map-card-results');
      b.dataset.layer=String(c);
      b.style.left=pct(x(c));b.style.width=pct(BOX);b.style.top=(n.cy-H/2)+'px';
      b.style.height=H+'px';
      b.style.setProperty('--edge-color',c===0?'#9cabc1':colors[areas.indexOf(records[[...n.ids][0]].area)]);
      b.append(make('span','map-label-text',n.title));
      b.addEventListener('click',()=>selectNode(c,n.title));
      n.button=b;
      labels.append(b);
    });
  });
  membership.forEach((row,i)=>row.slice(0,-1).forEach((titles,c)=>titles.forEach(from=>row[c+1].forEach(to=>{
    const key=JSON.stringify([c,from,to]);
    if(!edges.has(key)){
      const a=nodes[c].get(from),b=nodes[c+1].get(to);
      const start=x(c)+BOX,end=x(c+1),mid=(start+end)/2;
      const path=document.createElementNS(ns,'path');
      path.setAttribute('d','M'+start+' '+a.cy+' C'+mid+' '+a.cy+','+mid+' '+b.cy+','+end+' '+b.cy);
      path.setAttribute('stroke',colors[areas.indexOf(records[i].area)]);
      path.setAttribute('class','map-band');
      svg.append(path); edges.set(key,{path,ids:new Set()});
    }
    edges.get(key).ids.add(i);
  }))));
  const pathCards=records.map((r,i)=>{
    const entry=make('details','map-path');
    entry.append(make('summary','map-path-summary',r.project));
    const list=make('dl','map-path-list');
    cols.forEach(([title,key],c)=>{
      if(key==='project')return;
      list.append(make('dt','',title),make('dd','',[].concat(r[key]).join(' / ')));
    });
    list.append(make('dt','','Evidence'),make('dd','',r.evidence));
    const link=make('a','','Read role, methods and evidence');
    link.href='#map-card-results';
    link.addEventListener('click',()=>{if(!selected||selected.c!==projectLayer||selected.title!==r.project)selectNode(projectLayer,r.project)});
    entry.append(list,link);pathView.append(entry);return entry;
  });
  function render(){
    const ids = new Set(records.flatMap((r,i)=>(!area.value||area.value===r.area)&&(!evidence.value||evidence.value===r.evidence)&&(!selected||nodes[selected.c].get(selected.title).ids.has(i))?[i]:[]));
    const intersects = a => [...a].some(i=>ids.has(i));
    edges.forEach(e=>e.path.classList.toggle('muted',!intersects(e.ids)));
    nodes.forEach((column,c)=>column.forEach(n=>{
      n.button.classList.toggle('muted',!intersects(n.ids));
      n.button.setAttribute('aria-pressed',String(selected?.c===c&&selected.title===n.title));
    }));
    cardResults.forEach((card,i)=>card.hidden=!ids.has(i));
    pathCards.forEach((card,i)=>{card.hidden=!ids.has(i);if(ids.size===1&&ids.has(i))card.open=true;});
    project.value=selected?.c===projectLayer?String(records.findIndex(r=>r.project===selected.title)):'';
    summary.textContent=ids.size+' of '+records.length+' contributions shown'+(selected?': '+selected.title:'.');
    focus.textContent=selected?'Selected '+cols[selected.c][0].toLowerCase()+': '+selected.title+'.':'Select any node to highlight its connected paths.';
    clear.disabled=!area.value&&!evidence.value&&!selected;
  }
  function setView(view){
    diagram.hidden=view!=='diagram';pathView.hidden=view!=='paths';
    views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapView===view)));
  }
  views.forEach(b=>b.addEventListener('click',()=>setView(b.dataset.mapView)));
  project.addEventListener('change',()=>{
    const i=project.value;
    if(i===''){selected=null;render();}else selectNode(projectLayer,records[Number(i)].project);
  });
  [area,evidence].forEach(el=>el.addEventListener('change',()=>{selected=null;render();}));
  clear.addEventListener('click',()=>{area.value='';evidence.value='';selected=null;render();});
  setView(matchMedia('(max-width: 700px)').matches?'paths':'diagram');
  $('[data-map-ui]').hidden=false;
  render();
})();
