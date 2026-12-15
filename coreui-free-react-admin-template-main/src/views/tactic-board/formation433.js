// The first and last lines are defence and attack. Each middle line is independent.
export function parseFormation(value) {
  if (!value) return { rows: [], error: '' }
  if (!/^[1-9](?:-[1-9]){2,4}$/.test(value)) {
    return { rows: [], error: '4-2-3-1 형식으로 입력해 주세요.' }
  }
  const rows = value.split('-').map(Number)
  const total = rows.reduce((sum, count) => sum + count, 0)
  let error = ''
  if (total > 10) error = '필드 플레이어는 최대 10명까지 배치할 수 있습니다.'
  else if (total < 6) error = '골키퍼 포함 최소 7명의 선수가 필요합니다.'
  else if (rows[0] > 6) error = '수비수는 최대 6명까지 배치할 수 있습니다.'
  else if (rows.slice(1, -1).some((count) => count > 6))
    error = '미드필더는 한 줄에 최대 6명까지 배치할 수 있습니다.'
  else if (rows.at(-1) > 5) error = '공격수는 최대 5명까지 배치할 수 있습니다.'
  return { rows: error ? [] : rows, error }
}

function linePositions(line, lines, count) {
  if (line === 0) {
    if (count <= 3) return Array(count).fill('CB')
    return ['LB', ...Array(count - 2).fill('CB'), 'RB']
  }
  if (line === lines - 1) {
    if (count <= 2) return Array(count).fill('ST')
    return ['LW', ...Array(count - 2).fill('ST'), 'RW']
  }
  if (lines > 3 && line === 1) return Array(count).fill('CDM')
  if (lines > 3 && line === lines - 2) {
    return count === 3 ? ['LAM', 'CAM', 'RAM'] : Array(count).fill('CAM')
  }
  return count >= 4 ? ['LM', ...Array(count - 2).fill('CM'), 'RM'] : Array(count).fill('CM')
}

export function buildFormation(rows) {
  if (!rows.length) return []
  const slots = [{ id: 'gk', position: 'GK', x: 50, y: 90 }]
  rows.forEach((count, line) => {
    const y = 72 - (line * 57) / (rows.length - 1)
    linePositions(line, rows.length, count).forEach((position, column) => {
      const x = 6 + ((column + 0.5) * 88) / count
      slots.push({ id: line + '-' + column, position, x, y })
    })
  })
  return slots
}

// Fill repeated positions in roster order without changing the registered lineup.
export function placeStarters(slots, players, overrides = {}, substitutions = {}) {
  const remaining = players.filter((player) => player.slot)
  const bench = new Map(players.filter((p) => !p.slot).map((p) => [p.id, p]))
  return slots.map((slot) => {
    const position = overrides[slot.id] ?? slot.position
    const index = remaining.findIndex((player) => player.position === position)
    const starter = index === -1 ? undefined : remaining.splice(index, 1)[0]
    const replacement = starter && bench.get(substitutions[starter.id])
    if (replacement) bench.delete(replacement.id)
    return { ...slot, position, starter, player: replacement ?? starter }
  })
}
