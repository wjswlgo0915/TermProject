import TacticBackButton from './TacticBackButton'

import { useAppDialog } from './AppDialog'
import React, { useEffect, useState } from 'react'
import { Link, useMatch, useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../firebase'

import { CContainer, CHeader } from '@coreui/react'

const AppHeader = () => {
  const showDialog = useAppDialog()
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const navigate = useNavigate()
  const isMatchList = useMatch('/tactics')
  const isHome = useMatch('/dashboard')

  // Firebase 로그인 상태 확인
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // 로그아웃 기능
  const handleLogout = async () => {
    try {
      await signOut(auth)
      navigate('/authentication/login')
    } catch (error) {
      console.error(error)
      await showDialog({
        title: '로그아웃 실패',
        message: '로그아웃에 실패했습니다.',
        kind: 'error',
      })
    }
  }

  return (
    <CHeader
      position="sticky"
      className={isMatchList ? 'p-0 match-header' : 'p-0'}
      style={{
        backgroundColor: '#1c2634',
        borderBottom: '1px solid #354252',
      }}
    >
      <CContainer
        fluid
        className={
          isMatchList
            ? 'd-flex align-items-center justify-content-between'
            : 'px-4 d-flex align-items-center justify-content-between'
        }
        style={{ minHeight: isMatchList ? '52px' : '72px' }}
      >
        {isMatchList && <TacticBackButton onClick={() => navigate('/dashboard')} />}
        {isHome && (
          <span className="home-wordmark">TacticNote</span>
        )}
        {!isHome && !isMatchList && (
          <Link
            to="/dashboard"
            className="text-decoration-none d-flex align-items-center gap-2"
            style={{
              color: '#ffffff',
              fontWeight: 'bold',
              fontSize: '18px',
            }}
          >
            <span style={{ fontSize: '25px' }}>⚽</span>
            <span>축구 전술 분석</span>
          </Link>
        )}

        {/* 로그인 상태에 따른 버튼 */}
        {!authLoading && !(isMatchList && user) && (
          <div className="ms-auto d-flex align-items-center gap-2">
            {user ? (
              <>
                <span
                  className="me-2 d-none d-sm-inline"
                  style={{ color: '#aeb9c8', fontSize: '14px' }}
                >
                  {user.displayName || user.email}
                </span>

                <button
                  type="button"
                  className="btn"
                  onClick={handleLogout}
                  style={{
                    color: '#ffffff',
                    border: '1px solid #f47a16',
                    backgroundColor: 'transparent',
                  }}
                >
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/authentication/login"
                  className="btn"
                  style={{
                    color: '#ffffff',
                    border: '1px solid #f47a16',
                    backgroundColor: 'transparent',
                  }}
                >
                  로그인
                </Link>

                <Link
                  to="/authentication/register"
                  className="btn"
                  style={{
                    color: '#ffffff',
                    backgroundColor: '#f47a16',
                    border: '1px solid #f47a16',
                  }}
                >
                  회원가입
                </Link>
              </>
            )}
          </div>
        )}
      </CContainer>
    </CHeader>
  )
}

export default AppHeader
