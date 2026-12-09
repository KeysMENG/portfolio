(() => {
  'use strict';
  const root = document.querySelector('[data-research-map]');
  if (!root) return;
  const records = JSON.parse(root.querySelector('script[type="application/json"]').textContent);
  const ns = 'http://www.w3.org/2000/svg';
  const drawing = root.querySelector('svg');
  const filter = root.querySelector('[data-map-filter]');
  const projectSelect = root.querySelector('[data-map-project]');
  const notes = root.querySelector('[data-map-notes]');
  const label = root.querySelector('[data-map-summary]');
  const palette = ['#75c9ee','#f2ae70','#77dcca','#d1a4ed','#f0d778','#94a9ff'];
  const col = [22,422,822], boxWidth = 226, step = 53, offset = 70, height = 29;
  const groups = key => [...new Set(records.map(r => r[key]))];
  const areas = groups('area');
  const inst = groups('institution');
  const y = n => offset + n * step;
  const make = (tag, attrs, txt) => {
    const el = document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    if(txt) el.textContent=txt;
    return el;
  };
  [['Institution',0],['Project',1],['Research skill',2]].forEach(([title,i]) => drawing.append(make('text',{x:col[i],y:30,class:'map-heading'},title)));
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
    const g=make('g',{class:'map-node'});
    if(opt.project!==undefined){g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',title);g.dataset.project=opt.project;g.setAttribute('aria-pressed','false');}
    g.append(make('rect',{x,y:cy-height/2,width:boxWidth,height,rx:4,class:'map-box'}));
    g.append(make('rect',{x,y:cy-height/2,width:4,height,rx:2,fill:color}));
    const text = make('text',{x:x+13,y:cy+5,class:'map-node-label',fill:'#f2f7ff'},title);
    text.style.fill='#f2f7ff';
    g.append(text,make('title',{},opt.description||title));
    drawing.append(g);return g;
  }
  inst.forEach((s,i)=>node(col[0],instY(i),s,'#9cabc1'));
  const projectNodes=records.map((r,i)=>node(col[1],y(i),r.project,palette[areas.indexOf(r.area)%palette.length],{project:i,description:r.project+' | '+r.institution+' | '+r.area}));
  areas.forEach((s,i)=>node(col[2],areaY(i),s,palette[i%palette.length]));
  areas.forEach(a=>{const option=document.createElement('option');option.value=a;option.textContent=a;filter.append(option);});
  records.forEach((r,i)=>{
    const option=document.createElement('option');option.value=String(i);option.textContent=r.project;projectSelect.append(option);
  });
  const edges=[...drawing.querySelectorAll('[data-edge]')];
  const cards=[...root.querySelectorAll('[data-map-card]')];
  let picked=null;
  function render() {
    const visible=records.map((r,i)=>(!filter.value||r.area===filter.value)&&(picked===null||picked===i));
    edges.forEach(p=>p.classList.toggle('muted',!visible[Number(p.dataset.edge)]));
    projectNodes.forEach((n,i)=>{n.classList.toggle('muted',!visible[i]);n.setAttribute('aria-pressed',String(picked===i));});
    cards.forEach((n,i)=>n.hidden=!visible[i]);
    projectSelect.value=picked===null?'':String(picked);
    const count=visible.filter(Boolean).length;
    label.textContent=picked===null? count+' of '+records.length+' projects shown.':records[picked].project+' selected.';
    root.querySelector('[data-map-clear]').disabled=!filter.value&&picked===null;
  }
  projectNodes.forEach((n,i)=>{
    const select=()=>{if(filter.value&&filter.value!==records[i].area)filter.value='';picked=picked===i?null:i;render();};
    n.addEventListener('click',select);
    n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});
    n.addEventListener('pointerenter',()=>edges.forEach(p=>p.classList.toggle('hover',Number(p.dataset.edge)===i)));
    n.addEventListener('pointerleave',()=>edges.forEach(p=>p.classList.remove('hover')));
  });
  projectSelect.addEventListener('change',()=>{
    picked=projectSelect.value===''?null:Number(projectSelect.value);
    if(picked!==null&&filter.value&&filter.value!==records[picked].area)filter.value='';
    render();
  });
  filter.addEventListener('change',()=>{picked=null;render();});
  root.querySelector('[data-map-clear]').addEventListener('click',()=>{filter.value='';picked=null;render();});
  notes.hidden=false;
  root.querySelector('[data-map-ui]').hidden=false;
  render();
})();