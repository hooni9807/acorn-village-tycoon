// 화면의 부하를 줄이는 공통 박자.
// SVG 안쪽의 움직임은 그래픽 장치가 나눠 맡지 못해 매 프레임 스타일 계산과 칠하기를 다시 한다.
// 마을과 이동 장면의 캐릭터는 브라우저 대신 여기서 초당 14번만 넘긴다. 걸어가는 이동은 그대로 부드럽다.
window.Pace = (() => {
  const dialogs = document.getElementsByTagName('dialog')
  const modal = () => {
    for (const d of dialogs) if (d.open) return true
    return false
  }
  const traveling = () => document.body.classList.contains('traveling')
  let last = performance.now()
  function beat() {
    const t = performance.now(),
      step = Math.min(200, t - last)
    last = t
    const open = modal()
    main.classList.toggle('resting', open)
    if (document.hidden || Paint.still.matches) return
    const scene = document.querySelector('body > .journey')
    const root = scene || (open ? null : main)
    if (!root) return
    // 읽기를 모두 끝낸 뒤에 한꺼번에 쓴다. 섞으면 움직임 하나마다 스타일을 다시 계산한다.
    const next = []
    for (const a of root.getAnimations({ subtree: true }))
      if (a.effect.target.ownerSVGElement?.parentNode.classList.contains('actor') && a.playState === 'paused') next.push([a, a.currentTime + step])
    for (const [a, time] of next) a.currentTime = time
  }
  setInterval(beat, 70)
  return { modal, traveling }
})()
