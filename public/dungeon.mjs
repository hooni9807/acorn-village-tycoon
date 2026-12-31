// 여럿이 캐면 목표가 줄어든다. 데이터베이스 규칙의 완료 조건과 같다.
export const goal = 10
export const teamGoal = 8
const gold = 120
const crystals = 1
export const rewardText = gold + '골드 · 달수정 ' + crystals + '개'

// 완료 당시의 참여자를 고정한다. 이후 자리가 바뀌어도 보상은 계정을 따라간다.
export function dungeonResult(group, now) {
  const result = { tag: group.tag }
  let total = 0
  for (const [seat, player] of Object.entries(group.players || {})) {
    if (!player || player.gems <= 0 || player.at <= now - 90000) continue
    result[seat] = player.uid
    total += player.gems
  }
  return total >= teamGoal ? result : null
}

// 방 번호는 재사용되므로 같은 번호에서 마지막으로 지급한 방의 고유 태그를 저장한다.
export function receipt(state, room, tag) {
  const entry = state.dungeonPaid?.[room]
  if (entry === tag && tag) return []
  return entry?.tag === tag && tag ? entry.loot : null
}
export function grantDungeonReward(state, room, group, uid, rollLoot) {
  const result = group?.cleared
  if (!uid || !group?.tag || result?.tag !== group.tag || receipt(state, room, group.tag))
    return false
  if (![0, 1, 2, 3, 4, 5].some((seat) => result[seat] === uid)) return false
  state.gold += gold
  state.forest.items.gem = (state.forest.items.gem || 0) + crystals
  state.forest.found.gem = true
  state.dungeonPaid ??= {}
  state.dungeonPaid[room] = { tag: group.tag, loot: rollLoot(state.raid) }
  return true
}
