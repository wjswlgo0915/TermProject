
import { useAppDialog } from '../../../components/AppDialog'
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth'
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

const Register = () => {
  const showDialog = useAppDialog()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('이름을 입력해 주세요.')
      return
    }

    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.')
      return
    }

    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }

    setLoading(true)

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      )

      await updateProfile(userCredential.user, {
        displayName: name.trim(),
      })

      await showDialog({
        title: '회원가입 완료',
        message: '회원가입이 완료되었습니다.',
      })

      navigate('/')
    } catch (err) {
      console.error(err.code)

      if (err.code === 'auth/email-already-in-use') {
        setError('이미 가입된 이메일입니다.')
      } else if (err.code === 'auth/invalid-email') {
        setError('올바른 이메일 주소를 입력해 주세요.')
      } else if (err.code === 'auth/weak-password') {
        setError('더 안전한 비밀번호를 입력해 주세요.')
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Firebase에서 이메일/비밀번호 로그인을 활성화해 주세요.')
      } else {
        setError('회원가입 중 오류가 발생했습니다.')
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
      {/* 입력창 스타일 */}
      <style>
        {`
          .soccer-register-input,
          .soccer-register-input:focus {
            background-color: #182332 !important;
            color: #ffffff !important;
            border-color: #46556a !important;
          }

          .soccer-register-input:focus {
            border-color: #f47a16 !important;
            box-shadow: 0 0 0 0.2rem rgba(244, 122, 22, 0.15) !important;
          }

          .soccer-register-input::placeholder {
            color: #aeb9c8 !important;
          }

          .soccer-register-input:-webkit-autofill,
          .soccer-register-input:-webkit-autofill:hover,
          .soccer-register-input:-webkit-autofill:focus {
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

              {/* 회원가입 카드 */}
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
                    회원가입
                  </h2>

                  <CForm
                    className="row gy-3"
                    onSubmit={handleSubmit}
                  >

                    {/* 이름 */}
                    <CCol xs={12}>
                      <CFormLabel htmlFor="name">
                        이름
                      </CFormLabel>

                      <CFormInput
                        id="name"
                        className="soccer-register-input"
                        placeholder="이름을 입력하세요"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </CCol>

                    {/* 이메일 */}
                    <CCol xs={12}>
                      <CFormLabel htmlFor="email">
                        이메일
                      </CFormLabel>

                      <CFormInput
                        id="email"
                        type="email"
                        className="soccer-register-input"
                        placeholder="이메일을 입력하세요"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </CCol>

                    {/* 비밀번호 */}
                    <CCol xs={12}>
                      <CFormLabel htmlFor="password">
                        비밀번호
                      </CFormLabel>

                      <CInputGroup>
                        <CFormInput
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          className="soccer-register-input"
                          placeholder="6자 이상 입력"
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          minLength={6}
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

                    {/* 비밀번호 확인 */}
                    <CCol xs={12}>
                      <CFormLabel htmlFor="confirmPassword">
                        비밀번호 확인
                      </CFormLabel>

                      <CFormInput
                        id="confirmPassword"
                        type="password"
                        className="soccer-register-input"
                        placeholder="비밀번호를 다시 입력하세요"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) =>
                          setConfirmPassword(e.target.value)
                        }
                        required
                      />
                    </CCol>

                    {/* 오류 메시지 */}
                    {error && (
                      <CCol xs={12}>
                        <div className="text-danger small">
                          {error}
                        </div>
                      </CCol>
                    )}

                    {/* 회원가입 버튼 */}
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
                        {loading ? '가입 중...' : '회원가입'}
                      </CButton>
                    </CCol>

                  </CForm>
                </CCardBody>
              </CCard>

              {/* 로그인 화면 이동 */}
              <div
                className="text-center"
                style={{ color: '#aeb9c8' }}
              >
                이미 계정이 있나요?{' '}
                <Link
                  to="/authentication/login"
                  style={{ color: '#f47a16' }}
                >
                  로그인
                </Link>
              </div>

            </div>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Register
