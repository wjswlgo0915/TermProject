import TacticBackButton from '../../components/TacticBackButton'
import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilActionUndo, cilReload, cilSwapHorizontal, cilTrash } from '@coreui/icons'
import { useLocation, useNavigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../firebase'
import { loadTacticBoard, saveTacticBoard } from '../../patterns/tacticBoardRepository'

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
import { parseFormation, buildFormation, placeStarters } from './formation433'
import './tactic-board.css'

// HTTPS가 아닌 JCloud HTTP 환경에서도 선수/전술 ID를 생성할 수 있도록 처리
function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

function SubstitutionMarker({ slot, edit, context }) {
  // Viewing the previous player never changes the active lineup.
  const { chain } = slot
  const [active, setActive] = React.useState(chain.length - 1)
  const selected = chain[active]
  return (
    <div className="tb-spot tb-substitution">
      {chain.map((person, index) => (
        <button
          key={index + '-' + person.id}
          type="button"
          className="tb-marker"
          style={{ '--step': index, zIndex: chain.length - Math.abs(index - active) }}
          aria-pressed={active === index}
          aria-label={(index === chain.length - 1 ? '현재 출전 ' : '교체 전 ') + describe(person)}
          draggable={false}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            setActive(index)
          }}
          onContextMenu={(event) => context(event, person)}
        >
          {active === index && person.number}
        </button>
      ))}
      <button
        type="button"
        className="tb-spot tb-substitution-label"
        style={{ '--step': active, '--last-step': chain.length - 1 }}
        title={describe(selected)}
        aria-label={slot.position + ' 위치 설정'}
        onClick={() => edit(slot)}
        onContextMenu={(event) => context(event, selected)}
      >
        <span className="tb-position">{slot.position}</span>
        <span className="tb-pitch-name">{selected.name}</span>
      </button>
    </div>
  )
}

const Pitch = ({ formation, slots, edit, context }) => (
  <div className="tactic-board-pitch">
    <div className="tactic-board-markings" aria-hidden="true">
      <span className="tactic-board-halfway" />
      <span className="tactic-board-circle" />
      <span className="tactic-board-area tactic-board-area-top" />
      <span className="tactic-board-area tactic-board-area-bottom" />
    </div>
    {slots.length > 0 && (
      <ul className="tactic-board-players" aria-label={formation + ' 선수 배치'}>
        {slots.map((slot) => {
          const { id, position, x, y, player } = slot
          const count = slots.filter((item) => item.y === y).length
          const label = player
            ? position + ' · ' + player.name + ' ' + player.number + '번'
            : position
          return (
            <li
              key={id}
              className="tactic-board-player"
              style={{ left: x + '%', top: y + '%', width: Math.min(88 / count, 36) + '%' }}
            >
              {slot.chain ? (
                <SubstitutionMarker
                  key={JSON.stringify(slot.chain.map((person) => person.id))}
                  slot={slot}
                  edit={edit}
                  context={context}
                />
              ) : (
                <button
                  type="button"
                  className="tb-spot"
                  title={label}
                  aria-label={label + ' 위치 설정'}
                  onClick={() => edit(slot)}
                  onContextMenu={player ? (e) => context(e, player) : undefined}
                >
                  <span className={id === 'gk' ? 'tb-marker tb-keeper' : 'tb-marker'}>
                    {player?.number}
                  </span>
                  <span className="tb-position">{position}</span>
                  <span className="tb-pitch-name">{player?.name}</span>
                </button>
              )}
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

function PositionDialog({ slot, close, apply }) {
  const keeper = slot.id === 'gk'
  const [position, setPosition] = React.useState(slot.position)
  return (
    <CModal
      visible
      alignment="center"
      className="tb-dialog"
      data-coreui-theme="dark"
      aria-labelledby="tb-position-title"
      onClose={close}
    >
      <CModalHeader>
        <CModalTitle id="tb-position-title">{keeper ? '골키퍼' : '포지션 변경'}</CModalTitle>
      </CModalHeader>
      <CModalBody className="d-grid gap-3">
        {keeper ? (
          <span>골키퍼는 하단 중앙에 고정됩니다.</span>
        ) : (
          <CFormSelect
            label="포지션"
            value={position}
            options={Object.values(positionGroups)
              .flat()
              .filter((code) => code !== 'GK')}
            onChange={(event) => setPosition(event.target.value)}
          />
        )}
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={close}>
          {keeper ? '닫기' : '취소'}
        </CButton>
        {!keeper && (
          <CButton
            color="warning"
            disabled={position === slot.position}
            onClick={() => apply(position)}
          >
            적용
          </CButton>
        )}
      </CModalFooter>
    </CModal>
  )
}

function PlayerDialog({ dialog, players, slots, close, apply, substitute }) {
  const [error, setError] = React.useState('')
  const current = dialog.player
  const starters = players.filter((p) => p.slot)
  const onPitch = players
    .map((person) => slots.find((slot) => slot.player?.id === person.id))
    .filter(Boolean)
  const bench = players.filter((p) => !p.slot && !onPitch.some((s) => s.player.id === p.id))
  const canStart = starters.length < (slots.length || 11) || Boolean(current?.slot)
  const [position, setPosition] = React.useState(
    current?.position ?? slots.find((slot) => !slot.player)?.position ?? 'GK',
  )
  const swap = dialog.mode === 'swap'
  const submit = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (swap) {
      const outgoing = onPitch.find((s) => s.id === data.get('out'))
      const incoming = bench.find((p) => p.id === data.get('in'))
      if (outgoing && incoming) substitute(outgoing.starter.id, incoming.id)
      return
    }
    const name = data.get('name').trim()
    const number = Number(data.get('number'))
    if (!name) return setError('선수 이름을 입력하세요.')
    if (players.some((p) => p.id !== current?.id && p.number === number))
      return setError('이미 사용 중인 등번호입니다.')
    const starter = data.get('role') === 'starter'
    if (
      starter &&
      position === 'GK' &&
      starters.some((p) => p.position === 'GK' && p.id !== current?.id)
    )
      return setError('선발 골키퍼는 1명만 등록할 수 있습니다.')
    const slot = starter ? current?.slot || 'starter' : ''
    const player = { id: current?.id ?? generateId(), name, number, position, slot }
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
                autoComplete="off"
                type="text"
                inputMode="numeric"
                pattern="[1-9][0-9]?"
                maxLength={2}
                title="1부터 99까지의 등번호를 입력하세요."
                required
                defaultValue={current?.number}
                onKeyDown={(event) => {
                  // 숫자가 아닌 문자 입력을 키보드 단계에서 차단한다.
                  if (event.key.length === 1 && !/^[0-9]$/.test(event.key)) {
                    event.preventDefault()
                    setError('1부터 99까지의 등번호를 입력하세요.')
                  }
                }}
                onChange={(event) => {
                  // 붙여넣기 및 한글 입력도 숫자만 남기도록 처리한다.
                  const typed = event.target.value
                  const cleaned = typed.replace(/[^0-9]/g, '').slice(0, 2)
                  if (typed !== cleaned || (cleaned.startsWith('0'))) {
                    event.target.value = cleaned.startsWith('0') ? cleaned.replace(/^0+/, '') : cleaned
                    setError('1부터 99까지의 등번호를 입력하세요.')
                  } else if (error === '1부터 99까지의 등번호를 입력하세요.') {
                    setError('')
                  }
                }}
                onPaste={(event) => {
                  const pasted = event.clipboardData.getData('text')
                  if (/[^0-9]/.test(pasted)) {
                    event.preventDefault()
                    setError('1부터 99까지의 등번호를 입력하세요.')
                  }
                }}
              />
              {error && (
                <div role="alert" className="text-warning" style={{ marginTop: '-0.5rem' }}>
                  {error}
                </div>
              )}
              <CFormSelect
                label="구분"
                name="role"
                defaultValue={(current ? current.slot : canStart) ? 'starter' : 'bench'}
              >
                <option value="starter" disabled={!canStart}>
                  선발
                </option>
                <option value="bench">후보</option>
              </CFormSelect>
            </>
          )}
          {swap && (
            <>
              <CFormSelect
                required
                disabled={!onPitch.length}
                label="교체되는 선수 (OUT)"
                name="out"
              >
                {!onPitch.length && <option value="">전술판에 배치된 선수가 없습니다</option>}
                {onPitch.map((slot) => (
                  <option key={slot.id} value={slot.id}>
                    {describe({ ...slot.player, position: slot.position })}
                  </option>
                ))}
              </CFormSelect>
              <CFormSelect required disabled={!bench.length} label="교체 투입 선수 (IN)" name="in">
                {!bench.length && <option value="">투입 가능한 후보가 없습니다</option>}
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
            disabled={swap && (!onPitch.length || !bench.length)}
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


function Editor({
  teams,
  team,
  setTeam,
  storageKey,
  matchId,
  userId,
  children,
}) {

  const [board, setBoard] = React.useState(() => loadBoard(storageKey))
  const [past, setPast] = React.useState([])
  const [dialog, setDialog] = React.useState(null)
  const { players, coach, formation } = board
  const [draft, setDraft] = React.useState(null)
  const input = draft ?? formation
  const { rows, error: formationError } = parseFormation(input)
  const overrides = board.positions?.[input] ?? {}
  const substitutions = board.substitutions ?? {}
  const slots = placeStarters(buildFormation(rows), players, overrides, substitutions).map(
    (slot) => {
      if (slot.player === slot.starter) return slot
      const previous = board.previousPlayers?.[slot.starter.id]
      // Older boards stored just the most recent outgoing player.
      const ids = Array.isArray(previous) ? previous : [previous]
      const past = ids.map((id) => players.find((p) => p.id === id && !p.slot)).filter(Boolean)
      return { ...slot, chain: [slot.starter, ...past, slot.player] }
    },
  )
  const roster = [...players.filter((p) => p.slot), ...players.filter((p) => !p.slot)]
  const fieldId = React.useId()
  const composing = React.useRef(false)
  const lastCoach = React.useRef(coach)
  const [saveFailed, setSaveFailed] = React.useState(false)

  const editedRef = React.useRef(false)

  React.useEffect(() => {
    if (!matchId || !userId) return

    let cancelled = false

    const fetchBoard = async () => {
      try {
        const savedData = await loadTacticBoard(matchId, userId)
        const savedBoard = savedData.boards?.[storageKey]

        if (
          !cancelled &&
          !editedRef.current &&
          Array.isArray(savedBoard?.players)
        ) {
          setBoard(savedBoard)
          lastCoach.current = savedBoard.coach ?? ''

          localStorage.setItem(
            storageKey,
            JSON.stringify(savedBoard),
          )
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Firebase 전술판 불러오기 실패:', error)
        }
      }
    }

    fetchBoard()

    return () => {
      cancelled = true
    }
  }, [matchId, userId, storageKey])

  
  
  function persist(next) {
    editedRef.current = true
    lastCoach.current = next.coach
    setBoard(next)

    // 기존 브라우저 저장 기능 유지
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setSaveFailed(false)
    } catch (error) {
      console.error('브라우저 저장 실패:', error)
      setSaveFailed(true)
    }

    // Firebase에 현재 전술판 저장
    if (matchId && userId) {
      saveTacticBoard(matchId, userId, {
        boards: {
          [storageKey]: next,
        },
      }).catch((error) => {
        console.error('Firebase 전술판 저장 실패:', error)
        setSaveFailed(true)
      })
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
  function updateFormation(raw) {
    const value = raw.replace(/[^0-9-]/g, '')
    if (value && !parseFormation(value).rows.length) {
      setDraft(value)
      return
    }
    setDraft(null)
    if (value !== formation) change({ ...board, formation: value })
  }
  function undo() {
    if (draft !== null) {
      setDraft(null)
      return
    }
    persist(past.at(-1))
    setPast(past.slice(0, -1))
  }
  function apply(next) {
    const valid = Object.entries(substitutions).filter(
      ([out, incoming]) =>
        next.some((p) => p.id === out && p.slot) && next.some((p) => p.id === incoming && !p.slot),
    )
    change({ ...board, players: next, substitutions: Object.fromEntries(valid) })
    setDialog(null)
  }
  function substitute(out, incoming) {
    const next = Object.fromEntries(
      Object.entries(substitutions).filter(([, id]) => id !== incoming),
    )
    const current = slots.find((slot) => slot.starter?.id === out)
    const previousPlayers = {
      ...board.previousPlayers,
      [out]: current.chain?.slice(1).map((person) => person.id) ?? [],
    }
    change({ ...board, previousPlayers, substitutions: { ...next, [out]: incoming } })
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
        <Pitch
          formation={input}
          slots={slots}
          edit={(slot) => setDialog({ mode: 'position', slot })}
          context={context}
        />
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
                <CButton
                  aria-label="되돌리기"
                  disabled={!past.length && draft === null}
                  onClick={undo}
                >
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
                전술판 저장에 실패했습니다. 인터넷 연결과 저장 상태를 확인하세요.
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
                  if (composing.current)
                    setBoard({ ...board, coach: event.target.value.trimStart() })
                  else updateCoach(event.target.value)
                }}
              />
              <label htmlFor={fieldId + '-tb-formation'}>포메이션</label>
              <CFormInput
                id={fieldId + '-tb-formation'}
                type="text"
                placeholder="4-3-2-1"
                autoComplete="off"
                value={input}
                invalid={Boolean(formationError)}
                aria-invalid={Boolean(formationError)}
                aria-describedby={formationError ? fieldId + '-formation-error' : undefined}
                onChange={(e) => updateFormation(e.target.value)}
              />
            </div>
            {formationError && (
              <div className="tb-formation-error" id={fieldId + '-formation-error'} role="alert">
                {formationError}
              </div>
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
      {dialog?.mode === 'position' ? (
        <PositionDialog
          slot={dialog.slot}
          close={() => setDialog(null)}
          apply={(position) => {
            change({
              ...board,
              positions: {
                ...board.positions,
                [input]: { ...overrides, [dialog.slot.id]: position },
              },
            })
            setDialog(null)
          }}
        />
      ) : dialog?.mode === 'reset' || dialog?.mode === 'delete' ? (
        <ConfirmDialog
          player={dialog.player}

          close={() => setDialog(null)}
          confirm={() => {
            if (dialog.mode === 'delete') apply(players.filter((p) => p.id !== dialog.player.id))
            else {
              setDraft(null)
              change(empty)
              setDialog(null)
            }
          }}
        />
      ) : (
        dialog && (
          <PlayerDialog
            slots={slots}
            dialog={dialog}
            players={dialog.mode === 'swap' ? roster : players}
            close={() => setDialog(null)}
            apply={apply}
            substitute={substitute}
          />
        )
      )}
    </div>
  )
}

const TacticBoard = () => {
  const navigate = useNavigate()

  const [userId, setUserId] = React.useState(null)

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserId(user?.uid ?? null)
    })

    return () => unsubscribe()
  }, [])

  const { state } = useLocation()
  const match = state?.match ?? state ?? {}
  const teams = [match.homeTeam, match.awayTeam].filter(Boolean)
  const title =
    match.title?.trim() ||
    match.matchTitle?.trim() ||
    match.matchName?.trim() ||
    (teams.length === 2 ? teams.join(' vs ') : '경기 정보 입력')
  const date = match.date ?? match.matchDate
  const matchId = match.id ?? match.matchId ?? null
  const matchKey = match.id ?? match.matchId ?? [teams, date]
  const tabsKey = 'tacticnote:tabs:v1:' + JSON.stringify(matchKey)
  
return (
  <MatchBoard
    key={tabsKey}
    teams={teams}
    title={title}
    matchKey={matchKey}
    matchId={matchId}
    userId={userId}
    tabsKey={tabsKey}
    navigate={navigate}
  />
)

}

function boardKey(matchKey, team, id) {
  return 'tacticnote:board:v1:' + JSON.stringify(id === 1 ? [matchKey, team] : [matchKey, team, id])
}


function MatchBoard({ teams, title, matchKey, matchId, userId, tabsKey, navigate }) {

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
    if (updateTabs([...tabs, { team, id: generateId() }])) setIndex(tabs.length)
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
        <TacticBackButton
          onClick={() =>
            window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true })
          }
        />
      </header>
      
<Editor
  key={storageKey}
  storageKey={storageKey}
  teams={teams}
  team={team}
  setTeam={selectTeam}
  matchId={matchId}
  userId={userId}
>

        {title && <h1 className="h2 fw-bold mb-2">{title}</h1>}
        <div
          className={`d-flex flex-wrap gap-2 mb-3${title ? ' mt-3' : ''}`}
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
          <CButton
            size="sm"
            color="light"
            variant="outline"
            className="position-relative"
            onClick={addTactic}
          >
            <span className="invisible" aria-hidden="true">
              1번 전술
            </span>
            <span className="position-absolute top-50 start-50 translate-middle text-nowrap">
              + 전술 추가
            </span>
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
