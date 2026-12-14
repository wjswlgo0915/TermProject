
import { createTactic } from './tacticFactory'
import { withTacticValidation } from './tacticDecorator'
import {
  AddTacticCommand,
  RenameTacticCommand,
  DeleteTacticCommand,
} from './tacticCommands'
import { subscribeToTactics } from './tacticRepository'

// Decorator + Factory 연결
const createValidatedTactic = withTacticValidation(createTactic)

// Facade 패턴: 전술 관리 기능 통합
export const tacticFacade = {
  // 경기 정보 저장
  add(name, userId, matchInfo = {}) {
    const tactic = createValidatedTactic(name, userId)

    const match = {
      ...tactic,
      homeTeam: matchInfo.homeTeam || '',
      awayTeam: matchInfo.awayTeam || '',
      matchDate: matchInfo.matchDate || '',
    }

    const command = new AddTacticCommand(match)
    return command.execute()
  },

  // 저장된 경기 목록 조회
  subscribe(userId, onSuccess, onError) {
    return subscribeToTactics(userId, onSuccess, onError)
  },

  // 경기 제목 수정
  rename(tacticId, name) {
    const command = new RenameTacticCommand(tacticId, name)
    return command.execute()
  },

  // 경기 삭제
  remove(tacticId) {
    const command = new DeleteTacticCommand(tacticId)
    return command.execute()
  },
}
