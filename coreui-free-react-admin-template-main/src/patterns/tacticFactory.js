
// Factory 패턴: 경기 정보와 전술 데이터를 생성하는 함수
export const createTactic = (name, userId) => {
  return {
    name: name.trim(),
    homeTeam: '',
    awayTeam: '',
    matchDate: '',
    formation: '4-3-3',
    players: [],
    userId: userId,
    createdAt: new Date(),
  }
}
