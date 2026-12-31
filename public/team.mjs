// 함께 출발한 인원
export const crew = (started) => [0, 1, 2, 3, 4, 5].filter((k) => started?.[k]).length
export function validHome(home) {
  return (
    /^[0-5]{6}$/.test(home.lots) &&
    /^[xepsw]{6}$/.test(home.farm) &&
    /^[0-9a-f]{16}$/.test(home.rev) &&
    /^(?:[0-9a-f]{16})?$/.test(home.ack) &&
    (!Object.hasOwn(home, 'honor') ||
      (Number.isInteger(home.honor) && home.honor >= 0 && home.honor <= 24)) &&
    (!Object.hasOwn(home, 'level') ||
      (Number.isInteger(home.level) && home.level >= 1 && home.level <= 999)) &&
    typeof home.armed === 'boolean' &&
    ['lots', 'farm', 'rev', 'ack'].every((k) => typeof home[k] === 'string')
  )
}
