import { NavLink, Outlet } from 'react-router-dom'

function Layout() {
  return (
    <div>
      <header>
        <nav style={{ display: 'flex', gap: '16px', padding: '16px' }}>
          <NavLink to="/">홈</NavLink>
          <NavLink to="/reviews">리뷰 목록</NavLink>
          <NavLink to="/reviews/new">리뷰 작성</NavLink>
        </nav>
      </header>
      <main style={{ padding: '16px' }}>
        <Outlet />
      </main>
    </div>
  )
}

export default Layout