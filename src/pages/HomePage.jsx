
import { Link } from 'react-router-dom'
import movies from '../data/movies.json'
import {
  formatMovieMeta,
  getMoviePosterForReview,
} from '../data/movieArchive'
import '../components/MovieArchive.css'

function getWatchedDate(movie) {
  return movie.watched_at ?? movie.watchedAt ?? ''
}

function MovieShelf({ title, subtitle, items, type }) {
  return (
    <section className={`home-shelf home-shelf--${type}`}>
      <div className="home-shelf__heading">
        <div>
          <p className="home-shelf__eyebrow">{subtitle}</p>
          <h2>{title}</h2>
        </div>
        <span>{items.length} FILMS</span>
      </div>

      {items.length > 0 ? (
        <ul className="home-shelf__grid">
          {items.map((movie) => {
            const poster = getMoviePosterForReview(movie, { movie })
            const { genreText, dateText } = formatMovieMeta(movie)

            return (
              <li className="home-shelf__item" key={movie.id}>
                <div className="home-shelf__poster">
                  {poster ? (
                    <img
                      src={poster}
                      alt={`${movie.title} 포스터`}
                      loading="lazy"
                    />
                  ) : (
                    <span>NO POSTER</span>
                  )}

                  {movie.isLifeMovie && (
                    <span className="home-shelf__badge">LIFE MOVIE</span>
                  )}
                </div>

                <div className="home-shelf__info">
                  <h3>{movie.title}</h3>
                  <p>{genreText}</p>
                  <span>{dateText}</span>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="home-shelf__empty">등록된 영화가 없습니다.</p>
      )}
    </section>
  )
}

function HomePage() {
  const lifeMovies = movies.filter(
    (movie) => movie.status === 'watched' && movie.isLifeMovie,
  )

  const recentWatched = movies
    .filter((movie) => movie.status === 'watched' && !movie.isLifeMovie)
    .sort((a, b) => {
      return new Date(getWatchedDate(b)) - new Date(getWatchedDate(a))
    })
    .slice(0, 6)

  const upcomingMovies = movies.filter(
    (movie) => movie.status === 'upcoming',
  )

  return (
    <main className="home-page">
      <header className="home-page__header">
        <p className="home-page__eyebrow">A PERSONAL MOVIE ARCHIVE</p>
        <h1>MY CINEMA JOURNAL</h1>
        <p className="home-page__description">
          영화가 남긴 순간과 감정을 기록합니다.
          <br />
          나만의 시선으로 모아가는 영화 아카이브.
        </p>
        <span className="home-page__ornament">✦</span>
      </header>

      <div className="home-page__content">
        <MovieShelf
          title="인생영화"
          subtitle="MY LIFE FILMS"
          items={lifeMovies}
          type="life"
        />

        <MovieShelf
          title="최근 본 영화"
          subtitle="RECENTLY WATCHED"
          items={recentWatched}
          type="recent"
        />

        <MovieShelf
          title="개봉 예정작"
          subtitle="COMING SOON"
          items={upcomingMovies}
          type="upcoming"
        />

        <div className="home-page__footer">
          <Link to="/reviews">전체 영화 리뷰 보기</Link>
        </div>
      </div>
    </main>
  )
}

export default HomePage
