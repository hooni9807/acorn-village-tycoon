// 칭호 번호만으로 같은 오라를 그린다. 좌표계는 캐릭터의 100×100 SVG 기준.
window.HonorArt=(()=>{
  const cache=new Map()
  const themes=['dawn','orbit','lunar','eternal']
  const names=['태양 불꽃','은하 별자리','달빛 연꽃','천체 시계']
  const ranks=['1위','2위','3위','4~10위','11~30위','31~100위']
  function read(id){
    if(!Number.isInteger(id)||id<25||id>48)return null
    const theme=Math.floor((id-25)/6),index=(id-25)%6
    return {theme,power:6-index,name:names[theme],rank:ranks[index],cls:'hr-'+themes[theme]+' hr-p'+(6-index)}
  }
  function mark(node,id){
    const data=read(id)
    if(!data)return
    node.classList.add('hr-badge',...data.cls.split(' '))
    node.title=data.rank+' · '+data.name
  }
  const repeat=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('')
  const glint='M0 -6 1.6 -1.5 5 0 1.6 1.5 0 6 -1.6 1.5 -5 0 -1.6 -1.5Z'
  const motifs=[
    'M0 4Q-9 0 -4 -9L-2 -5Q2 -8 0 -15Q10 -4 0 4Z',
    'M0 -10 2 -3 9 0 2 2 0 9 -2 2 -9 0 -2 -3Z',
    'M0 4Q-10 0 0 -13Q10 0 0 4ZM0 4Q-12 4 -12 -6Q-4 -5 0 4M0 4Q12 4 12 -6Q4 -5 0 4',
    'M0 -13 7 -3 0 6 -7 -3ZM0 -7 -3 -3 0 1 3 -3Z'
  ]
  const sigils=[
    '<circle cy="-1" r="5"/><path d="M0 -13V-9M-12 -1H-8M8 -1H12M-8 -9L-6 -7M8 -9L6 -7" stroke="currentColor" stroke-width="2"/>',
    '<path d="'+glint+'" transform="scale(1.55)"/><ellipse rx="13" ry="4" transform="rotate(-23)" stroke="currentColor" fill="none"/>',
    '<path d="M4 -10A10 10 0 1 0 10 4A9 9 0 0 1 4 -10"/><path d="'+glint+'" transform="translate(6 -4) scale(.65)"/>',
    '<path d="M-9 -9H9L2 0 9 9H-9L-2 0Z" fill-rule="evenodd"/><path d="M-5 -7H5L0 -1Z" fill="var(--hr-deep)"/>'
  ]
  function build(theme,power,cls){
    const radius=39+power*2
    const count=[0,3,4,6,8,10,12][power]
    const ring=(r,dash,width=1)=>'<circle r="'+r+'" stroke-dasharray="'+dash+'" stroke-width="'+width+'"/>'
    const orbit=repeat(count,i=>'<g transform="rotate('+360*i/count+') translate(0 -'+radius+') scale('+(i%2 ? .42 : .56+power*.052)+')"><path fill-rule="evenodd" d="'+motifs[theme]+'"/></g>')
    const feet=[
      'M-43 1Q-60 -6 -32 -12L-40 -6Q-24 -13 -15 -11M43 1Q60 -6 32 -12L40 -6Q24 -13 15 -11',
      'M-55 0Q-33 24 43 0T-40 -1Q-60 -12 -55 0',
      'M0 7Q-35 12 -49 -6Q-26 -8 0 7Q26 -8 49 -6Q35 12 0 7',
      'M-55 0 0 -10 55 0 0 10ZM-32 -6V2M32 -6V2M0 5V14'
    ][theme]
    const special=[
      '<path d="M-53 15Q-68 -12 -45 -34L-49 -16 -40 -28M53 15Q68 -12 45 -34L49 -16 40 -28" fill="var(--hr-hot)" opacity=".8"/>',
      '<ellipse rx="68" ry="20" transform="rotate(-32)"/><ellipse rx="68" ry="20" transform="rotate(32)"/>',
      '<path d="M-22 -44A49 49 0 1 0 49 10A45 45 0 0 1 -22 -44" fill="var(--hr-hot)" opacity=".7"/>',
      '<path d="M0 -57 49 -28 49 28 0 57 -49 28 -49 -28ZM0 -57 49 28H-49ZM0 57 49 -28H-49Z"/>'
    ][theme]
    const corona=power>=5?repeat(power===6?12:6,i=>'<path transform="rotate('+(360*i/(power===6?12:6))+')" d="M-3 -53 0 -'+(i%2?59:65)+' 3 -53Z"/>'):''
    const wings=power===6?'<path d="M-8 -46Q-32 -68 -60 -58L-39 -51 -55 -50 -29 -40 -39 -39 -15 -30ZM8 -46Q32 -68 60 -58L39 -51 55 -50 29 -40 39 -39 15 -30Z" fill="var(--hr-hot)" opacity=".85"/>':''
    const base='<g class="hr-aura '+cls+'" stroke="none" fill="currentColor" transform="translate(50 49)">'+
      '<ellipse cy="42" rx="'+radius+'" ry="10" opacity=".28"/>'+
      '<g fill="none" stroke="currentColor" stroke-width="1.4"><ellipse cy="42" rx="'+(radius-3)+'" ry="8"/>'+
      '<path transform="translate(0 42)" d="'+feet+'"/>'+
      (power>=2?ring(radius-3,'16 7',1.6):'')+(power>=3?special:'')+
      (power>=4?ring(radius+3,'1 5',2.5):'')+'</g>'+wings+
      '<g class="hr-wheel">'+orbit+'</g>'+
      (power>=4?'<g class="hr-dial" fill="var(--hr-hot)" stroke="var(--hr-hot)" stroke-width=".9">'+ring(radius-7,'7 3 1 3')+corona+'</g>':'')+
      (power>=3?'<g transform="translate(0 -'+(radius+2)+') scale('+(power/7)+')" fill="var(--hr-hot)">'+sigils[theme]+'</g>':'')+
      '</g>'
    const sparks=repeat(power+1,i=>{
      const x=(i%2?1:-1)*(35+(i*11)%18),y=39-(i*23)%72
      return '<path transform="translate('+x+' '+y+') scale('+(i%2 ? .52 : .76)+')" d="'+glint+'"/>'
    })
    const front='<g class="hr-aura '+cls+'" transform="translate(50 49)" stroke="none" fill="var(--hr-hot)">'+
      '<g class="hr-motes">'+sparks+'</g>'+
      (power>1?'<path d="M-40 44Q0 59 40 44Q0 54 -40 44" fill="currentColor"/>':'')+
      (power>=4?'<g transform="translate(0 48) scale(.7)">'+sigils[theme]+'</g>':'')+'</g>'
    return {base,front}
  }
  function art(id){
    const data=read(id)
    if(!data)return null
    if(!cache.has(id))cache.set(id,build(data.theme,data.power,data.cls))
    return cache.get(id)
  }
  return {read,mark,art}
})()
