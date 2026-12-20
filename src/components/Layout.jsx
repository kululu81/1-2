
import { NavLink, Outlet } from 'react-router-dom'
import './Layout.css'

function Layout() {
  return (
    <div className="site-layout">
      <header className="site-header">
        <div className="site-header__inner">
          <NavLink to="/" className="site-header__brand">
            MY CINEMA JOURNAL
            <span>A PERSONAL MOVIE ARCHIVE</span>
          </NavLink>

          <nav className="site-nav" aria-label="메인 메뉴">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'site-nav__link active' : 'site-nav__link'
              }
            >
              HOME
            </NavLink>

            <NavLink
              to="/reviews"
              className={({ isActive }) =>
                isActive ? 'site-nav__link active' : 'site-nav__link'
              }
            >
              FILM ARCHIVE
            </NavLink>

            <NavLink
              to="/reviews/new"
              className={({ isActive }) =>
                isActive ? 'site-nav__link active' : 'site-nav__link'
              }
            >
              WRITE REVIEW
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>FILMS ARE MEMORIES.</p>
      </footer>
    </div>
  )
}

export default Layout
