(() => {
  'use strict';
  const root = document.querySelector('[data-research-map]');
  if (!root) return;
  const records = JSON.parse(root.querySelector('script[type="application/json"]').textContent);
  const ns = 'http://www.w3.org/2000/svg';
  const plot = root.querySelector('.map-plot');
  const drawing = plot.querySelector('svg');
  const labels = plot.querySelector('.map-labels');
  const filter = root.querySelector('[data-map-filter]');
  const evidenceFilter = root.querySelector('[data-map-evidence]');
  const projectSelect = root.querySelector('[data-map-project]');
  const notes = root.querySelector('[data-map-notes]');
  const label = root.querySelector('[data-map-summary]');
  const palette = ['#75c9ee','#f2ae70','#77dcca','#d1a4ed','#f0d778','#94a9ff'];
  const plotWidth=1320, col=[20,469,918], boxWidth=382, step=69, offset=86, height=58;
  const plotHeight=offset+Math.max(0,records.length-1)*step+height/2+14;
  plot.style.height=plotHeight+'px';
  drawing.setAttribute('viewBox','0 0 '+plotWidth+' '+plotHeight);
  const groups = key => [...new Set(records.map(r => r[key]))];
  const areas = groups('area');
  const inst = groups('institution');
  const evidence = ['Project work','Supervised or team work','Publication'].filter(type => groups('evidence').includes(type));
  const y = n => offset + n * step;
  const make = (tag, attrs, txt) => {
    const el = document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    if(txt) el.textContent=txt;
    return el;
  };
  const pct = n => 100*n/plotWidth+'%';
  ['Institution / collaboration','Project / publication','Primary research area'].forEach((title,i)=>{
    const h=document.createElement('div');
    h.className='map-column-title';
    h.style.left=pct(col[i]);
    h.textContent=title;
    labels.append(h);
  });
  const areaY=i=>y(i)+(records.length-areas.length)*step/2;
  const instY=i=>y(i)+(records.length-inst.length)*step/2;
  const band=(x1,y1,x2,y2,color,i)=>{
    const mid=(x1+x2)/2;
    const p=make('path',{d:'M'+x1+' '+y1+' C'+mid+' '+y1+','+mid+' '+y2+','+x2+' '+y2,stroke:color,class:'map-band','data-edge':i});
    drawing.append(p);
  };
  records.forEach((r,i)=>{
    const color=palette[areas.indexOf(r.area)%palette.length];
    band(col[0]+boxWidth,instY(inst.indexOf(r.institution)),col[1],y(i),color,i);
    band(col[1]+boxWidth,y(i),col[2],areaY(areas.indexOf(r.area)),color,i);
  });
  function node(x,cy,title,color,opt={}){
    const isProject=opt.project!==undefined;
    const box=document.createElement(isProject?'button':'div');
    box.className='map-node';
    box.style.left=pct(x);
    box.style.top=cy-height/2+'px';
    box.style.width=pct(boxWidth);
    box.style.height=height+'px';
    box.style.setProperty('--edge-color',color);
    box.title=opt.description||title;
    if(isProject){
      box.type='button';
      box.dataset.project=opt.project;
      box.setAttribute('aria-pressed','false');
      box.setAttribute('aria-controls','map-card-results');
    }
    const text=document.createElement('span');
    text.className='map-label-text';
    text.textContent=title;
    box.append(text);
    labels.append(box);
    return box;
  }
  inst.forEach((s,i)=>node(col[0],instY(i),s,'#9cabc1'));
  const projectNodes=records.map((r,i)=>node(col[1],y(i),r.project,palette[areas.indexOf(r.area)%palette.length],{project:i,description:r.project+' | '+r.institution+' | '+r.area}));
  areas.forEach((s,i)=>node(col[2],areaY(i),s,palette[i%palette.length]));
  areas.forEach(a=>{const option=document.createElement('option');option.value=a;option.textContent=a;filter.append(option);});
  records.forEach((r,i)=>{
    const option=document.createElement('option');option.value=String(i);option.textContent=r.project;projectSelect.append(option);
  });
  evidence.forEach(a=>{const option=document.createElement('option');option.value=a;option.textContent=a;evidenceFilter.append(option);});
  const edges=[...drawing.querySelectorAll('[data-edge]')];
  const cards=[...root.querySelectorAll('[data-map-card]')];
  let picked=null;
  function render() {
    const visible=records.map((r,i)=>(!filter.value||r.area===filter.value)&&(!evidenceFilter.value||r.evidence===evidenceFilter.value)&&(picked===null||picked===i));
    edges.forEach(p=>p.classList.toggle('muted',!visible[Number(p.dataset.edge)]));
    projectNodes.forEach((n,i)=>{n.classList.toggle('muted',!visible[i]);n.setAttribute('aria-pressed',String(picked===i));});
    cards.forEach((n,i)=>n.hidden=!visible[i]);
    projectSelect.value=picked===null?'':String(picked);
    const count=visible.filter(Boolean).length;
    label.textContent=picked===null? count+' of '+records.length+' contributions shown.':records[picked].project+' selected.';
    root.querySelector('[data-map-clear]').disabled=!filter.value&&!evidenceFilter.value&&picked===null;
  }
  function alignFilters(i){
    if(i===null)return;
    if(filter.value&&filter.value!==records[i].area)filter.value='';
    if(evidenceFilter.value&&evidenceFilter.value!==records[i].evidence)evidenceFilter.value='';
  }
  projectNodes.forEach((n,i)=>{
    const select=()=>{alignFilters(i);picked=picked===i?null:i;render();};
    n.addEventListener('click',select);
    n.addEventListener('pointerenter',()=>edges.forEach(p=>p.classList.toggle('hover',Number(p.dataset.edge)===i)));
    n.addEventListener('pointerleave',()=>edges.forEach(p=>p.classList.remove('hover')));
  });
  projectSelect.addEventListener('change',()=>{
    picked=projectSelect.value===''?null:Number(projectSelect.value);
    alignFilters(picked);
    render();
  });
  filter.addEventListener('change',()=>{picked=null;render();});
  evidenceFilter.addEventListener('change',()=>{picked=null;render();});
  root.querySelector('[data-map-clear]').addEventListener('click',()=>{filter.value='';evidenceFilter.value='';picked=null;render();});
  notes.hidden=false;
  root.querySelector('[data-map-ui]').hidden=false;
  render();
})();