
import {
  doc,
  getDoc,
  updateDoc,
  FieldPath,
  serverTimestamp,
} from 'firebase/firestore'

import { db } from '../firebase'

// 경기 정보 및 소유자 확인
const getMatchReference = async (matchId, userId) => {
  if (!matchId || !userId) {
    throw new Error('경기 ID와 로그인 정보가 필요합니다.')
  }

  const matchRef = doc(db, 'tactics', matchId)
  const snapshot = await getDoc(matchRef)

  if (!snapshot.exists()) {
    throw new Error('경기 정보를 찾을 수 없습니다.')
  }

  if (snapshot.data().userId !== userId) {
    throw new Error('이 경기에 접근할 권한이 없습니다.')
  }

  return { matchRef, snapshot }
}

// Firebase에서 전술판 데이터 불러오기
export const loadTacticBoard = async (matchId, userId) => {
  const { snapshot } = await getMatchReference(matchId, userId)

  return snapshot.data().boardData || {}
}

// Firebase에 전술판 데이터 저장하기
export const saveTacticBoard = async (matchId, userId, boardData) => {
  const { matchRef } = await getMatchReference(matchId, userId)

  const updates = []

  // 전술 탭 목록 저장
  if (Array.isArray(boardData.tabs)) {
    updates.push(
      new FieldPath('boardData', 'tabs'),
      boardData.tabs,
    )
  }

  // 각 전술의 선수 명단과 포메이션 개별 저장
  if (boardData.boards) {
    for (const [storageKey, board] of Object.entries(boardData.boards)) {
      updates.push(
        new FieldPath('boardData', 'boards', storageKey),
        board,
      )
    }
  }

  if (updates.length === 0) return

  updates.push('boardUpdatedAt', serverTimestamp())

  await updateDoc(matchRef, ...updates)
}