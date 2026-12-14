
const getCreatedTime = (tactic) => {
  const value = tactic.createdAt

  if (value && typeof value.toMillis === 'function') {
    return value.toMillis()
  }

  if (value instanceof Date) {
    return value.getTime()
  }

  return 0
}

// Strategy 패턴: 정렬 방법 정의
export const tacticSortStrategies = {
  newest: (a, b) => getCreatedTime(b) - getCreatedTime(a),

  oldest: (a, b) => getCreatedTime(a) - getCreatedTime(b),

  name: (a, b) => a.name.localeCompare(b.name, 'ko'),
}

// 선택한 정렬 전략을 실행
export const sortTactics = (tactics, strategy = 'newest') => {
  const compare = tacticSortStrategies[strategy] || tacticSortStrategies.newest

  return [...tactics].sort(compare)
}
