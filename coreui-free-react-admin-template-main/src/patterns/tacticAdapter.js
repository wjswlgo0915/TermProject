
// Adapter 패턴: Firebase 데이터를 화면에서 사용할 형태로 변환
export const adaptTactic = (tactic) => {
  const createdAt = tactic.createdAt

  let createdAtMillis = 0

  if (createdAt && typeof createdAt.toMillis === 'function') {
    // Firestore Timestamp를 밀리초로 변환
    createdAtMillis = createdAt.toMillis()
  } else if (createdAt instanceof Date) {
    // JavaScript Date를 밀리초로 변환
    createdAtMillis = createdAt.getTime()
  } else if (typeof createdAt === 'number') {
    createdAtMillis = createdAt
  }

  return {
    ...tactic,
    createdAtMillis,
  }
}
