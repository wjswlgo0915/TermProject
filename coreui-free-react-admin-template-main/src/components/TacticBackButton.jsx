import React from 'react'
import { CButton } from '@coreui/react'

export default function TacticBackButton({ onClick }) {
  return (
    <CButton color="link" className="tb-back" aria-label="뒤로가기" onClick={onClick}>
      <svg width="36" height="28" viewBox="0 0 36 28" aria-hidden="true">
        <path d="M33 14H4M13 5L4 14L13 23" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    </CButton>
  )
}
