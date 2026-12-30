/* SVGs are derived from numeric state and local labels. File inputs never supply markup. */
const View = (() => {
  "use strict";
  const icons = {
    help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M9 9a3 3 0 1 1 5 2.2c-1.3 1-2 1.2-2 3 M12 17v.2",
    upload: "M4 15v5h16v-5 M12 16V3m-5 5 5-5 5 5",
    download: "M4 15v5h16v-5 M12 3v12m-5-5 5 5 5-5",
    layers: "M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5",
    shuffle: "M2 6h3c6 0 7 12 13 12h4l-3-3m3 3-3 3 M2 18h3c2 0 3.5-1.5 5-4 M14 9c1-2 2-3 4-3h4l-3-3m3 3-3 3",
    reset: "M4 10a8 8 0 1 1 2 8 M4 4v6h6",
    undo: "M9 5 3 11l6 6 M3 11h11a7 7 0 0 1 7 7v1",
    mesh: "M2 6h2c4 0 4 12 8 12s4-12 8-12h2 M2 18h2c4 0 4-12 8-12s4 12 8 12h2",
    matrix: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    wave: "M2 12h2c3 0 3-9 5-9s3 18 6 18 2-9 6-9h1",
    device: "M4 7h6m4 0h6M10 4h4v6h-4z M4 17h2m4 0h10 M6 14h4v6H6z",
    pause: "M7 5h2v14H7z M15 5h2v14h-2z",
    play: "M7 4l13 8-13 8z",
    prev: "M15 6l-6 6 6 6",
    next: "M9 6l6 6-6 6",
    cross: "M3 6h2c6 0 7 12 14 12h2 M3 18h2c6 0 7-12 14-12h2",
    split: "M3 6h18 M3 18h18 M4 6c8 0 8 12 16 12 M4 18c8 0 8-12 16-12",
    bar: "M3 6h18 M3 18h18",
    arrow: "M3 12h18l-6-6m6 6-6 6",
    route: "M7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0 M7 6h9a3 3 0 1 1 0 6H7a3 3 0 1 0 0 6h14l-3-3m3 3-3 3",
    target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M12 1v4m0 14v4M1 12h4m14 0h4",
    close: "M5 5l14 14 M5 19 19 5"
  };
  function icon(name) {
    return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="${icons[name]}"/></svg>`;
  }
  const id = i => "M" + String(i + 1).padStart(2, "0");
  const percent = (p, decimals = 2) => (100 * Math.min(1, Math.max(0, p))).toFixed(decimals) + "%";
  const argument = value => Mesh.power(value) < 1e-16 ? "—" : Mesh.phase(value).toFixed(1) + "°";
  const label = (x, y, str, cls = "", anchor = "middle") =>
    `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="middle">${str}</text>`;
  const interactive = (what, i, name, pressed = false) =>
    `<g tabindex="0" role="button" data-action="${what}" data-id="${i}" aria-label="${name}" aria-pressed="${pressed}"><title>${name}</title>`;


  function flow({config, result, selected, motion, vertical, t, W, H}) {
    const w = vertical ? H : W, h = vertical ? W : H;
    const start = vertical ? 45 : 64, exit = vertical ? 15 : 35;
    const step = (w - start - exit) / 6, spacing = h / 6;
    // Layout coordinates follow propagation. Transpose the geometry on phones.
    const pt = (x,y) => vertical ? [y,x] : [x,y];
    const xy = (x,y) => pt(x,y).map(v=>+v.toFixed(2)).join(" ");
    const box = (cx,cy,a,b,r,attrs) => {
      const [x,y] = pt(cx-a/2,cy-b/2), [width,height] = pt(a,b);
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" ${attrs}/>`;
    };
    let ground = "", lit = "", filaments = "", labels = "", points = "";
    function wire(path, field, distance) {
      const power = Mesh.power(field);
      ground += `<path class="trace" d="${path}" stroke="#725575" stroke-width="${vertical ? 2 : 2.8}"/>`;
      if (power < 1e-11) return;
      const amount = power ** .32;
      const sw = (vertical ? .84 : 1) * (1.45 + 4.4 * amount);
      const alpha = Math.min(1,.15+1.29*amount);
      lit += `<path class="trace" d="${path}" stroke="#ff854d" stroke-width="${sw+4}" opacity="${.51*amount}"/>`;
      filaments += `<path class="trace" d="${path}" stroke="#ff8454" stroke-width="${sw}" opacity="${alpha}"/>
        <path class="trace" d="${path}" stroke="#fff1bc" stroke-width="${sw*.62}" opacity="${amount}"/>`;
      if (motion && power > .003) {
        points += `<path class="spark trace" d="${path}" stroke="#fffef5" stroke-width="2.5" opacity="${.2+amount}" stroke-dasharray="4 92" style="animation-delay:-${((96-distance%96)*2.1/96).toFixed(2)}s"/>`;
      }
    }
    const radius = vertical ? 15 : W>870 ? 18 : 16;
    const sourceX = radius+2;
    const rail = i => spacing*(i+.5);
    const line = (x,y,dx) => `M${xy(x,y)} L${xy(x+dx,y)}`;
    for (let i=0; i<6; i++) {
      const y = rail(i);
      wire(line(sourceX,y,start-sourceX),result.states[0][i],0);
      wire(line(w-exit,y,exit),result.out[i],w-exit);
      const active = config.source===i;
      labels += interactive("source",i,t("source")+" "+(i+1),active) +
        `<circle cx="${pt(sourceX,y)[0]}" cy="${pt(sourceX,y)[1]}" r="${radius}" stroke="${active?"#ffea9f":"#775980"}" fill="${active?"#ffea9f":"#2d1836"}"/>` +
        box(sourceX,y,39,40,18,'class="hit" fill="transparent"') +
        label(...pt(sourceX,y+0.5),"I"+(i+1),active?"dark":"strong") + "</g>";
    }
    Mesh.layers.forEach((layer,l)=>{
      const left = start + step*l;
      if (l%2) for (const i of [0,5]) wire(line(left,rail(i),step),result.states[l][i],left);
      for (const {index,top} of layer) {
        const y=(top+1)*spacing, center=left+step/2;
        const active=index===selected;
        const {theta,phi}=config.phases[index];
        const live=result.arms[index].some(z=>Mesh.power(z)>1e-10);
        const reach = Math.min(spacing*.34, vertical ? 25 : 35);
        const a = (u,v)=>xy(left+u*step,y+v);
        for (let i=0;i<2;i++) {
          const sign=i?1:-1, pos=spacing*sign/2, gap=sign*(vertical ? 2.7:3.8), arm=sign*reach;
          wire(`M${a(0,pos)} C${a(.11,pos)} ${a(.07,gap)} ${a(.18,gap)}`,result.states[l][top+i],left);
          wire(`M${a(.18,gap)} C${a(.30,gap)} ${a(.26,arm)} ${a(.39,arm)} L${a(.61,arm)} C${a(.74,arm)} ${a(.70,gap)} ${a(.82,gap)}`,result.arms[index][i],left+.18*step);
          wire(`M${a(.82,gap)} C${a(.93,gap)} ${a(.89,pos)} ${a(1,pos)}`,result.states[l+1][top+i],left+.82*step);
        }
        const tag = `${id(index)}, θ ${+theta.toFixed(2)}°, φ ${+phi.toFixed(2)}°`;
        labels += interactive("cell",index,tag,active);
        if (active) labels += box(center,y,vertical?23:Math.min(58,step*.47),
          vertical?Math.min(2*reach-6,42):26,15,'fill="#ffea9f"');
        labels += label(...pt(center,y+0.7), vertical && spacing<66 ? index+1 : id(index),
          active?"dark":live?"strong":"");
        labels += box(center,y,step*.88,spacing*1.25,10,'class="hit" fill="transparent"')+"</g>";
      }
    });
    const svg = `<svg class="circuit" width="100%" height="100%" viewBox="0 0 ${W} ${H}" role="group" aria-label="${t("flow")}">
      <defs><filter id="halo" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${vertical?3:5}"/></filter></defs>
      ${ground}<g filter="url(#halo)">${lit}</g>${filaments}${points}${labels}</svg>`;
    return { svg, legend: t(vertical?"flowMobile":"flowHint") };
  }

  function meter(i,z,chosen) {
    const p=Mesh.power(z), norm=Math.sqrt(p);
    const needle = p < 1e-16 ? "" : `<path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M15 15l${11*z[0]/norm} ${-11*z[1]/norm}"/>`;
    const details = `O${i+1}, ${percent(p,4)}, ∠${argument(z)}`;
    return `<button class="reading" data-action="target" data-id="${i}" aria-label="${details}" title="${details}" aria-pressed="${chosen}">
      <span class="socket">O${i+1}</span><span class="meter"><span style="width:${percent(p,6)}"></span></span>
      <strong>${percent(p)}</strong>
      <svg viewBox="0 0 30 30" aria-hidden="true" fill="none">
        <circle cx="15" cy="15" r="13.5" stroke="currentColor" opacity=".66"/>
        <path d="M15 2v26M2 15h26" stroke="currentColor" opacity=".35"/>${needle}
      </svg></button>`;
  }

  function dial(angle) {
    let scale="";
    for(let a=0; a<360; a+=10) {
      scale += `<path stroke="#694370" stroke-width="${a%90===0?2:1}" d="M45 1v${a%30===0?7:3.5}" transform="rotate(${a},45,45)"/>`;
    }
    return `${scale}<circle cx="45" cy="45" r="33" fill="#32183a"/>
      <circle cx="45" cy="45" r="29" fill="none" stroke="#62466c"/>
      <g transform="rotate(${angle},45,45)"><path d="M45 12V34" stroke="#ffea9f" stroke-width="4" stroke-linecap="round"/>
      <circle cx="45" cy="7" r="3" fill="#a03043"/></g>`;
  }

  function matrix({config, vertical, t, W, H}) {
    const u=Mesh.transfer(config), z=u[config.target][config.source];
    const width = vertical ? Math.min(W-32,H*.75) : Math.min(W*.62,H*1.56,W-238);
    const dx=width/6, dy=vertical? Math.min(dx,(H-120)/6):(H-47)/6;
    const x0=vertical?(W-width)/2+10:Math.max(32,(W-width)*.16), y0=36;
    const x = j=>x0+dx*(j+.5), y=i=>y0+dy*(i+.5);
    let body = "";
    for(let i=0; i<6; i++){
      body+=label(x(i),17,"I"+(i+1),config.source===i?"chosen":"");
      body+=label(x0-17,y(i),"O"+(i+1),config.target===i?"chosen":"");
      for(let j=0; j<6;j++) {
        const v=u[i][j], p=Mesh.power(v);
        const selected = i===config.target && j===config.source;
        const shape=`x="${x0+dx*j+1.5}" y="${y0+dy*i+1.5}" width="${dx-3}" height="${dy-3}" rx="3"`;
        body+=interactive("pair",i*6+j,`I${j+1} → O${i+1}, ${percent(p,4)}, ∠${argument(v)}`,selected);
        body+=`<rect ${shape} fill="#ffac7d" opacity="${.065+.935*Math.sqrt(p)}"/>
          <rect ${shape} fill="transparent" stroke="${selected?"#ffea9f":"none"}" class="hit" stroke-width="2.5"/>`;
        body+=label(x(j),y(i)+1,percent(p,dx<54?0:1),p>.28?"dark":"strong")+"</g>";
      }
    }
    const mid=vertical?W/2:(W+x0+width)/2;
    const cy=vertical?y0+dy*6+21:H*.64;
    if(!vertical) {
      const r=Math.min((W-width-x0)/2-12,H*.22);
      const a=H*.30;
      body+=`<circle cx="${mid}" cy="${a}" r="${r}" fill="none" stroke="#866d91"/>
        <path stroke="#866d91" d="M${mid-r} ${a}h${2*r} M${mid} ${a-r}v${2*r}"/>
        <path stroke="#ff966b" stroke-width="3" d="M${mid} ${a}l${r*z[0]} ${-r*z[1]}"/>
        <circle cx="${mid+r*z[0]}" cy="${a-r*z[1]}" r="4.5" fill="#ffea9f"/>`;
    }
    const path=`I${config.source+1} → O${config.target+1}`;
    body+=label(mid,cy,path+"    "+percent(Mesh.power(z),4),"result");
    body+=label(mid,cy+(vertical?24:32),`U = ${z[0].toFixed(4)} ${z[1]<0?"−":"+"} ${Math.abs(z[1]).toFixed(4)}i`,"strong");
    body+=label(mid,cy+(vertical?47:57),`∠U = ${argument(z)}`,"strong");
    return {svg:`<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${t("matrix")}">${body}</svg>`,
      legend:t("matrixHint")};
  }

  function scan({config, selected, key, vertical, t, W, H}) {
    const responses=Mesh.response(config,selected,key);
    const {peak,mean,depth}=responses[config.target];
    const angle=config.phases[selected][key];
    const right=W-(vertical?86:121), bottom=H-36, left=vertical?36:50, top=62;
    const x = a => left+a/360*(right-left);
    const full = Math.max(.1,Math.ceil(Math.max(...responses.map(r=>r.mean+r.depth))*10-1e-9)/10);
    const y = p => bottom-p/full*(bottom-top);
    const summary=`I${config.source+1} → O${config.target+1}   ${percent(responses[config.target].at(angle))}`;
    let body = label(3,16,`${id(selected)}  ${key==="theta"?"θ":"φ"} = ${+angle.toFixed(2)}°`,"strong","start")
      + label(W-5,16,summary,"chosen","end");
    for (let i=0;i<=5;i++) {
      const value=full*i/5;
      body+=label(left-6,y(value),percent(value,0),"","end")+
        `<path stroke="#604262" d="M${left} ${y(value)}H${right}"/>`;
    }
    for (let a=0;a<=360;a+=vertical?90:45) {
      body+=label(x(a),bottom+20,a+"°");
    }
    const order=responses.map(({at},i)=>({i, at, position:y(at(360))})).sort((a,b)=>a.position-b.position);
    body+=label(right+(vertical?10:25),top-23,"360°","strong","start");
    const gap=vertical?19:23;
    let edge=top-gap;
    for(const row of order) edge=row.textY=Math.max(edge+gap,row.position);
    edge=bottom+gap;
    for(const row of order.slice().reverse()) edge=row.textY=Math.min(edge-gap,row.textY);
    const offset=vertical?10:25;
    for (const {i,at,position,textY} of order.sort((a,b)=>Number(a.i===config.target)-Number(b.i===config.target))) {
      const primary=config.target===i, color=primary?"#ffea9f":"#ac8cae";
      const points=Array.from({length:181},(_,j)=>[x(j*2).toFixed(2),y(at(j*2)).toFixed(2)]);
      body+=`<polyline points="${points.join(" ")}" fill="none" stroke="${color}" stroke-width="${primary?3:1.4}"/>
        <path stroke="${color}" d="M${right} ${position}L${right+offset-2} ${textY}"/>`;
      body+=label(right+offset,textY,`O${i+1}  ${percent(at(360),1)}`,primary?"chosen":"","start");
    }
    body+=`<path stroke="#ff966b" stroke-dasharray="4 4" d="M${x(angle)} ${top}V${bottom}"/>
      <circle cx="${x(angle)}" cy="${y(responses[config.target].at(angle))}" r="6" fill="#ff966b" stroke="#2d1836" stroke-width="2"/>
      <rect data-scan="angle" x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" fill="transparent" style="cursor:crosshair"/>`;
    const keys=["theta","phi"].map((k,i)=>
      `<button data-key="${k}" aria-pressed="${key===k}" class="${key===k?"on":""}">${i?"φ":"θ"} ${id(selected)}</button>`).join("");
    const hint=peak===null?t("flat"):`<button class="peak" data-peak="${peak}">${t("peak")} ${+peak.toFixed(1)}° (${percent(mean+depth,1)})</button>`;
    return { svg:`<svg viewBox="0 0 ${W} ${H}" aria-label="${t("scan")}">${body}</svg>`,
      legend:`<span>${keys}</span>${hint}` };
  }
  return { icon, id, flow, matrix, scan, meter, dial, percent };
})();
