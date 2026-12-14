
import React, { useEffect, useState } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CFormInput,
} from '@coreui/react'
import { onAuthStateChanged } from 'firebase/auth'

import { auth } from '../../firebase'
import { createTactic } from '../../patterns/tacticFactory'
import {
  saveTactic,
  subscribeToTactics,
  renameTactic,
  removeTactic,
} from '../../patterns/tacticRepository'
import { sortTactics } from '../../patterns/tacticSortStrategies'

const TacticsList = () => {
  const [tacticName, setTacticName] = useState('')
  const [tactics, setTactics] = useState([])
  const [sortOrder, setSortOrder] = useState('newest')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')

  // Firebase 로그인 상태 확인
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

      // Repository 패턴: 전술 목록 조회
      unsubscribeTactics = subscribeToTactics(
        currentUser.uid,
        (savedTactics) => {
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

  // Factory + Repository: 전술 추가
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
      // Factory 패턴: 전술 데이터 생성
      const newTactic = createTactic(tacticName, user.uid)

      // Repository 패턴: Firebase에 저장
      await saveTactic(newTactic)

      setTacticName('')
    } catch (err) {
      console.error(err)
      setError('전술 저장에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  // Repository 패턴: 전술 삭제
  const handleDelete = async (tacticId) => {
    if (!user) {
      alert('로그인이 필요합니다.')
      return
    }

    if (!window.confirm('이 전술을 삭제하시겠습니까?')) {
      return
    }

    setDeletingId(tacticId)
    setError('')

    try {
      await removeTactic(tacticId)
    } catch (err) {
      console.error(err)
      setError('전술 삭제에 실패했습니다.')
    } finally {
      setDeletingId(null)
    }
  }

  // Repository 패턴: 전술 이름 수정
  const handleUpdate = async (tacticId, currentName) => {
    if (!user) {
      alert('로그인이 필요합니다.')
      return
    }

    const newName = window.prompt(
      '새 전술 이름을 입력하세요.',
      currentName,
    )

    if (newName === null) {
      return
    }

    if (!newName.trim()) {
      alert('전술 이름을 입력해 주세요.')
      return
    }

    if (newName.trim() === currentName) {
      return
    }

    setUpdatingId(tacticId)
    setError('')

    try {
      await renameTactic(tacticId, newName.trim())
    } catch (err) {
      console.error(err)
      setError('전술 수정에 실패했습니다.')
    } finally {
      setUpdatingId(null)
    }
  }

  // Strategy 패턴: 선택한 정렬 방식으로 전술 목록 정렬
  const sortedTactics = sortTactics(tactics, sortOrder)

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
            {/* 전술 이름 입력 */}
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

            {/* 오류 메시지 */}
            {error && (
              <p className="text-danger">{error}</p>
            )}

            {/* Strategy 패턴: 정렬 방식 선택 */}
            <div className="mb-3">
              <label htmlFor="tactic-sort" className="form-label">
                정렬 방식
              </label>

              <select
                id="tactic-sort"
                className="form-select"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              >
                <option value="newest">최신순</option>
                <option value="oldest">오래된순</option>
                <option value="name">이름순</option>
              </select>
            </div>

            {/* 저장된 전술 목록 */}
            {sortedTactics.length === 0 ? (
              <p className="text-body-secondary">
                아직 등록된 전술이 없습니다.
              </p>
            ) : (
              <ul className="list-group">
                {sortedTactics.map((tactic) => (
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
                        onClick={() =>
                          handleUpdate(tactic.id, tactic.name)
                        }
                        disabled={
                          deletingId !== null ||
                          updatingId !== null
                        }
                      >
                        {updatingId === tactic.id
                          ? '수정 중...'
                          : '수정'}
                      </CButton>

                      <CButton
                        color="danger"
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(tactic.id)}
                        disabled={
                          deletingId !== null ||
                          updatingId !== null
                        }
                      >
                        {deletingId === tactic.id
                          ? '삭제 중...'
                          : '삭제'}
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
