
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'

import { db } from '../firebase'

const tacticsCollection = collection(db, 'tactics')

// 전술 생성
export const saveTactic = (tactic) => {
  return addDoc(tacticsCollection, tactic)
}

// 사용자별 전술 목록 실시간 조회
export const subscribeToTactics = (userId, onSuccess, onError) => {
  const tacticsQuery = query(
    tacticsCollection,
    where('userId', '==', userId),
  )

  return onSnapshot(
    tacticsQuery,
    (snapshot) => {
      const tactics = snapshot.docs.map((tacticDoc) => ({
        ...tacticDoc.data(),
        id: tacticDoc.id,
      }))

      onSuccess(tactics)
    },
    onError,
  )
}

// 전술 이름 수정
export const renameTactic = (tacticId, name) => {
  return updateDoc(doc(db, 'tactics', tacticId), {
    name,
  })
}

// 전술 삭제
export const removeTactic = (tacticId) => {
  return deleteDoc(doc(db, 'tactics', tacticId))
}
