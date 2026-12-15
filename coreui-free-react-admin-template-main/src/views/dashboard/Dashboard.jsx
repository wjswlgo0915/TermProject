import React from 'react'
import { Link } from 'react-router-dom'
import './dashboard.css'

const Dashboard = () => (
  <section className="home-stadium" aria-labelledby="home-title">
    <div className="home-intro">
      <h1 id="home-title" lang="en">
        <strong>READ THE GAME</strong>
        <span>BUILD YOUR TACTICS</span>
      </h1>
      <p>나만의 전술을 설계하고 경기를 분석하세요.</p>
      <Link className="home-start" to="/tactics">
        전술 분석 시작하기
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m8 3 9 9-9 9" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </Link>
    </div>
  </section>
)

export default Dashboard
