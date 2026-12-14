
import {
  saveTactic,
  renameTactic,
  removeTactic,
} from './tacticRepository'

// 전술 추가 명령
export class AddTacticCommand {
  constructor(tactic) {
    this.tactic = tactic
  }

  execute() {
    return saveTactic(this.tactic)
  }
}

// 전술 이름 수정 명령
export class RenameTacticCommand {
  constructor(tacticId, name) {
    this.tacticId = tacticId
    this.name = name
  }

  execute() {
    return renameTactic(this.tacticId, this.name)
  }
}

// 전술 삭제 명령
export class DeleteTacticCommand {
  constructor(tacticId) {
    this.tacticId = tacticId
  }

  execute() {
    return removeTactic(this.tacticId)
  }
}
