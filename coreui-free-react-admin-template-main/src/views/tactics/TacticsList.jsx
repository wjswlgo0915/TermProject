
import React, { useEffect, useState } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CFormInput,
} from '@coreui/react'
import { onAuthStateChanged } from 'firebase/auth'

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

import { auth, db } from '../../firebase'

const TacticsList = () => {
  const [tacticName, setTacticName] = useState('')
  const [tactics, setTactics] = useState([])
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')

  // 로그인 상태 확인 및 전술 목록 불러오기
  useEffect(() => {
    let unsubscribeTactics = () => {}

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      unsubscribeTactics()
      unsubscribeTactics = () => {}

      setUser(currentUser)
      setTactics([])
      setError('')
      setAuthLoading(false)

      if (!currentUser) {
        return
      }

      const tacticsQuery = query(
        collection(db, 'tactics'),
        where('userId', '==', currentUser.uid),
      )

      unsubscribeTactics = onSnapshot(
        tacticsQuery,
        (snapshot) => {
          const savedTactics = snapshot.docs.map((tacticDoc) => ({
            id: tacticDoc.id,
            ...tacticDoc.data(),
          }))

          setTactics(savedTactics)
        },
        (err) => {
          console.error(err)
          setError('전술 목록을 불러오지 못했습니다.')
        },
      )
    })

    return () => {
      unsubscribeAuth()
      unsubscribeTactics()
    }
  }, [])

  // 새로운 전술 저장
  const handleAdd = async () => {
    if (!tacticName.trim()) {
      alert('전술 이름을 입력해 주세요.')
      return
    }

    if (!user) {
      alert('로그인 후 전술을 저장할 수 있습니다.')
      return
    }

    setLoading(true)
    setError('')

    try {
      await addDoc(collection(db, 'tactics'), {
        name: tacticName.trim(),
        formation: '4-3-3',
        players: [],
        userId: user.uid,
        createdAt: new Date(),
      })

      setTacticName('')
    } catch (err) {
      console.error(err)
      setError('전술 저장에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  // 기존 전술 삭제
  const handleDelete = async (tacticId) => {
    if (!user) {
      alert('로그인이 필요합니다.')
      return
    }

    const confirmed = window.confirm('이 전술을 삭제하시겠습니까?')

    if (!confirmed) {
      return
    }

    setDeletingId(tacticId)
    setError('')

    try {
      await deleteDoc(doc(db, 'tactics', tacticId))
    } catch (err) {
      console.error(err)
      setError('전술 삭제에 실패했습니다.')
    } finally {
      setDeletingId(null)
    }
  }

  // 저장된 전술 이름 수정
  const handleUpdate = async (tacticId, currentName) => {
    if (!user) {
      alert('로그인이 필요합니다.')
      return
    }

    const newName = window.prompt('새 전술 이름을 입력하세요.', currentName)

    // 취소 버튼을 누른 경우
    if (newName === null) {
      return
    }

    // 빈 이름은 저장하지 않음
    if (!newName.trim()) {
      alert('전술 이름을 입력해 주세요.')
      return
    }

    // 기존 이름과 같으면 수정하지 않음
    if (newName.trim() === currentName) {
      return
    }

    setError('')

    try {
      await updateDoc(doc(db, 'tactics', tacticId), {
        name: newName.trim(),
      })
    } catch (err) {
      console.error(err)
      setError('전술 수정에 실패했습니다.')
    }
  }

  return (
    <CCard>
      <CCardHeader>
        <strong>내 전술 관리</strong>
      </CCardHeader>

      <CCardBody>
        {authLoading ? (
          <p>로그인 상태 확인 중...</p>
        ) : !user ? (
          <p>전술을 저장하려면 먼저 로그인해 주세요.</p>
        ) : (
          <>
            
            <div className="d-flex gap-2 mb-4">
              <CFormInput
                placeholder="전술 이름을 입력하세요"
                value={tacticName}
                onChange={(event) => setTacticName(event.target.value)}
              />

              <CButton
                color="primary"
                onClick={handleAdd}
                disabled={loading}
                className="text-nowrap"
              >
                {loading ? '저장 중...' : '추가'}
              </CButton>
            </div>


            {error && (
              <p className="text-danger">{error}</p>
            )}

            {tactics.length === 0 ? (
              <p className="text-body-secondary">
                아직 등록된 전술이 없습니다.
              </p>
            ) : (
              <ul className="list-group">
                {tactics.map((tactic) => (
                  <li
                    key={tactic.id}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <span>
                      {tactic.name} ({tactic.formation})
                    </span>

                    
                    <div className="d-flex gap-2">
                      <CButton
                        color="primary"
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdate(tactic.id, tactic.name)}
                        disabled={deletingId !== null}
                      >
                        수정
                      </CButton>

                      <CButton
                        color="danger"
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(tactic.id)}
                        disabled={deletingId !== null}
                      >
                        {deletingId === tactic.id ? '삭제 중...' : '삭제'}
                      </CButton>
                    </div>

                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </CCardBody>
    </CCard>
  )
}

export default TacticsList
