import { useAppDialog } from '../../components/AppDialog'
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CButton, CCard, CCardBody, CFormInput, CFormSelect } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowRight,
  cilPlus,
  cilHome,
  cilAirplaneMode,
  cilNotes,
  cilLayers,
  cilSearch,
  cilPencil,
  cilTrash,
} from '@coreui/icons'
import './tactics-list.css'

import { onAuthStateChanged } from 'firebase/auth'

import { auth } from '../../firebase'
import { tacticFacade } from '../../patterns/tacticFacade'
import { sortTactics } from '../../patterns/tacticSortStrategies'

// MatchBoard keeps one tab per tactic, shared by the two teams.
function tacticCount(match) {
  try {
    const tabs = JSON.parse(localStorage.getItem('tacticnote:tabs:v1:' + JSON.stringify(match.id)))
    if (Array.isArray(tabs) && tabs.length) return tabs.length
  } catch {
    // Local storage may be unavailable.
  }
  return match.boardData?.tabs?.length || 1
}

function MatchField({ label, icon, ...props }) {
  return (
    <label className="match-field">
      <span>
        {label} <span className="text-danger">*</span>
      </span>
      <span className="match-input">
        {icon && <CIcon icon={icon} />}
        <CFormInput {...props} required />
      </span>
    </label>
  )
}

const TacticsList = () => {
  const showDialog = useAppDialog()
  const navigate = useNavigate()

  const [homeTeam, setHomeTeam] = useState('')
  const [awayTeam, setAwayTeam] = useState('')
  const [matchTitle, setMatchTitle] = useState('')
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

  function openMatch({ id, name, homeTeam, awayTeam, matchDate }) {
    navigate('/tactic-board', {
      state: { match: { id, title: name, homeTeam, awayTeam, matchDate } },
    })
  }

  // 경기 생성 및 전술판 이동
  const handleAdd = async () => {
    if (!user) {
      await showDialog({ title: '로그인 필요', message: '로그인이 필요합니다.', kind: 'error' })
      return
    }

    if (!homeTeam.trim() || !awayTeam.trim() || !matchTitle.trim() || !matchDate) {
      setError('홈팀, 원정팀, 경기 제목, 경기 날짜를 모두 입력해 주세요.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const title = matchTitle.trim()

      // Facade를 통해 Firebase에 경기 저장
      const savedMatch = await tacticFacade.add(title, user.uid, {
        homeTeam: homeTeam.trim(),
        awayTeam: awayTeam.trim(),
        matchDate,
      })

      setHomeTeam('')
      setAwayTeam('')
      setMatchDate('')

      setMatchTitle('')
      openMatch({
        id: savedMatch.id,
        name: title,
        homeTeam: homeTeam.trim(),
        awayTeam: awayTeam.trim(),
        matchDate,
      })
    } catch (err) {
      console.error(err)
      setError(err.message || '경기 저장에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  // 저장된 경기 삭제
  const handleDelete = async (tacticId) => {
    const confirmed = await showDialog({
      kind: 'delete',
      title: '경기 삭제',
      message: '이 경기를 삭제할까요?',
    })
    if (!confirmed) return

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

  const keyword = search.trim().toLowerCase()
  const filteredTactics = tactics.filter((match) =>
    [match.name, match.homeTeam, match.awayTeam].some((value) =>
      (value || '').trim().toLowerCase().startsWith(keyword),
    ),
  )
  const sortedTactics = sortTactics(filteredTactics, sortOrder)

  return (
    <div className="match-page" data-coreui-theme="dark">
      <div className="match-content">
        <CCard className="match-create">
          <CCardBody>
            <h2>
              <CIcon icon={cilPlus} />새 경기 정보 입력
            </h2>
            {authLoading ? (
              <p role="status">로그인 상태 확인 중...</p>
            ) : !user ? (
              <p>경기를 저장하려면 먼저 로그인해 주세요.</p>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  if (!loading) handleAdd()
                }}
              >
                <MatchField
                  label="홈팀"
                  icon={cilHome}
                  placeholder="홈팀 이름"
                  value={homeTeam}
                  onChange={(e) => setHomeTeam(e.target.value)}
                />
                <MatchField
                  label="원정팀"
                  icon={cilAirplaneMode}
                  placeholder="원정팀 이름"
                  value={awayTeam}
                  onChange={(e) => setAwayTeam(e.target.value)}
                />
                <MatchField
                  label="경기 제목"
                  icon={cilNotes}
                  placeholder="경기 제목 입력"
                  maxLength={30}
                  value={matchTitle}
                  onChange={(e) => setMatchTitle(e.target.value)}
                />
                <MatchField
                  label="경기 날짜"
                  type="date"
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                />
                <CButton type="submit" className="match-submit" disabled={loading}>
                  {loading ? '저장 중...' : '전술 만들기'} <CIcon icon={cilArrowRight} />
                </CButton>
              </form>
            )}
          </CCardBody>
        </CCard>
        {error && (
          <p role="alert" className="text-danger mt-3">
            {error}
          </p>
        )}
        <section className="match-saved" aria-labelledby="saved-title">
          <div className="match-toolbar">
            <h2 id="saved-title">
              <CIcon icon={cilLayers} />
              저장된 경기
            </h2>
            <CFormSelect
              aria-label="경기 정렬"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="newest">최신 등록순</option>
              <option value="oldest">오래된순</option>
              <option value="name">이름순</option>
            </CFormSelect>
          </div>
          <div className="match-input">
            <CIcon icon={cilSearch} />
            <CFormInput
              type="search"
              aria-label="경기 제목 또는 팀 이름 검색"
              placeholder="경기 제목, 팀 이름으로 검색하세요."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {sortedTactics.length === 0 ? (
            <p className="match-empty" role="status">
              {keyword ? '검색 결과가 없습니다.' : '아직 저장된 경기가 없습니다.'}
            </p>
          ) : (
            <table aria-label="저장된 경기">
              <thead>
                <tr>
                  <th>경기 제목</th>
                  <th>경기 날짜</th>
                  <th>전술 수</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {sortedTactics.map((match) => (
                  <tr key={match.id}>
                    <td className="fw-semibold">{match.name}</td>
                    <td>{match.matchDate?.replaceAll('-', '.') || '-'}</td>
                    <td>
                      <span className="match-count">{tacticCount(match)}개</span>
                    </td>
                    <td>
                      <div className="match-actions">
                        <button
                          type="button"
                          disabled={busyId !== null}
                          onClick={() => openMatch(match)}
                          aria-label={match.name + ' 편집'}
                        >
                          <CIcon icon={cilPencil} />
                          편집
                        </button>
                        <button
                          type="button"
                          disabled={busyId !== null}
                          onClick={() => handleDelete(match.id)}
                          aria-label={match.name + ' 삭제'}
                        >
                          <CIcon icon={cilTrash} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  )
}

export default TacticsList
