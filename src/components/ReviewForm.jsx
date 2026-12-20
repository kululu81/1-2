
import { useState } from 'react'
import Input from './Input'
import Button from './Button'

const emptyValues = {
  title: '',
  rating: '',
  content: '',
  genre: '',
  watched_at: '',
}

function validate(values) {
  const errors = {}

  if (!values.title.trim()) {
    errors.title = '영화 제목을 입력하세요.'
  }

  const rating = Number(values.rating)
  if (!values.rating) {
    errors.rating = '별점을 입력하세요.'
  } else if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = '별점은 1~5 사이의 정수여야 합니다.'
  }

  if (!values.content.trim()) {
    errors.content = '리뷰 내용을 입력하세요.'
  }

  return errors
}

function ReviewForm({
  initialValues = emptyValues,
  submitLabel = '저장',
  onSubmit,
}) {
  const [values, setValues] = useState({ ...emptyValues, ...initialValues })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  function handleChange(e) {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    setSubmitError(null)

    try {
      await onSubmit({
        title: values.title.trim(),
        rating: Number(values.rating),
        content: values.content.trim(),
        genre: values.genre.trim() || null,
        watched_at: values.watched_at || null,
      })
    } catch (err) {
      setSubmitError(err.message || '저장에 실패했습니다. 다시 시도하세요.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      style={{
        width: '100%',
        maxWidth: '480px',
        margin: '0 auto',
      }}
    >
      {submitError && (
        <p role="alert" style={{ color: 'crimson' }}>
          {submitError}
        </p>
      )}

      <Input
        label="영화 제목"
        name="title"
        value={values.title}
        onChange={handleChange}
        error={errors.title}
      />

      <Input
        label="별점 (1~5)"
        name="rating"
        type="number"
        min="1"
        max="5"
        value={values.rating}
        onChange={handleChange}
        error={errors.rating}
      />

      <Input
        label="리뷰 내용"
        name="content"
        multiline
        rows={5}
        value={values.content}
        onChange={handleChange}
        error={errors.content}
      />

      <Input
        label="장르 (선택)"
        name="genre"
        value={values.genre}
        onChange={handleChange}
      />

      <Input
        label="본 날짜 (선택)"
        name="watched_at"
        type="date"
        value={values.watched_at}
        onChange={handleChange}
      />

      <Button type="submit" disabled={submitting}>
        {submitting ? '저장 중...' : submitLabel}
      </Button>
    </form>
  )
}

export default ReviewForm
