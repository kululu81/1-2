import './MovieArchive.css'

function StarRating({ rating, max = 5 }) {
  const hasNumericValue =
    typeof rating === 'number' ||
    (typeof rating === 'string' && rating.trim() !== '')
  const numericRating = hasNumericValue ? Number(rating) : Number.NaN
  const isValidRating =
    Number.isFinite(numericRating) &&
    Number.isInteger(numericRating) &&
    numericRating >= 1 &&
    numericRating <= max

  if (!isValidRating) {
    return (
      <span className="star-rating__empty" role="img" aria-label="평점 없음">
        평점 없음
      </span>
    )
  }

  return (
    <span
      className="star-rating"
      role="img"
      aria-label={`별점 ${numericRating} / ${max}`}
    >
      <span className="star-rating__stars" aria-hidden="true">
        {Array.from({ length: max }, (_, index) => (
          <span
            className={
              index < numericRating
                ? 'star-rating__star star-rating__star--filled'
                : 'star-rating__star'
            }
            key={index}
          >
            ★
          </span>
        ))}
      </span>
      <span className="star-rating__value">
        {numericRating} / {max}
      </span>
    </span>
  )
}

export default StarRating
