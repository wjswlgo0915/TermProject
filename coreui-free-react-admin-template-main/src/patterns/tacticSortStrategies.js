
 // Strategy 패턴: Adapter가 변환한 날짜 데이터를 사용
export const tacticSortStrategies = {
  // 최신 전술부터 표시
  newest: (a, b) => b.createdAtMillis - a.createdAtMillis,

  // 오래된 전술부터 표시
  oldest: (a, b) => a.createdAtMillis - b.createdAtMillis,

  // 전술 이름 가나다순 정렬
  name: (a, b) => a.name.localeCompare(b.name, 'ko'),
}

// 선택한 정렬 전략 실행
export const sortTactics = (tactics, strategy = 'newest') => {
  const compare = tacticSortStrategies[strategy] || tacticSortStrategies.newest

  return [...tactics].sort(compare)
}
