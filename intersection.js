(() => {
  const tour = document.querySelector('#tour'), canvas = tour.querySelector('canvas')
  let ctx = canvas.getContext('2d')
  const buffer = document.createElement('canvas').getContext('2d')
  const toggle = tour.querySelector('#toggle')
  const buttons = [...tour.querySelectorAll('.choices button')]
  const prompt = tour.querySelector('#prompt')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const short = matchMedia('(max-height:640px)')
  let pitch, spread = 0, selected = 0, manual = null, frame
  const white = '#fffdf3', glass = '#29495d'
  // World coordinates in the two street directions, with height measured upward.
  const project = (x,y,z=0) => [x-y,(x+y)*pitch-z]
  function path(points, color, width=0) {
    ctx.beginPath()
    for (const p of points) ctx.lineTo(...p)
    if (width) {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke()
    } else {
      ctx.fillStyle = color
      ctx.fill()
    }
  }
  function disk(x,y,z,r,color,ratio=1) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(...project(x,y,z),r,r*ratio,0,0,Math.PI*2)
    ctx.fill()
  }
  function box(x,y,z,w,d,h,color) {
    const a=project(x,y,z+h), b=project(x+w,y,z+h)
    const c=project(x+w,y+d,z+h), e=project(x,y+d,z+h)
    if (h) {
      const base=project(x+w,y+d,z)
      const left=[e,c,base,project(x,y+d,z)], right=[b,c,base,project(x+w,y,z)]
      path(left,color)
      path(left,'#36283a26')
      path(right,color)
      path(right,'#1b264646')
    }
    path([a,b,c,e],color)
  }
  const slab = (z,h,color) => box(-155,-155,z,310,310,h,color)
  function tree(x,y,r) {
    disk(x+4,y,0,r*1.25,'#366d5240',pitch)
    box(x-2,y-2,0,4,4,22,'#86563e')
    disk(x,y,20+r*.5,r,'#388364',1.32)
    disk(x-2,y,23+r*.5,r*.88,'#70b65c',1.24)
    disk(x-5,y,26+r*.95,r*.55,'#add963',.92)
  }
  function terrain() {
    slab(-36,9,'#446261')
    slab(-27,19,'#d6a477')
    slab(-8,8,'#abd475')
    ctx.save()
    ctx.transform(1,pitch,-1,pitch,0,0)
    ctx.beginPath()
    ctx.rect(-155,-155,310,310)
    ctx.clip()
    for (let i=0;i<10;i++) {
      ctx.beginPath()
      ctx.ellipse(-123,112,26+i*24,16+i*15,-.33,0,7)
      ctx.strokeStyle='#729f51'
      ctx.lineWidth=1.4
      ctx.stroke()
    }
    for(const [width,color] of [[29,'#f4db9c'],[21,'#54b6ca'],[3,'#aff0ee']]) {
      ctx.beginPath()
      ctx.moveTo(-60,-160)
      ctx.bezierCurveTo(-105,-44,126,-11,67,160)
      ctx.strokeStyle=color
      ctx.lineWidth=width
      ctx.stroke()
    }
    ctx.restore()
    for(const [x,y] of [[-125,87],[-89,109],[121,-97],[110,112],[-100,-106]]) tree(x,y,12)
  }
  function building(x,y,w,h,color) {
    box(x+6,y+4,0,w,w,0,'#28483933')
    box(x,y,0,w,w,h,color)
    for(let i=0;i<w-10;i+=12) for(let j=8;j<h-9;j+=19) {
      box(x+i+4,y+w,j,7,1,11,'#508397')
      box(x+w,y+i+4,j,1,7,11,'#396278')
    }
    box(x-2,y-2,h,w+4,w+4,4,white)
    box(x+4,y+4,h+4,w-8,w-8,1,'#b1c3c4')
    box(x+8,y+7,h+5,14,11,6,white)
    for(let i=0;i<4;i++) box(x+i*w/4,y+w,17,w/4,6,3,i%2?white:'#e75f48')
  }
  function roads() {
    slab(-9,9,'#647889')
    for(const x of [-155,49]) for(const y of [-155,49]) {
      box(x,y,0,106,106,3,'#e9dfc9')
      box(x+12,y+12,3,82,82,1,'#a5d474')
    }
    for(const s of [-1,1]) {
      for(let i=-41;i<=41;i+=9) {
        box(i,s*58,0,5,12,0,white)
        box(s*58,i,0,12,5,0,white)
      }
      for(let i=80;i<155;i+=17) {
        box(i*s,-1,0,10,2,0,'#ffcf62')
        box(-1,i*s,0,2,10,0,'#ffcf62')
      }
      box(s*76,s>0?-48:1,0,3,47,0,white)
      box(s>0?1:-48,s*76,0,47,3,0,white)
    }
  }
  function tracks() {
    for(const y of [-31,-15]) {
      box(-155,y,0,310,3,0,'#364655')
      box(-155,y,0,310,1,0,'#c7d4d9')
    }
  }
  function surroundings() {
    building(-134,-134,50,62,'#ffbc84')
    building(-73,-135,20,47,'#ffdeac')
    building(-136,78,41,38,'#ffdd94')
    building(82,-135,46,56,'#acf0de')
    for(const [x,y,r] of [[-141,-72,14],[-105,-67,12],[-77,132,14],[62,-116,14],[133,-75,12],[84,124,13],[114,93,16],[134,126,11]]) tree(x,y,r)
  }
  function control() {
    for(const [x,y] of [[-55,-55],[-55,55],[55,-55],[55,55]]) {
      disk(x,y,0,8,'#253b4855',pitch)
      box(x-2,y-2,0,4,4,56,'#365363')
      box(x-6,y-6,26,12,12,32,'#ffb839')
      box(x-5,y+6,27,10,1,30,'#253749')
      const red=x*y>0
      disk(x,y+7,52,3.6,red?'#ff5549':'#653938')
      disk(x,y+7,42,3.6,'#8a6f3e')
      disk(x,y+7,32,3.6,red?'#316361':'#51ffad')
    }
  }
  function signs() {
    for(const [x,y] of [[-104,55],[104,-55]]) {
      box(x,y,0,3,3,39,glass)
      box(x-12,y,30,26,3,14,white)
      box(x-11,y+3,31,24,1,12,'#168573')
      box(x-8,y+4,36,13,1,2,white)
      path([[4,33],[9,37],[4,41]].map(([a,z])=>project(x+a,y+4,z)),white)
    }
  }
  function vehicle(x,y,length,color,train=false) {
    const tall=length>46, h=tall?30:18
    box(x+3,y-11,0,length,27,0,'#213b5055')
    box(x,y-11,5,length,22,tall?13:8,color)
    const l=tall?2:8
    box(x+l,y-10,13,length-2*l,20,h-11,glass)
    for(let i=l+8;i<length-l-3;i+=10) box(x+i,y+10,13,2,1,h-11,white)
    box(x+l-1,y-11,h+2,length-2*l+2,22,3,tall?white:color)
    if(tall) box(x+12,y-6,h+5,17,12,3,'#b4c7ce')
    if(train) {
      path([[25,35],[36,46],[24,53],[13,44],[25,35]].map(([i,z])=>project(x+i,y,z)),glass,2)
      box(x+23,y-9,52,2,18,2,glass)
    }
    for(const i of (train?[7,17,length-17,length-7]:[7,length-7])) {
      disk(x+i,y+11,6,5,'#203443',1.18)
      disk(x+i,y+11,6,2.4,'#cad9d9')
      if(i===7 || i===length-7) box(x+length,y+(i===7?-9:5),8,1,4,3,'#fff6b0')
    }
  }
  function cars() {
    vehicle(-131,24,35,'#ff6857')
    ctx.save()
    ctx.scale(-1,1)
    vehicle(88,23,36,'#8bafff')
    ctx.restore()
    vehicle(88,24,39,'#ef5146')
  }
  function bus() {
    ctx.save()
    ctx.scale(-1,1)
    vehicle(-148,-23,61,'#ffb932')
    ctx.restore()
  }
  const layers=[
    [['Users & Vehicles'],'#a33243',{train:()=>vehicle(-151,-22,70,'#15afa8',true),cars,bus}],
    [['Operations & Control'],'#995709',{signals:control,signs}],
    [['Physical Infrastructure'],'#326395',{roads,tracks,surroundings}],
    [['Environment &','Spatial Constraints'],'#327556',{terrain}]
  ]
  // Composite a whole object at once so the glow follows its silhouette.
  function paintGroup(paint,active,scale) {
    const screen=ctx
    ctx=buffer
    ctx.resetTransform()
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.setTransform(screen.getTransform())
    ctx.lineJoin=ctx.lineCap='round'
    paint()
    ctx=screen
    ctx.save()
    ctx.resetTransform()
    if(active) {
      ctx.shadowColor=selected===0?'#ffb12c':'#ff9600'
      ctx.shadowBlur=scale*(selected===0?10:17)
    } else ctx.globalAlpha=.21
    ctx.drawImage(buffer.canvas,0,0)
    ctx.restore()
  }
  function draw() {
    const w=canvas.width,h=canvas.height
    ctx.clearRect(0,0,w,h)
    const t=spread
    pitch=.51-.22*t
    const scale=Math.min(w/(692+80*t),h/(470+490*t))
    ctx.save()
    ctx.translate(w/2,h/2+(48-46*t)*scale)
    ctx.scale(scale,scale)
    ctx.lineJoin='round'
    ctx.lineCap='round'
    for(let i=3;i>=0;i--) {
      ctx.save()
      ctx.translate(0,(i-1.5)*223*t+(i===3?10:0))
      if(i===3) disk(0,0,-53,293,'#26494017',pitch*.88)
      const [label,ink,groups]=layers[i]
      const focus=buttons[selected].dataset.focus.split(' ')
      const active=key=>focus.includes('all') || focus.includes(key)
      if(i<2 && t>0) {
        ctx.save()
        ctx.globalAlpha*=Math.max(0,(t-.38)/.62)
        slab(-5,5,'#dce9e6')
        for(const k of [-48,48]) {
          box(-155,k,0,310,2,0,'#afc6c5')
          box(k,-155,0,2,310,0,'#afc6c5')
        }
        ctx.restore()
      }
      for(const [key,paint] of Object.entries(groups)) paintGroup(paint,active(key),scale)
      if(t>.65) {
        ctx.globalAlpha*=(t-.65)/.35
        if(!Object.keys(groups).some(active)) ctx.globalAlpha*=.45
        path([[223,23],[275,49],[316,49]],ink,2)
        disk(223,0,223*pitch-23,5,ink)
        ctx.fillStyle=ink
        ctx.font='bold 23px Arial'
        ctx.textAlign='right'
        label.forEach((line,row)=>ctx.fillText(line,369,78+row*26,253))
      }
      ctx.restore()
    }
    ctx.restore()
  }

  function select(i) {
    selected=i
    buttons.forEach((button,k)=>button.setAttribute('aria-pressed',k===i))
    prompt.textContent=buttons[i].dataset.caption
    canvas.setAttribute('aria-label',buttons[i].textContent+' highlights '+prompt.textContent+' in the intersection diagram.')
  }
  function render() {
    frame=0
    const distance=tour.offsetHeight-innerHeight
    const progress=short.matches?0:Math.max(0,Math.min(1,-tour.getBoundingClientRect().top/Math.max(1,distance)*1.18))
    spread=manual ?? (reduced.matches?Number(progress>=.5):progress)
    toggle.textContent=spread>.5?'Reassemble ↑':'Separate layers ↓'
    draw()
  }
  function schedule() {
    if(!frame) frame=requestAnimationFrame(render)
  }
  function resize() {
    const dpr=Math.min(devicePixelRatio,2)
    canvas.width=Math.round(canvas.clientWidth*dpr)
    canvas.height=Math.round(canvas.clientHeight*dpr)
    buffer.canvas.width=canvas.width
    buffer.canvas.height=canvas.height
    schedule()
  }
  buttons.forEach((button,i)=>button.onclick=()=>{
    select(i)
    if(button.dataset.focus.includes('terrain') && spread<.99) setSpread(1)
    else schedule()
  })
  function setSpread(value) {
    manual=value
    if (!short.matches) {
      const top=tour.getBoundingClientRect().top+scrollY
      scrollTo(0,value?top+(tour.offsetHeight-innerHeight)*.9:Math.max(0,top-70))
      manual=null
    }
    schedule()
  }
  toggle.onclick=()=>setSpread(spread>.5?0:1)
  tour.hidden=false
  tour.classList.add('ready')
  select(0)
  new ResizeObserver(resize).observe(canvas)
  reduced.addEventListener('change',schedule)
  addEventListener('scroll',()=>{
    if(!short.matches && manual!==null && (tour.getBoundingClientRect().top>=0 || tour.getBoundingClientRect().bottom<0)) {
      manual=null
    }
    if(manual===null && tour.getBoundingClientRect().bottom>=0) schedule()
  },{passive:true})
  resize()
})()
