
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
import { adaptTactic } from './tacticAdapter'

const tacticsCollection = collection(db, 'tactics')

// Repository 패턴: 전술 생성
export const saveTactic = (tactic) => {
  return addDoc(tacticsCollection, tactic)
}

// Repository + Adapter 패턴: 전술 목록 조회
export const subscribeToTactics = (userId, onSuccess, onError) => {
  const tacticsQuery = query(
    tacticsCollection,
    where('userId', '==', userId),
  )

  return onSnapshot(
    tacticsQuery,
    (snapshot) => {
      // Firestore 데이터를 Adapter로 변환
      const tactics = snapshot.docs.map((tacticDoc) =>
        adaptTactic({
          ...tacticDoc.data(),
          id: tacticDoc.id,
        }),
      )

      onSuccess(tactics)
    },
    onError,
  )
}

// Repository 패턴: 전술 이름 수정
export const renameTactic = (tacticId, name) => {
  return updateDoc(doc(db, 'tactics', tacticId), {
    name,
  })
}

// Repository 패턴: 전술 삭제
export const removeTactic = (tacticId) => {
  return deleteDoc(doc(db, 'tactics', tacticId))
}
