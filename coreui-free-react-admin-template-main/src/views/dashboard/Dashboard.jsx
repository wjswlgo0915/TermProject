
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../firebase'

const Dashboard = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const cardStyle = {
    backgroundColor: '#1c2634',
    border: '1px solid #354252',
    borderRadius: '10px',
    padding: '24px',
    color: '#ffffff',
  }

  const buttonStyle = {
    backgroundColor: '#f47a16',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    padding: '12px 22px',
    fontWeight: 'bold',
    cursor: 'pointer',
  }

  return (
    <div
      style={{
        backgroundColor: '#101825',
        color: '#ffffff',
        minHeight: 'calc(100vh - 120px)',
        padding: '30px',
        borderRadius: '8px',
      }}
    >
      {/* 대시보드 제목 */}
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontWeight: 'bold', marginBottom: '10px' }}>
          ⚽ 축구 전술 분석
        </h2>

        <p style={{ color: '#aeb9c8' }}>
          경기 정보를 관리하고 나만의 축구 전술을 구성해 보세요.
        </p>
      </div>

      {/* 로그인 상태 */}
      {authLoading ? (
        <p>로그인 상태 확인 중...</p>
      ) : !user ? (
        <div style={cardStyle}>
          <h4>축구 전술 분석에 오신 것을 환영합니다!</h4>

          <p style={{ color: '#aeb9c8', marginBottom: 0 }}>
            로그인하면 경기 정보를 저장하고 전술을 관리할 수 있습니다.
          </p>
        </div>
      ) : (
        <>
          {/* 사용자 안내 */}
          <div style={{ ...cardStyle, marginBottom: '24px' }}>
            <h4 style={{ marginBottom: '12px' }}>
              환영합니다!
            </h4>

            <p style={{ color: '#aeb9c8', marginBottom: 0 }}>
              {user.displayName || user.email}님, 오늘은 어떤 전술을
              만들어 볼까요?
            </p>
          </div>

          {/* 주요 기능 카드 */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '20px',
            }}
          >
            {/* 경기 관리 */}
            <div style={cardStyle}>
              <div
                style={{
                  fontSize: '35px',
                  marginBottom: '15px',
                }}
              >
                📋
              </div>

              <h4 style={{ fontWeight: 'bold' }}>
                경기 정보 관리
              </h4>

              <p
                style={{
                  color: '#aeb9c8',
                  minHeight: '65px',
                  lineHeight: '1.7',
                }}
              >
                홈팀과 원정팀, 경기 날짜를 입력하고
                저장된 경기 목록을 확인하세요.
              </p>

              <button
                type="button"
                style={buttonStyle}
                onClick={() => navigate('/tactics')}
              >
                경기 관리하기 →
              </button>
            </div>

            {/* 전술판 */}
            <div style={cardStyle}>
              <div
                style={{
                  fontSize: '35px',
                  marginBottom: '15px',
                }}
              >
                ⚽
              </div>

              <h4 style={{ fontWeight: 'bold' }}>
                축구 전술판
              </h4>

              <p
                style={{
                  color: '#aeb9c8',
                  minHeight: '65px',
                  lineHeight: '1.7',
                }}
              >
                포메이션을 선택하고 선수들을 배치하여
                나만의 축구 전술을 구성하세요.
              </p>

              <button
                type="button"
                style={buttonStyle}
                onClick={() => navigate('/tactic-board')}
              >
                전술판 열기 →
              </button>
            </div>
          </div>

          {/* 전술 분석 안내 */}
          <div
            style={{
              ...cardStyle,
              marginTop: '24px',
            }}
          >
            <h4 style={{ marginBottom: '15px' }}>
              🏟️ 전술 분석 시작하기
            </h4>

            <p
              style={{
                color: '#aeb9c8',
                lineHeight: '1.8',
                marginBottom: '20px',
              }}
            >
              경기 정보를 입력한 뒤 전술판에서 포메이션과
              선수 구성을 설정할 수 있습니다.
              저장한 경기는 경기 관리 화면에서 확인하세요.
            </p>

            <button
              type="button"
              style={buttonStyle}
              onClick={() => navigate('/tactics')}
            >
              새 경기 만들기 →
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default Dashboard
