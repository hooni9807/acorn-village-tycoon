// 서버 입장 시각이 같으면 자리 번호 순으로 방장을 정한다.
export function members(group, now) {
  return Object.entries(group?.players || {})
    .filter(([, p]) => p && now - p.at < 90000)
    .sort(([a, x], [b, y]) => x.joined - y.joined || Number(a) - Number(b))
}

export function roster(group, now) {
  const list = members(group, now)
  if (group?.started || list.length < 2 || list.slice(1).some(([, p]) => !p.ready)) return null
  return {
    tag: group.tag,
    host: list[0][0],
    ...Object.fromEntries(list.map(([k, p]) => [k, p.uid])),
  }
}
