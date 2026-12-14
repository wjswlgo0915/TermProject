
// 기본 전술 생성 함수를 감싸 검증 기능을 추가하는 Decorator
export const withTacticValidation = (createFunction) => {
  return (name, userId) => {
    const trimmedName = name.trim()

    if (!trimmedName) {
      throw new Error('전술 이름을 입력해 주세요.')
    }

    if (trimmedName.length > 30) {
      throw new Error('전술 이름은 30자 이내로 입력해 주세요.')
    }

    return createFunction(trimmedName, userId)
  }
}
