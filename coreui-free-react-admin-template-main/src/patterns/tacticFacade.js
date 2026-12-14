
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

// Facade 패턴: 여러 기능을 하나의 서비스로 제공
export const tacticFacade = {
  // 전술 추가
  add(name, userId) {
    const tactic = createValidatedTactic(name, userId)
    const command = new AddTacticCommand(tactic)
    return command.execute()
  },

  // 전술 목록 구독
  subscribe(userId, onSuccess, onError) {
    return subscribeToTactics(userId, onSuccess, onError)
  },

  // 전술 이름 수정
  rename(tacticId, name) {
    const command = new RenameTacticCommand(tacticId, name)
    return command.execute()
  },

  // 전술 삭제
  remove(tacticId) {
    const command = new DeleteTacticCommand(tacticId)
    return command.execute()
  },
}
