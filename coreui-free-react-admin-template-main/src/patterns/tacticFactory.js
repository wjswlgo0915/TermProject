
export const createTactic = (name, userId) => {
  return {
    name: name.trim(),
    formation: '4-3-3',
    players: [],
    userId: userId,
    createdAt: new Date(),
  }
}
