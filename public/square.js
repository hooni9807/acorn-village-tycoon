// 방이 갱신되어도 같은 캐릭터의 위치와 진행 중인 애니메이션은 유지한다.
export function createSquare(move, mine) {
  const area = document.createElement('div')
  area.className = 'square'
  area.ariaLabel = '함께 노는 광장'
  area.innerHTML = '<span class="square-tip"></span>'
  const actors = new Map()
  const spots = [
    [20, 72],
    [50, 47],
    [80, 72],
  ]
  const rocks = spots.map(([x, y], i) => {
    const b = document.createElement('button')
    b.className = 'vein'
    b.ariaLabel = i + 1 + '번 수정 광맥 채굴'
    b.style.left = x + '%'
    b.style.top = y + '%'
    b.innerHTML = '<img src="art/vein.svg" alt="">'
    b.onclick = () => mine(x, y)
    area.append(b)
    return b
  })
  area.onclick = (event) => {
    if (event.target.closest('button')) return
    const rect = area.getBoundingClientRect()
    const at = (n, min, max) => Math.max(min, Math.min(max, Math.round(n * 100)))
    move(
      at((event.clientX - rect.x) / rect.width, 8, 92),
      at((event.clientY - rect.y) / rect.height, 32, 90),
    )
  }
  function sync(players, uid, mode, local, canMine) {
    const dungeon = mode === 'dungeon'
    area.classList.toggle('cave', dungeon)
    const tip = dungeon ? '수정을 눌러 채굴해요' : '바닥을 눌러 이동해요'
    if(area.firstChild.textContent!==tip)area.firstChild.textContent=tip
    for (const rock of rocks) {
      if(rock.hidden===dungeon)rock.hidden=!dungeon
      if(rock.disabled!==!canMine)rock.disabled=!canMine
    }
    for (const [id, entry] of actors) {
      if (!players.some(([, p]) => p.uid === id)) {
        entry.node.remove()
        clearTimeout(entry.timer)
        actors.delete(id)
      }
    }
    for (const [seat, p] of players) {
      const me = p.uid === uid
      const m = me ? local : p
      let entry = actors.get(p.uid)
      if (!entry) {
        const node = document.createElement('div')
        node.className = 'walker' + (me ? ' self' : '')
        node.append(document.createElement('span'), document.createElement('small'))
        area.append(node)
        entry = { node }
        actors.set(p.uid, entry)
      }
      const node = entry.node
      const look = me ? Actors.townKey() : Actors.lookKey(p)
      if (entry.look !== look) {
        if (entry.look == null) node.firstChild.replaceWith(me ? Actors.sprite() : Actors.sprite(p))
        else Actors.redress(node.firstChild,me ? undefined : p)
        entry.look = look
      }
      const rank = me ? { level: window.Status.level(), honor: window.Awards.publicHonor() } : p
      if (entry.rank !== rank.level + ':' + rank.honor) {
        entry.rank = rank.level + ':' + rank.honor
        const name = node.querySelector(':scope > small')
        Actors.tag(node, rank)
        node.append(name)
      }
      const caption =
        (me ? '나' : Actors.names[p.icon] + ' ' + (+seat + 1)) + (dungeon ? ' · ' + m.gems : '')
      if(node.lastChild.textContent!==caption)node.lastChild.textContent=caption
      if (entry.step === m.step) continue
      const walking = entry.step != null && (entry.x !== m.x || entry.y !== m.y)
      node.style.left = m.x + '%'
      node.style.top = m.y + '%'
      node.style.zIndex = String(m.y)
      node.dataset.action = m.action
      if (dungeon && m.action === 'mine') {
        const nearest = spots.reduce((a, b) =>
          Math.abs(a[0] - m.x) < Math.abs(b[0] - m.x) ? a : b,
        )
        node.dataset.facing = m.x > nearest[0] ? 'left' : 'right'
      } else if (walking) node.dataset.facing = 'front'
      else node.dataset.facing = 'right'
      clearTimeout(entry.timer)
      if (walking) Actors.walk(node.firstChild, m.x - entry.x, m.y - entry.y, 430)
      if (entry.step != null && m.action !== 'walk') {
        entry.timer = setTimeout(
          () => Actors.pose(node.firstChild, m.action, 1350),
          walking ? 410 : 0,
        )
      }
      Object.assign(entry, { step: m.step, x: m.x, y: m.y })
    }
  }
  // 화면에 보이는 캐릭터만 말풍선을 띄운다.
  function say(m) {
    const node = area.isConnected && actors.get(m.uid)?.node
    if (!node) return false
    window.Chat.bubble(node, m)
    const box = area.getBoundingClientRect()
    return box.bottom > 90 && box.top < innerHeight - 60
  }
  return { area, sync, say }
}
