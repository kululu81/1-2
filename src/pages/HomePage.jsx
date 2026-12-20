import { Link } from 'react-router-dom'
import PageHeading from '../components/PageHeading'
import movies from '../data/movies.json'
import { formatMovieMeta, getMoviePosterForReview } from '../data/movieArchive'

function MovieShelf({ title, items }) {
  return (
    <section>
      <h2>{title}</h2>
      <ul>
        {items.map((movie) => {
          const poster = getMoviePosterForReview(movie, { movie })
          const { genreText, dateText } = formatMovieMeta(movie)

          return (
            <li key={movie.id}>
              {poster && <img src={poster} alt={movie.title} />}
              <strong>{movie.title}</strong>
              <span>{genreText}</span>
              <span>{dateText}</span>
            </li>
          )
        })}
      </ul>
      <Link to="/reviews">전체 리뷰 목록 보기</Link>
    </section>
  )
}

function HomePage() {
  const lifeMovies = movies.filter((movie) => movie.isLifeMovie)
  const recentWatched = movies
    .filter((movie) => movie.status === 'watched' && !movie.isLifeMovie)
    .slice(-6)
    .reverse()
  const upcomingMovies = movies.filter((movie) => movie.status === 'upcoming')

  return (
    <div>
      <PageHeading
        title="영화 리뷰"
        description="내가 본 영화를 기록하는 공간입니다."
      />
      <MovieShelf title="인생영화" items={lifeMovies} />
      <MovieShelf title="최근 본 영화" items={recentWatched} />
      <MovieShelf title="개봉 예정작" items={upcomingMovies} />
    </div>
  )
}

export default HomePage