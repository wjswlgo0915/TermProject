
import { useAppDialog } from '../../../components/AppDialog'
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../../firebase'

import {
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CFormLabel,
  CInputGroup,
  CInputGroupText,
  CRow,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilLowVision } from '@coreui/icons'
import { eye } from 'src/assets/icons/eye'

const Login = () => {
  const showDialog = useAppDialog()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signInWithEmailAndPassword(auth, email, password)
      await showDialog({ title: '로그인 완료', message: '로그인에 성공했습니다.' })
      navigate('/')
    } catch (err) {
      console.error(err.code)

      if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/user-not-found'
      ) {
        setError('이메일 또는 비밀번호를 확인해 주세요.')
      } else if (err.code === 'auth/invalid-email') {
        setError('올바른 이메일 형식을 입력해 주세요.')
      } else if (err.code === 'auth/too-many-requests') {
        setError('로그인 시도가 많습니다. 잠시 후 다시 시도해 주세요.')
      } else {
        setError('로그인 중 오류가 발생했습니다.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-vh-100 d-flex flex-row align-items-center"
      style={{
        backgroundColor: '#101825',
        color: '#ffffff',
        padding: '40px 0',
      }}
    >
      {/* 입력창 클릭 및 자동완성 시에도 남색 유지 */}
      <style>
        {`
          .soccer-login-input,
          .soccer-login-input:focus {
            background-color: #182332 !important;
            color: #ffffff !important;
            border-color: #46556a !important;
          }

          .soccer-login-input:focus {
            border-color: #f47a16 !important;
            box-shadow: 0 0 0 0.2rem rgba(244, 122, 22, 0.15) !important;
          }

          .soccer-login-input::placeholder {
            color: #aeb9c8 !important;
          }

          .soccer-login-input:-webkit-autofill,
          .soccer-login-input:-webkit-autofill:hover,
          .soccer-login-input:-webkit-autofill:focus {
            -webkit-box-shadow: 0 0 0 1000px #182332 inset !important;
            -webkit-text-fill-color: #ffffff !important;
            caret-color: #ffffff;
          }
        `}
      </style>

      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={8} lg={6} xl={5}>
            <div className="d-flex flex-column gap-4">

              {/* TacticNote 로고 */}
              <Link
                to="/dashboard"
                className="text-center text-decoration-none"
                style={{
                  color: '#ffffff',
                  fontSize: '27px',
                  fontWeight: 'bold',
                }}
              >
                TacticNote
              </Link>

              <CCard
                className="p-4"
                style={{
                  backgroundColor: '#1c2634',
                  color: '#ffffff',
                  border: '1px solid #354252',
                  borderRadius: '10px',
                }}
              >
                <CCardBody className="d-flex flex-column gap-4">
                  <h2 className="h5 text-center mb-0">
                    로그인
                  </h2>

                  <CForm className="row gy-3" onSubmit={handleLogin}>

                    {/* 이메일 */}
                    <CCol xs={12}>
                      <CFormLabel htmlFor="email">
                        이메일
                      </CFormLabel>

                      <CFormInput
                        id="email"
                        type="email"
                        className="soccer-login-input"
                        placeholder="이메일을 입력하세요"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                      />
                    </CCol>

                    {/* 비밀번호 */}
                    <CCol xs={12}>
                      <div className="d-flex justify-content-between align-items-center">
                        <CFormLabel htmlFor="password">
                          비밀번호
                        </CFormLabel>

                        <Link
                          to="/authentication/reset-password"
                          style={{ color: '#f47a16' }}
                        >
                          비밀번호를 잊으셨나요?
                        </Link>
                      </div>

                      <CInputGroup>
                        <CFormInput
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          className="soccer-login-input"
                          placeholder="비밀번호를 입력하세요"
                          autoComplete="current-password"
                          value={password}
                          onChange={(event) =>
                            setPassword(event.target.value)
                          }
                          required
                        />

                        <CInputGroupText
                          style={{
                            backgroundColor: '#182332',
                            borderColor: '#46556a',
                          }}
                        >
                          <CButton
                            type="button"
                            color="link"
                            className="p-0"
                            style={{ color: '#aeb9c8' }}
                            aria-label={
                              showPassword
                                ? '비밀번호 숨기기'
                                : '비밀번호 보기'
                            }
                            aria-pressed={showPassword}
                            onClick={() =>
                              setShowPassword(!showPassword)
                            }
                          >
                            <CIcon
                              icon={showPassword ? cilLowVision : eye}
                              size="sm"
                            />
                          </CButton>
                        </CInputGroupText>
                      </CInputGroup>
                    </CCol>

                    {/* 오류 메시지 */}
                    {error && (
                      <CCol xs={12}>
                        <div className="text-danger small">
                          {error}
                        </div>
                      </CCol>
                    )}

                    {/* 로그인 버튼 */}
                    <CCol xs={12}>
                      <CButton
                        type="submit"
                        className="w-100"
                        disabled={loading}
                        style={{
                          backgroundColor: '#f47a16',
                          borderColor: '#f47a16',
                          color: '#ffffff',
                          fontWeight: 'bold',
                        }}
                      >
                        {loading ? '로그인 중...' : '로그인'}
                      </CButton>
                    </CCol>
                  </CForm>
                </CCardBody>
              </CCard>

              {/* 회원가입 이동 */}
              <div
                className="text-center"
                style={{ color: '#aeb9c8' }}
              >
                아직 계정이 없나요?{' '}
                <Link
                  to="/authentication/register"
                  style={{ color: '#f47a16' }}
                >
                  회원가입
                </Link>
              </div>

            </div>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Login
