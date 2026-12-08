
import React, { useEffect, useState } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCol,
  CRow,
} from '@coreui/react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../firebase'

const Dashboard = () => {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Firebase 로그인 상태 확인
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })

    return () => unsubscribe()
  }, [])

  if (authLoading) {
    return <p>로그인 상태 확인 중...</p>
  }

  // 로그인하지 않은 사용자
  if (!user) {
    return (
      <CCard>
        <CCardBody className="p-5 text-center">
          <h1 className="mb-4">⚽ 축구 전술 분석 시스템</h1>

          <p className="text-body-secondary mb-3">
            나만의 축구 전술을 만들고 포메이션을 분석해 보세요.
          </p>

          <p className="mb-4">
            로그인하면 전술을 저장하고 수정하거나 삭제할 수 있습니다.
          </p>

          <div className="d-flex justify-content-center gap-3">
            <CButton
              color="primary"
              as={Link}
              to="/authentication/login"
            >
              로그인
            </CButton>

            <CButton
              color="secondary"
              variant="outline"
              as={Link}
              to="/authentication/register"
            >
              회원가입
            </CButton>
          </div>
        </CCardBody>
      </CCard>
    )
  }

  // 로그인한 사용자
  return (
    <div>
      <CCard className="mb-4">
        <CCardBody className="p-4">
          <h2 className="mb-3">
            ⚽ 축구 전술 분석 대시보드
          </h2>

          <p className="mb-2">
            환영합니다!
          </p>

          <p className="text-body-secondary mb-0">
            {user.email} 계정으로 로그인했습니다.
          </p>
        </CCardBody>
      </CCard>

      <CRow className="g-3">
        <CCol md={6}>
          <CCard className="h-100">
            <CCardBody className="p-4">
              <h4 className="mb-3">⚽ 축구 전술판</h4>

              <p className="text-body-secondary">
                포메이션과 선수 배치를 확인하고
                나만의 축구 전술을 구성해 보세요.
              </p>

              <CButton
                color="primary"
                as={Link}
                to="/tactic-board"
              >
                전술판 열기
              </CButton>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={6}>
          <CCard className="h-100">
            <CCardBody className="p-4">
              <h4 className="mb-3">📋 내 전술 관리</h4>

              <p className="text-body-secondary">
                Firebase에 저장된 전술을 확인하고
                추가, 수정, 삭제할 수 있습니다.
              </p>

              <CButton
                color="success"
                as={Link}
                to="/tactics"
              >
                내 전술 관리
              </CButton>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  )
}

export default Dashboard
