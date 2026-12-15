
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CFormInput,
  CFormLabel,
  CRow,
} from '@coreui/react'
import { onAuthStateChanged } from 'firebase/auth'

import { auth } from '../../firebase'
import { tacticFacade } from '../../patterns/tacticFacade'
import { sortTactics } from '../../patterns/tacticSortStrategies'

const TacticsList = () => {
  const navigate = useNavigate()

  const [homeTeam, setHomeTeam] = useState('')
  const [awayTeam, setAwayTeam] = useState('')
  const [matchDate, setMatchDate] = useState('')
  const [search, setSearch] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')

  const [tactics, setTactics] = useState([])
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  // Firebase 로그인 상태와 경기 목록 조회
  useEffect(() => {
    let unsubscribeTactics = () => {}

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      unsubscribeTactics()
      unsubscribeTactics = () => {}

      setUser(currentUser)
      setTactics([])
      setError('')
      setAuthLoading(false)

      if (!currentUser) return

      unsubscribeTactics = tacticFacade.subscribe(
        currentUser.uid,
        (savedTactics) => {
          setTactics(savedTactics)
        },
        (err) => {
          console.error(err)
          setError('경기 목록을 불러오지 못했습니다.')
        },
      )
    })

    return () => {
      unsubscribeAuth()
      unsubscribeTactics()
    }
  }, [])

  // 홈팀과 원정팀으로 경기 제목 자동 생성
  const getMatchTitle = (home, away) => {
    return `${home.trim()} vs ${away.trim()}`
  }

  // 경기 생성 및 전술판 이동
  const handleAdd = async () => {
    if (!user) {
      alert('로그인이 필요합니다.')
      return
    }

    if (!homeTeam.trim() || !awayTeam.trim() || !matchDate) {
      setError('홈팀, 원정팀, 경기 날짜를 모두 입력해 주세요.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const title = getMatchTitle(homeTeam, awayTeam)

      // Facade를 통해 Firebase에 경기 저장
      const savedMatch = await tacticFacade.add(title, user.uid, {
        homeTeam: homeTeam.trim(),
        awayTeam: awayTeam.trim(),
        matchDate,
      })

      setHomeTeam('')
      setAwayTeam('')
      setMatchDate('')

      // 저장된 경기 ID를 전술판으로 전달
      
navigate('/tactic-board', {
  state: {
    match: {
      id: savedMatch.id,
      title,
      homeTeam: homeTeam.trim(),
      awayTeam: awayTeam.trim(),
      matchDate,
    },
  },
})

    } catch (err) {
      console.error(err)
      setError(err.message || '경기 저장에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  // 저장된 경기 편집
  const handleEdit = async (tactic) => {
    const newName = window.prompt('경기 제목을 수정하세요.', tactic.name)

    if (newName === null) return

    const trimmedName = newName.trim()

    if (!trimmedName || trimmedName.length > 30) {
      alert('경기 제목을 1~30자로 입력해 주세요.')
      return
    }

    setBusyId(tactic.id)
    setError('')

    try {
      await tacticFacade.rename(tactic.id, trimmedName)
    } catch (err) {
      console.error(err)
      setError('경기 수정에 실패했습니다.')
    } finally {
      setBusyId(null)
    }
  }

  // 저장된 경기 삭제
  const handleDelete = async (tacticId) => {
    if (!window.confirm('이 경기를 삭제하시겠습니까?')) return

    setBusyId(tacticId)
    setError('')

    try {
      await tacticFacade.remove(tacticId)
    } catch (err) {
      console.error(err)
      setError('경기 삭제에 실패했습니다.')
    } finally {
      setBusyId(null)
    }
  }

  // 검색 + Strategy 패턴 정렬
  const filteredTactics = tactics.filter((tactic) => {
    const keyword = search.toLowerCase()

    return (
      (tactic.name || '').toLowerCase().includes(keyword) ||
      (tactic.homeTeam || '').toLowerCase().includes(keyword) ||
      (tactic.awayTeam || '').toLowerCase().includes(keyword)
    )
  })

  const sortedTactics = sortTactics(filteredTactics, sortOrder)

  return (
    <div>
      <CButton
        color="link"
        className="ps-0 mb-3 text-decoration-none"
        onClick={() => navigate('/dashboard')}
      >
        ← 이전 화면으로 돌아가기
      </CButton>

      <CCard className="mb-4">
        <CCardHeader>
          <strong>새 경기 정보 입력</strong>
        </CCardHeader>

        <CCardBody>
          {authLoading ? (
            <p>로그인 상태 확인 중...</p>
          ) : !user ? (
            <p>경기를 저장하려면 먼저 로그인해 주세요.</p>
          ) : (
            <>
              <p className="text-body-secondary small">
                * 표시된 항목은 필수 입력입니다.
              </p>

              <CRow className="g-3">
                <CCol md={6}>
                  <CFormLabel htmlFor="homeTeam">
                    홈팀 <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    id="homeTeam"
                    placeholder="홈팀 이름"
                    value={homeTeam}
                    onChange={(e) => setHomeTeam(e.target.value)}
                  />
                </CCol>

                <CCol md={6}>
                  <CFormLabel htmlFor="awayTeam">
                    원정팀 <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    id="awayTeam"
                    placeholder="원정팀 이름"
                    value={awayTeam}
                    onChange={(e) => setAwayTeam(e.target.value)}
                  />
                </CCol>

                <CCol md={6}>
                  <CFormLabel htmlFor="matchDate">
                    경기 날짜 <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    id="matchDate"
                    type="date"
                    value={matchDate}
                    onChange={(e) => setMatchDate(e.target.value)}
                  />
                </CCol>

                <CCol
                  md={6}
                  className="d-flex align-items-end justify-content-md-end"
                >
                  <CButton
                    color="primary"
                    onClick={handleAdd}
                    disabled={loading}
                  >
                    {loading ? '저장 중...' : '전술 만들기 →'}
                  </CButton>
                </CCol>
              </CRow>

              {error && (
                <p className="text-danger mt-3 mb-0">{error}</p>
              )}
            </>
          )}
        </CCardBody>
      </CCard>

      <CCard>
        <CCardHeader>
          <strong>저장된 경기</strong>
        </CCardHeader>

        <CCardBody>
          <CRow className="g-3 mb-3">
            <CCol md={8}>
              <CFormInput
                placeholder="경기 제목 또는 팀 이름 검색"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </CCol>

            <CCol md={4}>
              <select
                className="form-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="경기 정렬"
              >
                <option value="newest">최신 등록순</option>
                <option value="oldest">오래된순</option>
                <option value="name">이름순</option>
              </select>
            </CCol>
          </CRow>

          {sortedTactics.length === 0 ? (
            <p className="text-body-secondary">
              {search
                ? '검색 결과가 없습니다.'
                : '아직 저장된 경기가 없습니다.'}
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>경기 제목</th>
                    <th>경기 날짜</th>
                    <th>관리</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedTactics.map((tactic) => (
                    <tr key={tactic.id}>
                      <td>
                        <div className="fw-semibold">
                          {tactic.name}
                        </div>
                        {tactic.homeTeam && tactic.awayTeam && (
                          <small className="text-body-secondary">
                            {tactic.homeTeam} vs {tactic.awayTeam}
                          </small>
                        )}
                      </td>

                      <td>{tactic.matchDate || '-'}</td>

                      <td>
                        <div className="d-flex gap-2">
                          <CButton
                            color="primary"
                            variant="outline"
                            size="sm"
                            disabled={busyId !== null}
                            
onClick={() =>
  navigate('/tactic-board', {
    state: {
      match: {
        id: tactic.id,
        title: tactic.name,
        homeTeam: tactic.homeTeam || '',
        awayTeam: tactic.awayTeam || '',
        matchDate: tactic.matchDate || '',
      },
    },
  })
}

                          >
                            전술판
                          </CButton>

                          <CButton
                            color="secondary"
                            variant="outline"
                            size="sm"
                            disabled={busyId !== null}
                            onClick={() => handleEdit(tactic)}
                          >
                            편집
                          </CButton>

                          <CButton
                            color="danger"
                            variant="outline"
                            size="sm"
                            disabled={busyId !== null}
                            onClick={() => handleDelete(tactic.id)}
                          >
                            삭제
                          </CButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CCardBody>
      </CCard>
    </div>
  )
}

export default TacticsList
