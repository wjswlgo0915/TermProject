
import { useAppDialog } from '../AppDialog'
import React, { useEffect, useState } from 'react'
import {
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilAccountLogout,
  cilUser,
  cilLockLocked,
} from '@coreui/icons'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { useNavigate } from 'react-router-dom'
import { auth } from '../../firebase'

const AppHeaderDropdown = () => {
  const showDialog = useAppDialog()
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  // Firebase 로그인 상태 확인
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })

    return () => unsubscribe()
  }, [])

  // 로그아웃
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
    <CDropdown variant="nav-item">
      <CDropdownToggle
        placement="bottom-end"
        className="d-flex align-items-center justify-content-center p-0"
        style={{ width: '40px', height: '40px' }}
        caret={false}
      >
        <CIcon icon={cilUser} size="xl" />
      </CDropdownToggle>

      <CDropdownMenu className="pt-0" placement="bottom-end">

        <CDropdownHeader className="bg-body-secondary fw-semibold mb-2">
          내 계정
        </CDropdownHeader>

        {user ? (
          <>
            <CDropdownItem disabled>
              <CIcon icon={cilUser} className="me-2" />
              {user.email}
            </CDropdownItem>

            <CDropdownDivider />

            <CDropdownItem onClick={handleLogout}>
              <CIcon icon={cilAccountLogout} className="me-2" />
              로그아웃
            </CDropdownItem>
          </>
        ) : (
          <CDropdownItem onClick={() => navigate('/authentication/login')}>
            <CIcon icon={cilLockLocked} className="me-2" />
            로그인
          </CDropdownItem>
        )}
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
