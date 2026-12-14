
import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CContainer,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CHeader,
  CHeaderNav,
  useColorModes,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilContrast,
  cilMoon,
  cilSun,
} from '@coreui/icons'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'

import { AppHeaderDropdown } from './header/index'

const AppHeader = () => {
  const headerRef = useRef(null)
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const { colorMode, setColorMode } = useColorModes(
    'coreui-free-react-admin-template-theme',
  )

  // 로그인 상태 확인
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // 스크롤 시 헤더 그림자
  useEffect(() => {
    const handleScroll = () => {
      if (headerRef.current) {
        headerRef.current.classList.toggle(
          'shadow-sm',
          document.documentElement.scrollTop > 0,
        )
      }
    }

    document.addEventListener('scroll', handleScroll)

    return () => {
      document.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <CHeader position="sticky" className="mb-4 p-0" ref={headerRef}>
      <CContainer
        className="border-bottom px-4 d-flex align-items-center"
        fluid
        style={{ minHeight: '64px' }}
      >
        {/* 웹사이트 이름 */}
        <Link
          to="/dashboard"
          className="text-decoration-none fw-semibold text-body"
        >
          ⚽ 축구 전술 분석
        </Link>

        <div className="ms-auto d-flex align-items-center gap-3">
          {/* 로그인하지 않았을 때만 버튼 표시 */}
          {!authLoading && !user && (
            <div className="d-flex align-items-center gap-2">
              <Link
                to="/authentication/login"
                className="btn btn-outline-primary"
              >
                로그인
              </Link>

              <Link
                to="/authentication/register"
                className="btn btn-primary"
              >
                회원가입
              </Link>
            </div>
          )}

          {/* 테마 변경 */}
          <CHeaderNav className="d-flex align-items-center">
            <CDropdown variant="nav-item" placement="bottom-end">
              <CDropdownToggle
                caret={false}
                className="d-flex align-items-center justify-content-center"
                style={{ width: '40px', height: '40px' }}
              >
                {colorMode === 'dark' ? (
                  <CIcon icon={cilMoon} size="lg" />
                ) : colorMode === 'auto' ? (
                  <CIcon icon={cilContrast} size="lg" />
                ) : (
                  <CIcon icon={cilSun} size="lg" />
                )}
              </CDropdownToggle>

              <CDropdownMenu>
                <CDropdownItem
                  active={colorMode === 'light'}
                  onClick={() => setColorMode('light')}
                >
                  <CIcon icon={cilSun} className="me-2" />
                  라이트 모드
                </CDropdownItem>

                <CDropdownItem
                  active={colorMode === 'dark'}
                  onClick={() => setColorMode('dark')}
                >
                  <CIcon icon={cilMoon} className="me-2" />
                  다크 모드
                </CDropdownItem>

                <CDropdownItem
                  active={colorMode === 'auto'}
                  onClick={() => setColorMode('auto')}
                >
                  <CIcon icon={cilContrast} className="me-2" />
                  시스템 설정
                </CDropdownItem>
              </CDropdownMenu>
            </CDropdown>

            {/* 프로필 메뉴 */}
            <AppHeaderDropdown />
          </CHeaderNav>
        </div>
      </CContainer>
    </CHeader>
  )
}

export default AppHeader
