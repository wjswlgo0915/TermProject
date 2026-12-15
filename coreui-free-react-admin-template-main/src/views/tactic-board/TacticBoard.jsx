import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilActionUndo, cilReload, cilSwapHorizontal, cilTrash } from '@coreui/icons'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  CButton,
  CCard,
  CCardBody,
  CFormInput,
  CFormSelect,
  CTable,
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
  CModalFooter,
} from '@coreui/react'
import { formation433 } from './formation433'
import './tactic-board.css'

const Pitch = ({ formation, players, edit, context }) => (
  <div className="tactic-board-pitch">
    <div className="tactic-board-markings" aria-hidden="true">
      <span className="tactic-board-halfway" />
      <span className="tactic-board-circle" />
      <span className="tactic-board-area tactic-board-area-top" />
      <span className="tactic-board-area tactic-board-area-bottom" />
    </div>
    {formation && (
      <ul className="tactic-board-players" aria-label="4-3-3 선수 배치">
        {formation433.map(({ id, position, x, y }) => {
          const p = players.find((item) => item.slot === id)
          return (
            <li key={id} className="tactic-board-player" style={{ left: x + '%', top: y + '%' }}>
              {p ? (
                <button
                  type="button"
                  className={id === 'gk' ? 'tb-marker tb-keeper' : 'tb-marker'}
                  aria-label={describe(p)}
                  title={describe(p)}
                  onClick={() => edit(p)}
                  onContextMenu={(e) => context(e, p)}
                >
                  {p.number}
                </button>
              ) : (
                <span className={id === 'gk' ? 'tb-marker tb-keeper' : 'tb-marker'} />
              )}

              <span className="tb-position">{position}</span>
            </li>
          )
        })}
      </ul>
    )}
  </div>
)

const positionGroups = {
  골키퍼: ['GK'],
  수비수: ['LB', 'LCB', 'CB', 'RCB', 'RB', 'LWB', 'RWB', 'SW'],
  미드필더: ['LM', 'LCM', 'CM', 'RCM', 'RM', 'CDM', 'CAM', 'LDM', 'RDM', 'LAM', 'RAM'],
  공격수: ['LW', 'RW', 'ST', 'CF', 'SS'],
}

// Preferred slots on the fixed 4-3-3 pitch.
const preferredSlots = {
  LCB: 'lcb',
  RCB: 'rcb',
  LWB: 'lb',
  RWB: 'rb',
  SW: 'lcb',
  LM: 'lcm',
  LCM: 'lcm',
  RCM: 'rcm',
  RM: 'rcm',
  CDM: 'cdm',
  CAM: 'cdm',
  LDM: 'lcm',
  RDM: 'rcm',
  LAM: 'lcm',
  RAM: 'rcm',
  CF: 'st',
  SS: 'st',
}

const empty = { coach: '', formation: '', players: [] }
const describe = (p) => p.position + ' · ' + p.name + ' ' + p.number + '번'

function loadBoard(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved?.players)) return { ...saved, coach: (saved.coach ?? '').trimStart() }
  } catch {
    // Editing still works when browser storage is unavailable.
  }
  return empty
}

function swapPlayers(players, out, incoming) {
  const slot = players.find((p) => p.id === out).slot
  return players.map((p) => {
    if (p.id === out) return { ...p, slot: '' }
    if (p.id === incoming) return { ...p, slot }
    return p
  })
}

function PlayerDialog({ dialog, players, close, apply }) {
  const [error, setError] = React.useState('')
  const current = dialog.player
  const starters = players.filter((p) => p.slot)
  const bench = players.filter((p) => !p.slot)
  const available = formation433.filter(
    (s) => !starters.some((p) => p.slot === s.id && p.id !== current?.id),
  )
  const [position, setPosition] = React.useState(
    current?.position ?? available[0]?.position ?? 'GK',
  )
  const swap = dialog.mode === 'swap'
  const submit = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (swap) {
      apply(swapPlayers(players, data.get('out'), data.get('in')))
      return
    }
    const name = data.get('name').trim()
    const number = Number(data.get('number'))
    if (!name) return setError('선수 이름을 입력하세요.')
    if (players.some((p) => p.id !== current?.id && p.number === number))
      return setError('이미 사용 중인 등번호입니다.')
    const slot =
      data.get('role') === 'starter'
        ? current?.slot && current.position === position
          ? current.slot
          : (available.find((s) => s.id === preferredSlots[position])?.id ??
            available.find((s) => s.position === position)?.id ??
            (current?.slot || available[0]?.id))
        : ''
    const player = { id: current?.id ?? crypto.randomUUID(), name, number, position, slot }
    apply(current ? players.map((p) => (p.id === current.id ? player : p)) : [...players, player])
  }
  return (
    <CModal
      visible
      alignment="center"
      onClose={close}
      aria-labelledby="tb-title"
      className={swap ? 'tb-dialog tb-swap' : 'tb-dialog'}
      data-coreui-theme="dark"
    >
      <CModalHeader>
        <CModalTitle id="tb-title">
          {current ? '선수 정보' : swap ? '선수 교체' : '선수 추가'}
        </CModalTitle>
      </CModalHeader>
      <form onSubmit={submit}>
        <CModalBody className="d-grid gap-3">
          {!swap && (
            <>
              <CFormSelect
                label="포지션"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
              >
                {Object.values(positionGroups)
                  .flat()
                  .map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
              </CFormSelect>
              <CFormInput
                label="선수 이름"
                name="name"
                required
                maxLength={50}
                defaultValue={current?.name}
              />
              <CFormInput
                label="등번호"
                name="number"
                type="text"
                inputMode="numeric"
                pattern="[1-9][0-9]?"
                maxLength={2}
                title="1부터 99까지의 등번호를 입력하세요."
                required
                defaultValue={current?.number}
              />
              <CFormSelect
                label="구분"
                name="role"
                defaultValue={(current ? current.slot : available.length) ? 'starter' : 'bench'}
              >
                <option value="starter" disabled={!available.length}>
                  선발
                </option>
                <option value="bench">후보</option>
              </CFormSelect>
              {error && (
                <div role="alert" className="text-warning">
                  {error}
                </div>
              )}
            </>
          )}
          {swap && (
            <>
              <CFormSelect
                required
                disabled={!starters.length}
                label="교체되는 선수 (OUT)"
                name="out"
              >
                {!starters.length && <option value="">선발 선수를 먼저 추가하세요</option>}
                {starters.map((p) => (
                  <option key={p.id} value={p.id}>
                    {describe(p)}
                  </option>
                ))}
              </CFormSelect>
              <CFormSelect required disabled={!bench.length} label="교체 투입 선수 (IN)" name="in">
                {!bench.length && <option value="">후보 선수를 먼저 추가하세요</option>}
                {bench.map((p) => (
                  <option key={p.id} value={p.id}>
                    {describe(p)}
                  </option>
                ))}
              </CFormSelect>
            </>
          )}
        </CModalBody>
        <CModalFooter>
          {!swap && (
            <CButton type="button" color="secondary" onClick={close}>
              취소
            </CButton>
          )}
          <CButton
            type="submit"
            className={swap ? 'w-100 rounded-pill' : ''}
            color="warning"
            disabled={swap && (!starters.length || !bench.length)}
          >
            {swap ? (
              <>
                선수 교체 적용 <CIcon icon={cilSwapHorizontal} className="ms-1" />
              </>
            ) : current ? (
              '수정'
            ) : (
              '추가'
            )}
          </CButton>
        </CModalFooter>
      </form>
    </CModal>
  )
}

function ConfirmDialog({ player, close, confirm }) {
  return (
    <CModal
      visible
      alignment="center"
      className="tb-dialog tb-confirm"
      data-coreui-theme="dark"
      aria-labelledby="tb-confirm-title"
      onClose={close}
    >
      <CModalHeader>
        <CModalTitle id="tb-confirm-title">
          <CIcon
            icon={player ? cilTrash : cilReload}
            className={player ? 'text-danger me-2' : 'text-warning me-2'}
          />
          {player ? '선수 삭제' : '초기화'}
        </CModalTitle>
      </CModalHeader>
      <CModalBody>
        {player ? '이 선수를 명단에서 삭제할까요?' : '현재 팀의 전술을 초기화할까요?'}
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" variant="outline" onClick={close}>
          취소
        </CButton>
        <CButton color={player ? 'danger' : 'warning'} onClick={confirm}>
          {player ? '삭제' : '초기화'}
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

function Editor({ teams, team, setTeam, storageKey, children }) {
  const [board, setBoard] = React.useState(() => loadBoard(storageKey))
  const [past, setPast] = React.useState([])
  const [dialog, setDialog] = React.useState(null)
  const { players, coach, formation } = board
  const roster = [...players.filter((p) => p.slot), ...players.filter((p) => !p.slot)]
  const fieldId = React.useId()
  const composing = React.useRef(false)
  const lastCoach = React.useRef(coach)
  const [saveFailed, setSaveFailed] = React.useState(false)
  function persist(next) {
    lastCoach.current = next.coach
    setBoard(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }
  function change(next, previous = board) {
    setPast((history) => [...history.slice(-99), previous])
    persist(next)
  }
  function updateCoach(input) {
    const value = input.trimStart()
    // Record completed syllables, not intermediate Korean IME keystrokes.
    const previous = lastCoach.current
    if (previous === value) return
    const next = { ...board, coach: value }
    if (value.startsWith(previous)) {
      let prefix = previous
      const steps = Array.from(value.slice(previous.length), (letter) => {
        const snapshot = { ...board, coach: prefix }
        prefix += letter
        return snapshot
      })
      setPast((history) => [...history, ...steps].slice(-100))
      persist(next)
    } else change(next, { ...board, coach: previous })
  }
  function undo() {
    persist(past.at(-1))
    setPast(past.slice(0, -1))
  }
  function apply(next) {
    change({ ...board, players: next })
    setDialog(null)
  }
  const edit = (player) => setDialog({ mode: 'edit', player })
  const context = (event, p) => {
    event.preventDefault()
    setDialog({ mode: 'delete', player: p })
  }
  return (
    <div className="tb-layout">
      <div className="tb-match">{children}</div>
      <div className="tb-main">
        <Pitch formation={formation} players={players} edit={edit} context={context} />
      </div>
      <div className="tb-panel">
        <CCard className="tb-settings">
          <CCardBody
            className="tb-scroll"
            role="region"
            aria-label="전술 설정 및 선수 명단"
            tabIndex={0}
          >
            <div className="tb-actions">
              <h2 className="h5 fw-bold me-auto mb-0">전술 설정</h2>
              <span title="되돌리기">
                <CButton aria-label="되돌리기" disabled={!past.length} onClick={undo}>
                  <CIcon icon={cilActionUndo} /> 되돌리기
                </CButton>
              </span>
              <CButton
                title="초기화"
                aria-label="초기화"
                onClick={() => setDialog({ mode: 'reset' })}
              >
                <CIcon icon={cilReload} /> 초기화
              </CButton>
            </div>
            {saveFailed && (
              <p role="alert" className="text-danger-emphasis">
                자동 저장에 실패했습니다. 브라우저 저장 공간을 확인하세요.
              </p>
            )}
            <div className="tb-fields">
              <label htmlFor={fieldId + '-tb-team'}>팀 이름</label>
              <CFormSelect
                id={fieldId + '-tb-team'}
                value={team}
                disabled={!teams.length}
                onChange={(e) => setTeam(e.target.value)}
              >
                {teams.length ? (
                  teams.map((name) => <option key={name}>{name}</option>)
                ) : (
                  <option value="">경기 정보 없음</option>
                )}
              </CFormSelect>
              <label htmlFor={fieldId + '-tb-coach'}>감독</label>
              <CFormInput
                id={fieldId + '-tb-coach'}
                autoComplete="off"
                placeholder="감독 이름"
                value={coach}
                onCompositionStart={() => {
                  composing.current = true
                }}
                onCompositionEnd={(event) => {
                  composing.current = false
                  updateCoach(event.currentTarget.value)
                }}
                onChange={(event) => {
                  if (composing.current) setBoard({ ...board, coach: event.target.value.trimStart() })
                  else updateCoach(event.target.value)
                }}
              />
              <label htmlFor={fieldId + '-tb-formation'}>포메이션</label>
              <CFormSelect
                id={fieldId + '-tb-formation'}
                options={[
                  { label: '포메이션 선택', value: '' },
                  '4-3-3',
                  '4-2-3-1',
                  '4-4-2',
                  '3-5-2',
                ]}
                value={formation}
                onChange={(e) => change({ ...board, formation: e.target.value })}
              />
            </div>
            {formation && formation !== '4-3-3' && (
              <small>전술판 배치는 4-3-3으로 고정됩니다.</small>
            )}
            <div className="d-flex align-items-center justify-content-between mt-4 mb-3 pt-3 border-top flex-wrap gap-2">
              <h2 className="h5 fw-bold m-0">선수 명단</h2>
              <CButton size="sm" className="tb-add" onClick={() => setDialog({ mode: 'add' })}>
                + 선수 추가
              </CButton>
            </div>
            <CTable align="middle" aria-label="선수 명단">
              <thead>
                <tr>
                  <th>포지션</th>
                  <th>선수 이름</th>
                  <th>구분</th>
                </tr>
              </thead>
              <tbody>
                {roster.map((p) => (
                  <tr key={p.id} onClick={() => edit(p)} onContextMenu={(e) => context(e, p)}>
                    <td>{p.position}</td>
                    <td>
                      <button type="button" className="tb-name">
                        <span className="tb-name-text">{p.name}</span>
                        <span className="tb-number" aria-label={p.number + '번'}>
                          {p.number}
                        </span>
                      </button>
                    </td>
                    <td>{p.slot ? '선발' : '후보'}</td>
                  </tr>
                ))}
              </tbody>
            </CTable>
            {!players.length && <p className="tb-empty">등록된 선수가 없습니다.</p>}
            <CButton
              className="w-100"
              color="light"
              variant="outline"
              onClick={() => setDialog({ mode: 'swap' })}
            >
              <CIcon icon={cilSwapHorizontal} className="me-2" />
              선수 교체
            </CButton>
          </CCardBody>
        </CCard>
      </div>
      {dialog?.mode === 'reset' || dialog?.mode === 'delete' ? (
        <ConfirmDialog
          player={dialog.player}

          close={() => setDialog(null)}
          confirm={() => {
            if (dialog.mode === 'delete') apply(players.filter((p) => p.id !== dialog.player.id))
            else {
              change(empty)
              setDialog(null)
            }
          }}
        />
      ) : (
        dialog && (
          <PlayerDialog
            dialog={dialog}
            players={players}
            close={() => setDialog(null)}
            apply={apply}
          />
        )
      )}
    </div>
  )
}

const TacticBoard = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const match = state?.match ?? state ?? {}
  const teams = [match.homeTeam, match.awayTeam].filter(Boolean)
  const title =
    match.title?.trim() ||
    match.matchTitle?.trim() ||
    match.matchName?.trim() ||
    (teams.length === 2 ? teams.join(' vs ') : '경기 정보 입력')
  const date = match.date ?? match.matchDate

  const matchKey = match.id ?? match.matchId ?? [teams, date]
  const tabsKey = 'tacticnote:tabs:v1:' + JSON.stringify(matchKey)
  return <MatchBoard key={tabsKey} {...{ teams, title, date, matchKey, tabsKey, navigate }} />
}

function boardKey(matchKey, team, id) {
  return 'tacticnote:board:v1:' + JSON.stringify(id === 1 ? [matchKey, team] : [matchKey, team, id])
}

function MatchBoard({ teams, title, date, matchKey, tabsKey, navigate }) {
  const [tabs, setTabs] = React.useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(tabsKey))
      if (Array.isArray(saved) && saved.length) {
        // Keep the original storage keys when upgrading the old list of team names.
        if (saved.every((team) => typeof team === 'string'))
          return saved.map((team, i) => ({ team, id: i + 1 }))
        if (saved.every((tab) => tab?.id && typeof tab.team === 'string')) return saved
      }
    } catch {
      // The original single-board data is still read using its existing key.
    }
    return [{ team: teams[0] ?? '', id: 1 }]
  })
  const [index, setIndex] = React.useState(0)
  const [tabsError, setTabsError] = React.useState(false)
  const [deleting, setDeleting] = React.useState(null)
  const team = teams.includes(tabs[index].team) ? tabs[index].team : (teams[0] ?? '')
  const storageKey = boardKey(matchKey, team, tabs[index].id)

  function updateTabs(next) {
    try {
      localStorage.setItem(tabsKey, JSON.stringify(next))
      setTabs(next)
      setTabsError(false)
      return true
    } catch {
      setTabsError(true)
      return false
    }
  }
  function addTactic() {
    if (updateTabs([...tabs, { team, id: crypto.randomUUID() }])) setIndex(tabs.length)
  }
  function selectTeam(value) {
    updateTabs(tabs.map((tab, i) => (i === index ? { ...tab, team: value } : tab)))
  }
  function deleteTactic() {
    if (deleting === null || deleting === 0) return
    const removed = tabs[deleting]
    const remaining = tabs.filter((_, i) => i !== deleting)
    setDeleting(null)
    if (!updateTabs(remaining)) return
    setIndex(deleting < index ? index - 1 : Math.min(index, remaining.length - 1))
    try {
      for (const name of new Set([...teams, removed.team, ''])) {
        localStorage.removeItem(boardKey(matchKey, name, removed.id))
      }
    } catch {
      setTabsError(true)
    }
  }
  return (
    <section className="tb-page" data-coreui-theme="dark" aria-label="축구 전술판">
      <header className="tb-header d-flex flex-wrap justify-content-between align-items-center gap-2">
        <CButton
          color="link"
          className="tb-back"
          aria-label="뒤로가기"
          onClick={() =>
            window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true })
          }
        >
          <svg width="36" height="28" viewBox="0 0 36 28" aria-hidden="true">
            <path d="M33 14H4M13 5L4 14L13 23" fill="none" stroke="currentColor" strokeWidth="3" />
          </svg>
        </CButton>
      </header>
      <Editor
        key={storageKey}
        storageKey={storageKey}
        teams={teams}
        team={team}
        setTeam={selectTeam}
      >
        {title && <h1 className="h3 fw-bold mb-2">{title}</h1>}
        {date && <time dateTime={date}>{String(date).replaceAll('-', '.')}</time>}
        <div
          className={`d-flex flex-wrap gap-2 mb-3${title || date ? ' mt-3' : ''}`}
          role="group"
          aria-label="전술 선택"
        >
          {tabs.map((tab, i) => (
            <CButton
              key={tab.id}
              size="sm"
              color="light"
              variant="outline"
              className={i === index ? 'tb-accent' : ''}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              onContextMenu={(event) => {
                event.preventDefault()
                if (i > 0) setDeleting(i)
              }}
            >
              {i + 1}번 전술
            </CButton>
          ))}
          <CButton size="sm" color="light" variant="outline" onClick={addTactic}>
            + 전술 추가
          </CButton>
        </div>
        {tabsError && (
          <p role="alert">전술 탭을 저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.</p>
        )}
      </Editor>
      {deleting !== null && (
        <CModal
          visible
          alignment="center"
          className="tb-dialog tb-confirm"
          data-coreui-theme="dark"
          aria-labelledby="tb-delete-title"
          onClose={() => setDeleting(null)}
        >
          <CModalHeader>
            <CModalTitle id="tb-delete-title">
              <CIcon icon={cilTrash} className="text-danger me-2" />
              전술 삭제
            </CModalTitle>
          </CModalHeader>
          <CModalBody>{deleting + 1}번 전술을 삭제할까요?</CModalBody>
          <CModalFooter>
            <CButton color="secondary" variant="outline" onClick={() => setDeleting(null)}>
              취소
            </CButton>
            <CButton color="danger" onClick={deleteTactic}>
              삭제
            </CButton>
          </CModalFooter>
        </CModal>
      )}
    </section>
  )
}
export default TacticBoard
