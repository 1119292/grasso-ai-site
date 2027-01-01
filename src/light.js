// Optical paths share the image's coordinate system at every breakpoint.
export function illuminate(){
  const canvas=document.querySelector("#particles"), button=document.querySelector("#motion");
  const ctx=canvas.getContext("2d");
  if(!ctx){button.hidden=true;return}
  canvas.width=1672;
  canvas.height=941;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let paused=reduced.matches, visible=false, frame, last=0, t=0, bend=0, target=0;
  const paths=Array.from({length:52},(_,i)=>({
    speed:.18+Math.random()*.32, offset:Math.random(),
    end:(i-19)*19, curve:Math.random()*160-80,
    color:i%3?"#66eaff":"#d597ff"
  }));
  const dust=Array.from({length:145},()=>[Math.random()*1672,Math.random()*941,Math.random()]);
  function point(p,u){
    return [1240+u*510,234+p.end*u*u+(p.curve+bend)*Math.sin(u*3.14)-90*u];
  }
  function glow(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,"transparent");
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function draw(now){
    frame=requestAnimationFrame(draw);
    if(now-last<30)return;
    t+=Math.min(60,now-last)/1000;last=now;
    bend+=(target-bend)*.07;
    ctx.clearRect(0,0,1672,941);
    ctx.globalCompositeOperation="lighter";
    glow(1048,213,28+9*Math.sin(2*t),"#00aeff");
    glow(1240,234,100+43*Math.sin(2*t),"#56bfff");
    for(const p of paths){
      const u=(t*p.speed+p.offset)%1;
      ctx.strokeStyle=p.color;
      ctx.lineWidth=1.8;
      ctx.beginPath();
      for(let j=0;j<=10;j++){
        const q=Math.max(0,u-j*.014);
        ctx.globalAlpha=.85*(1-j/11);
        ctx.lineTo(...point(p,q));ctx.stroke();ctx.beginPath();ctx.moveTo(...point(p,q));
      }
      ctx.globalAlpha=.95;
      glow(...point(p,u),6,p.color);
    }
    for(const [x,y,z] of dust){
      const dx=(x+t*(10+28*z))%1672;
      ctx.globalAlpha=(dx<700?.25:.65)*(.55+.45*Math.sin(t*2+x));
      ctx.fillStyle=z>.6?"#a089ff":"#70daff";
      ctx.beginPath();ctx.arc(dx,y+15*Math.sin(z*t),.6+z*1.5,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(!paused && visible && !document.hidden)frame=requestAnimationFrame(draw);
    button.setAttribute("aria-label",paused?"Play animation":"Pause animation");
    button.querySelector("path").setAttribute("d",paused?"M5 3 17 10 5 17Z":"M5 4h3v12H5zm7 0h3v12h-3z");
  }
  button.onclick=()=>{paused=!paused;sync()};
  reduced.onchange=()=>{paused=reduced.matches;sync()};
  document.addEventListener("visibilitychange",sync);
  document.querySelector("#hero").onpointermove=e=>{target=(e.clientY/innerHeight-.5)*180};
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  sync();
}
