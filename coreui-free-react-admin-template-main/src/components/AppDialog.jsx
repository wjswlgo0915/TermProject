import React, { createContext, useContext, useState } from 'react'
import {
  CButton,
  CFormInput,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCheckCircle, cilWarning, cilTrash, cilPencil } from '@coreui/icons'
import './app-dialog.css'

const DialogContext = createContext(null)
export const useAppDialog = () => useContext(DialogContext)

export function AppDialogProvider({ children }) {
  const [dialog, setDialog] = useState(null)
  function showDialog(options) {
    return new Promise((resolve) => setDialog({ ...options, resolve }))
  }
  function finish(result) {
    setDialog(null)
    dialog.resolve(result)
  }
  return (
    <DialogContext.Provider value={showDialog}>
      {children}
      {dialog && <AppDialog {...dialog} finish={finish} />}
    </DialogContext.Provider>
  )
}

function AppDialog({ title, message, kind = 'notice', initialValue = '', finish }) {
  const [value, setValue] = useState(initialValue)
  const editing = kind === 'edit'
  const deleting = kind === 'delete'
  const invalid = editing && (!value.trim() || value.trim().length > 30)
  const icon = { edit: cilPencil, delete: cilTrash, notice: cilCheckCircle, error: cilWarning }[
    kind
  ]
  const close = () => finish(null)
  function submit(event) {
    event.preventDefault()
    if (!invalid) finish(editing ? value.trim() : true)
  }
  return (
    <CModal
      visible
      alignment="center"
      className="tb-dialog tb-confirm"
      data-coreui-theme="dark"
      aria-labelledby="app-dialog-title"
      onClose={close}
    >
      <CModalHeader>
        <CModalTitle id="app-dialog-title">
          <CIcon
            icon={icon}
            className={deleting || kind === 'error' ? 'text-danger me-2' : 'text-warning me-2'}
          />
          {title}
        </CModalTitle>
      </CModalHeader>
      <form onSubmit={submit}>
        <CModalBody>
          {editing ? (
            <CFormInput
              id="match-edit-title"
              label="경기 제목"
              autoFocus
              value={value}
              onChange={(event) => setValue(event.target.value)}
              maxLength={30}
              invalid={invalid}
              feedbackInvalid="경기 제목을 1~30자로 입력해 주세요."
            />
          ) : (
            message
          )}
        </CModalBody>
        <CModalFooter>
          {(editing || deleting) && (
            <CButton type="button" color="secondary" variant="outline" onClick={close}>
              취소
            </CButton>
          )}
          <CButton type="submit" color={deleting ? 'danger' : 'warning'} disabled={invalid}>
            {deleting ? '삭제' : editing ? '수정' : '확인'}
          </CButton>
        </CModalFooter>
      </form>
    </CModal>
  )
}
