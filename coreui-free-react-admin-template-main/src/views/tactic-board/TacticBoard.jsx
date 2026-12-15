import React from 'react'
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

const Pitch = ({ players, edit, context }) => (
  <div className="tactic-board-pitch">
    <div className="tactic-board-markings" aria-hidden="true">
      <span className="tactic-board-halfway" />
      <span className="tactic-board-circle" />
      <span className="tactic-board-area tactic-board-area-top" />
      <span className="tactic-board-area tactic-board-area-bottom" />
    </div>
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
  </div>
)

const positions = [
  'GK',
  'LB',
  'CB',
  'RB',
  'LWB',
  'RWB',
  'CDM',
  'CM',
  'CAM',
  'LM',
  'RM',
  'LW',
  'ST',
  'RW',
  'CF',
]

const empty = { coach: '', formation: '4-3-3', players: [] }
const describe = (p) => p.number + '번 ' + p.name + ' · ' + p.position

function loadBoard(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved?.players)) return saved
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

function PlayerDialog({ dialog, players, close, apply, remove }) {
  const [mode, setMode] = React.useState(dialog.mode)
  const [error, setError] = React.useState('')
  const current = dialog.player
  const starters = players.filter((p) => p.slot)
  const bench = players.filter((p) => !p.slot)
  const available = formation433.filter(
    (s) => !starters.some((p) => p.slot === s.id && p.id !== current?.id),
  )
  const [slot, setSlot] = React.useState(current?.slot ?? available[0]?.id ?? '')
  const [position, setPosition] = React.useState(
    current?.position ?? available[0]?.position ?? 'GK',
  )
  const swap = mode === 'swap'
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
    const player = { id: current?.id ?? crypto.randomUUID(), name, number, position, slot }
    apply(current ? players.map((p) => (p.id === current.id ? player : p)) : [...players, player])
  }
  return (
    <CModal
      visible
      alignment="center"
      onClose={close}
      aria-labelledby="tb-title"
      className="tb-dialog"
      data-coreui-theme="dark"
    >
      <CModalHeader>
        <CModalTitle id="tb-title">
          {current ? '선수 정보' : swap ? '선수 교체' : '선수 추가'}
        </CModalTitle>
      </CModalHeader>
      <form onSubmit={submit}>
        <CModalBody className="d-grid gap-3">
          {!current && (
            <div className="d-flex gap-2">
              {['add', 'swap'].map((value) => (
                <CButton
                  type="button"
                  key={value}
                  className="flex-fill"
                  color={mode === value ? 'warning' : 'secondary'}
                  variant={mode === value ? undefined : 'outline'}
                  onClick={() => setMode(value)}
                >
                  {value === 'add' ? '선수 추가' : '선수 교체'}
                </CButton>
              ))}
            </div>
          )}
          <div hidden={swap}>
            <fieldset disabled={swap} className="d-grid gap-3">
              <CFormSelect
                label="선발 / 후보"
                value={slot}
                onChange={(e) => {
                  setSlot(e.target.value)
                  const spot = available.find((s) => s.id === e.target.value)
                  if (spot) setPosition(spot.position)
                }}
              >
                {available.map((s) => (
                  <option key={s.id} value={s.id}>
                    선발 · {s.id.toUpperCase()}
                  </option>
                ))}
                <option value="">후보 선수</option>
              </CFormSelect>
              <CFormSelect
                label="포지션"
                options={positions}
                value={position}
                onChange={(e) => {
                  const value = e.target.value
                  setPosition(value)
                  if (slot && !available.some((s) => s.id === slot && s.position === value))
                    setSlot(available.find((s) => s.position === value)?.id ?? slot)
                }}
              />
              <CFormInput
                label="선수 이름"
                name="name"
                required
                maxLength={40}
                defaultValue={current?.name}
              />
              <CFormInput
                label="등번호"
                name="number"
                type="number"
                min={1}
                max={99}
                required
                defaultValue={current?.number}
              />
              {error && (
                <div role="alert" className="text-warning">
                  {error}
                </div>
              )}
            </fieldset>
          </div>
          {swap && (
            <>
              <CFormSelect required label="교체되는 선수 (OUT)" name="out">
                {!starters.length && <option value="">선발 선수를 먼저 추가하세요</option>}
                {starters.map((p) => (
                  <option key={p.id} value={p.id}>
                    {describe(p)}
                  </option>
                ))}
              </CFormSelect>
              <CFormSelect required label="교체 투입 선수 (IN)" name="in">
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
          {current && (
            <CButton
              type="button"
              color="danger"
              variant="outline"
              className="me-auto"
              onClick={() => remove(current)}
            >
              삭제
            </CButton>
          )}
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
            {swap ? '선수 교체 적용 ⇄' : current ? '수정 완료' : '추가'}
          </CButton>
        </CModalFooter>
      </form>
    </CModal>
  )
}

function Editor({ teams, team, setTeam, storageKey, children }) {
  const [board, setBoard] = React.useState(() => loadBoard(storageKey))
  const [past, setPast] = React.useState([])
  const [dialog, setDialog] = React.useState(null)
  const [notice, setNotice] = React.useState('')
  const { players, coach, formation } = board
  const fieldId = React.useId()
  const coachStart = React.useRef(null)
  function change(next, previous = board) {
    setPast((history) => [...history.slice(-99), previous])
    setBoard(next)
    setNotice('저장 전 변경 사항이 있습니다.')
  }
  function undo() {
    setBoard(past.at(-1))
    setPast(past.slice(0, -1))
    setNotice('이전 상태로 되돌렸습니다.')
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(board))
      setNotice('이 브라우저에 전술을 저장했습니다.')
    } catch {
      setNotice('저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.')
    }
  }
  function apply(next) {
    change({ ...board, players: next })
    setDialog(null)
  }
  function remove(p) {
    if (window.confirm(describe(p) + ' 선수를 삭제할까요?'))
      apply(players.filter((item) => item.id !== p.id))
  }
  const edit = (player) => setDialog({ mode: 'edit', player })
  const context = (event, p) => {
    event.preventDefault()
    remove(p)
  }
  return (
    <div className="tb-layout">
      <div className="tb-main">
        {children}
        <Pitch players={players} edit={edit} context={context} />
      </div>
      <div>
        <CCard className="tb-settings">
          <CCardBody>
            <div className="tb-actions">
              <CButton
                size="sm"
                color="light"
                variant="outline"
                disabled={!past.length}
                onClick={undo}
              >
                ↶ 되돌리기
              </CButton>
              <CButton
                size="sm"
                color="light"
                variant="outline"
                onClick={() => {
                  if (
                    window.confirm(
                      '현재 팀의 감독, 포메이션, 선수 명단을 모두 초기화할까요? 저장한 전술은 다시 저장할 때까지 유지됩니다.',
                    )
                  )
                    change(empty)
                }}
              >
                ↻ 초기화
              </CButton>
              <CButton size="sm" className="tb-add" onClick={save}>
                전술 저장
              </CButton>
            </div>
            <div role="status" className="tb-notice">
              {notice}
            </div>
            <h2 className="h5 fw-bold mb-3">전술 설정</h2>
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
                placeholder="감독 이름"
                value={coach}
                onFocus={() => {
                  coachStart.current = board
                }}
                onChange={(e) => {
                  const next = { ...board, coach: e.target.value }
                  if (coachStart.current) {
                    change(next, coachStart.current)
                    coachStart.current = null
                  } else setBoard(next)
                }}
              />
              <label htmlFor={fieldId + '-tb-formation'}>포메이션</label>
              <CFormSelect
                id={fieldId + '-tb-formation'}
                options={['4-3-3', '4-2-3-1', '4-4-2', '3-5-2']}
                value={formation}
                onChange={(e) => change({ ...board, formation: e.target.value })}
              />
            </div>
            {formation !== '4-3-3' && <small>전술판 배치는 4-3-3으로 고정됩니다.</small>}
            <div className="d-flex align-items-center justify-content-between mt-4 mb-3 pt-3 border-top flex-wrap gap-2">
              <h2 className="h5 fw-bold m-0">선수 명단</h2>
              <CButton size="sm" className="tb-add" onClick={() => setDialog({ mode: 'add' })}>
                + 선수 추가
              </CButton>
            </div>
            {[true, false].map((starting) => {
              const group = players.filter((p) => Boolean(p.slot) === starting)
              return (
                <section key={String(starting)}>
                  <h3 className="fs-6">
                    {starting ? '선발' : '후보'} <small>{group.length}명</small>
                  </h3>
                  {group.length ? (
                    <CTable align="middle">
                      <thead>
                        <tr>
                          <th>포지션</th>
                          <th>선수 이름</th>
                          <th>등번호</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.map((p) => (
                          <tr
                            key={p.id}
                            onClick={() => edit(p)}
                            onContextMenu={(e) => context(e, p)}
                          >
                            <td>{p.position}</td>
                            <td>
                              <button type="button" className="tb-name">
                                {p.name}
                              </button>
                            </td>
                            <td>
                              <span>{p.number}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </CTable>
                  ) : (
                    <p className="tb-empty">등록된 {starting ? '선발' : '후보'} 선수가 없습니다.</p>
                  )}
                </section>
              )
            })}
            <CButton
              className="w-100"
              color="light"
              variant="outline"
              onClick={() => setDialog({ mode: 'swap' })}
            >
              ⇄ 선수 교체
            </CButton>
            <small className="d-block mt-2">선수 클릭으로 수정 · 우클릭으로 삭제</small>
          </CCardBody>
        </CCard>
      </div>
      {dialog && (
        <PlayerDialog
          dialog={dialog}
          players={players}
          close={() => setDialog(null)}
          apply={apply}
          remove={remove}
        />
      )}
    </div>
  )
}
const TacticBoard = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const match = state?.match ?? state ?? {}
  const teams = [match.homeTeam, match.awayTeam].filter(Boolean)
  const date = match.date ?? match.matchDate

  const [selected, setSelected] = React.useState(null)
  const active = teams.includes(selected) ? selected : (teams[0] ?? '')
  const matchKey = match.id ?? match.matchId ?? [teams, date]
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
          ←
        </CButton>
      </header>
      {(teams.length ? teams : ['']).map((team) => {
        const storageKey = 'tacticnote:board:v1:' + JSON.stringify([matchKey, team])
        return (
          <div key={storageKey} hidden={active !== team}>
            <Editor storageKey={storageKey} teams={teams} team={team} setTeam={setSelected}>
              <h1 className="h3 fw-bold mb-2">
                {teams.length === 2 ? teams.join(' vs ') : '축구 전술판'}
              </h1>
              {date && <time dateTime={date}>{String(date).replaceAll('-', '.')}</time>}
              <div className="d-flex flex-wrap gap-2 my-3" aria-label="전술 선택">
                <CButton size="sm" disabled className="tb-accent" aria-current="true">
                  1번 전술
                </CButton>
                <CButton size="sm" disabled color="light" variant="outline">
                  + 전술 추가
                </CButton>
              </div>
            </Editor>
          </div>
        )
      })}
    </section>
  )
}
export default TacticBoard
