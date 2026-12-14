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

const Pitch = () => (
  <div className="tactic-board-pitch">
    <div className="tactic-board-markings" aria-hidden="true">
      <span className="tactic-board-halfway" />
      <span className="tactic-board-circle" />
      <span className="tactic-board-area tactic-board-area-top" />
      <span className="tactic-board-area tactic-board-area-bottom" />
    </div>
    <ul className="tactic-board-players" aria-label="4-3-3 선수 배치">
      {formation433.map(({ id, position, x, y }) => (
        <li key={id} className="tactic-board-player" style={{ left: x + '%', top: y + '%' }}>
          <span className={id === 'gk' ? 'tb-marker tb-keeper' : 'tb-marker'} />

          <span className="tb-position">{position}</span>
        </li>
      ))}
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

const Settings = ({ teams }) => {
  const [team, setTeam] = React.useState(teams[0] ?? '')
  const [rosters, setRosters] = React.useState({})
  const [open, setOpen] = React.useState(false)
  const players = rosters[team] ?? []

  const addPlayer = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const player = {
      position: data.get('position'),
      name: data.get('name').trim(),
      number: Number(data.get('number')),
    }
    setRosters({ ...rosters, [team]: [...players, player] })
    setOpen(false)
  }

  return (
    <CCard className="tb-settings">
      <CCardBody>
        <h2 className="h5 fw-bold mb-3">전술 설정</h2>
        <div className="tb-fields">
          <label htmlFor="tb-team">팀 이름</label>
          <CFormSelect
            id="tb-team"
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
          <label htmlFor="tb-coach">감독</label>
          <CFormInput id="tb-coach" placeholder="감독 이름" />
          <label htmlFor="tb-formation">포메이션</label>
          <CFormSelect id="tb-formation" options={['4-3-3', '4-2-3-1', '4-4-2', '3-5-2']} />
        </div>
        <div className="d-flex align-items-center justify-content-between mt-4 mb-3 pt-3 border-top flex-wrap gap-2">
          <h2 className="h5 fw-bold m-0">선수 명단</h2>
          <CButton color="warning" size="sm" className="tb-add" onClick={() => setOpen(true)}>
            + 선수 추가
          </CButton>
        </div>
        <CTable align="middle" aria-label="선수 명단">
          <thead>
            <tr>
              <th>포지션</th>
              <th>선수 이름</th>
              <th>등번호</th>
            </tr>
          </thead>
          <tbody>
            {players.map(({ position, name, number }, index) => (
              <tr key={index}>
                <td>{position}</td>
                <td>{name}</td>
                <td>
                  <span>{number}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </CTable>
        {!players.length && (
          <p className="text-center py-4">
            <small>등록된 선수가 없습니다.</small>
          </p>
        )}
        <CButton disabled size="sm" color="light" variant="outline">
          선수 교체
        </CButton>
        {open && (
          <CModal
            visible
            alignment="center"
            onClose={() => setOpen(false)}
            aria-labelledby="tb-add-title"
          >
            <CModalHeader>
              <CModalTitle id="tb-add-title">선수 추가</CModalTitle>
            </CModalHeader>
            <form onSubmit={addPlayer}>
              <CModalBody className="d-grid gap-3">
                <CFormSelect name="position" label="포지션" options={positions} />
                <CFormInput
                  name="name"
                  label="선수 이름"
                  required
                  pattern=".*\S.*"
                  maxLength={40}
                />
                <CFormInput name="number" label="등번호" type="number" min={1} max={99} required />
              </CModalBody>
              <CModalFooter>
                <CButton type="button" color="secondary" onClick={() => setOpen(false)}>
                  취소
                </CButton>
                <CButton type="submit" color="warning">
                  추가
                </CButton>
              </CModalFooter>
            </form>
          </CModal>
        )}
      </CCardBody>
    </CCard>
  )
}

const TacticBoard = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const match = state?.match ?? state ?? {}
  const teams = [match.homeTeam, match.awayTeam].filter(Boolean)
  const date = match.date ?? match.matchDate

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
      <div className="tb-layout">
        <div className="tb-main">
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
          <Pitch />
        </div>
        <div>
          <div className="d-flex flex-wrap justify-content-end gap-2 mb-3">
            <CButton size="sm" disabled color="light" variant="outline">
              ↶ 되돌리기
            </CButton>
            <CButton size="sm" disabled color="light" variant="outline">
              ↷ 다시 실행
            </CButton>
            <CButton size="sm" disabled className="tb-accent">
              전술 저장
            </CButton>
          </div>
          <Settings key={teams.join('|')} teams={teams} />
        </div>
      </div>
    </section>
  )
}

export default TacticBoard
