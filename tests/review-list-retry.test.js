import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { setImmediate as scheduleImmediate } from 'node:timers'
import { cwd } from 'node:process'
import { createServer } from 'vite'

const runtimeId = '\0review-list-test-runtime'
const jsxId = '\0review-list-test-jsx'
const reactId = '\0review-list-test-react'
const routerId = '\0review-list-test-router'
const supabaseId = '\0review-list-test-supabase'
const archiveId = '\0review-list-test-archive'

const runtimeSource = `
let currentFrame = null
let responses = []
let requestCount = 0

export function configureResponses(nextResponses) {
  responses = [...nextResponses]
  requestCount = 0
}

export function getRequestCount() {
  return requestCount
}

export function nextResponse() {
  requestCount += 1
  const response = responses.shift()
  if (!response) throw new Error('No mocked Supabase response configured')
  if (response.reject) return Promise.reject(response.reject)
  return Promise.resolve(response.value)
}

export function beginRender(slots) {
  currentFrame = { slots, cursor: 0, effects: [] }
  return currentFrame
}

export function endRender() {
  currentFrame = null
}

export function useState(initialValue) {
  const frame = currentFrame
  const index = frame.cursor++
  if (!(index in frame.slots)) {
    frame.slots[index] =
      typeof initialValue === 'function' ? initialValue() : initialValue
  }
  return [
    frame.slots[index],
    (nextValue) => {
      frame.slots[index] =
        typeof nextValue === 'function'
          ? nextValue(frame.slots[index])
          : nextValue
    },
  ]
}

export function useCallback(callback, dependencies) {
  const frame = currentFrame
  const index = frame.cursor++
  const previous = frame.slots[index]
  if (
    previous &&
    dependencies.length === previous.dependencies.length &&
    dependencies.every((dependency, i) => dependency === previous.dependencies[i])
  ) {
    return previous.callback
  }
  frame.slots[index] = { callback, dependencies }
  return callback
}

export function useEffect(effect, dependencies) {
  const frame = currentFrame
  const index = frame.cursor++
  const previous = frame.slots[index]
  if (
    !previous ||
    dependencies.length !== previous.dependencies.length ||
    dependencies.some((dependency, i) => dependency !== previous.dependencies[i])
  ) {
    frame.slots[index] = { dependencies, cleanup: previous?.cleanup ?? null }
    frame.effects.push({ effect, index })
  }
}

export function runEffects(frame) {
  for (const { effect, index } of frame.effects) {
    frame.slots[index].cleanup = effect()
  }
}

export function jsx(type, props, key = null) {
  return { type, props: props ?? {}, key }
}
`

const plugin = {
  name: 'review-list-error-test-mocks',
  enforce: 'pre',
  resolveId(source, importer) {
    if (source === 'virtual:review-list-test-runtime') return runtimeId
    if (source === 'react') return reactId
    if (source === 'react/jsx-runtime') return jsxId
    if (source === 'react/jsx-dev-runtime') return jsxId
    if (source === 'react-router-dom') return routerId
    if (
      source === '../lib/supabase' &&
      importer?.endsWith('/src/hooks/useReviews.js')
    ) {
      return supabaseId
    }
    if (
      source === '../data/movieArchive' &&
      importer?.endsWith('/src/pages/ReviewListPage.jsx')
    ) {
      return archiveId
    }
    return null
  },
  load(id) {
    if (id === runtimeId) return runtimeSource
    if (id === jsxId) {
      return `
import { jsx as createElement } from 'virtual:review-list-test-runtime'
export const Fragment = Symbol.for('review-list-test-fragment')
export const jsx = createElement
export const jsxs = createElement
export const jsxDEV = createElement
`
    }
    if (id === reactId) {
      return `
export { useCallback, useEffect, useState } from 'virtual:review-list-test-runtime'
`
    }
    if (id === routerId) {
      return `
export function Link({ to, children, ...props }) {
  return { type: 'a', props: { ...props, href: to, children }, key: null }
}
`
    }
    if (id === supabaseId) {
      return `
import { nextResponse } from 'virtual:review-list-test-runtime'
export const supabase = {
  from(table) {
    if (table !== 'reviews') throw new Error('Unexpected table')
    return {
      select() { return this },
      order() { return nextResponse() },
    }
  },
}
`
    }
    if (id === archiveId) {
      return `
export const getLocalArchiveReviews = () => []
export const getMovieArchiveForReview = () => null
`
    }
    return null
  },
}

let server
let ReviewListPage
let runtime

before(async () => {
  server = await createServer({
    configFile: false,
    root: cwd(),
    plugins: [plugin],
    server: { middlewareMode: true },
    ssr: { noExternal: true },
    appType: 'custom',
    logLevel: 'silent',
  })
  ;({ default: ReviewListPage } = await server.ssrLoadModule(
    '/src/pages/ReviewListPage.jsx',
  ))
  runtime = await server.ssrLoadModule('virtual:review-list-test-runtime')
})

after(async () => {
  await server?.close()
})

function renderPage(slots) {
  const frame = runtime.beginRender(slots)
  const tree = ReviewListPage()
  runtime.endRender()
  return { tree, frame }
}

function expand(node, depth = 0) {
  if (depth > 40) throw new Error('Component tree is unexpectedly deep')
  if (Array.isArray(node)) return node.map((child) => expand(child, depth + 1))
  if (!node || typeof node !== 'object' || !('type' in node)) return node
  if (typeof node.type === 'function') {
    return expand(node.type(node.props), depth + 1)
  }
  return {
    ...node,
    props: {
      ...node.props,
      children: expand(node.props.children, depth + 1),
    },
  }
}

function findElements(node, predicate, matches = []) {
  if (Array.isArray(node)) {
    for (const child of node) findElements(child, predicate, matches)
  } else if (node && typeof node === 'object' && 'type' in node) {
    if (predicate(node)) matches.push(node)
    findElements(node.props?.children, predicate, matches)
  }
  return matches
}

function textContent(node) {
  if (Array.isArray(node)) return node.map(textContent).join('')
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node !== 'object' || !('type' in node)) return String(node)
  return textContent(node.props?.children)
}

function waitForEffects() {
  return new Promise((resolve) => scheduleImmediate(resolve))
}

test('shows app error and retries with a new request, then recovers', async () => {
  runtime.configureResponses([
    { value: { data: null, error: { message: 'Network unavailable' } } },
    {
      value: {
        data: [
          {
            id: 'remote-review-1',
            title: 'Recovered Review',
            rating: 4,
            content: 'Recovered content',
          },
        ],
        error: null,
      },
    },
  ])
  const slots = []
  let result = renderPage(slots)
  runtime.runEffects(result.frame)
  await waitForEffects()
  assert.equal(runtime.getRequestCount(), 1)

  result = renderPage(slots)
  let tree = expand(result.tree)
  const alerts = findElements(
    tree,
    (element) => element.props?.role === 'alert',
  )
  assert.equal(alerts.length, 1)
  assert.match(textContent(alerts[0]), /요청에 실패했습니다/)
  assert.doesNotMatch(textContent(tree), /ERR_INTERNET_DISCONNECTED/)
  const retryButton = findElements(
    tree,
    (element) =>
      element.type === 'button' &&
      textContent(element.props.children).includes('다시 시도'),
  )[0]
  assert.ok(retryButton, 'the app retry button should be rendered')

  retryButton.props.onClick()
  result = renderPage(slots)
  runtime.runEffects(result.frame)
  await waitForEffects()
  assert.equal(runtime.getRequestCount(), 2)

  result = renderPage(slots)
  tree = expand(result.tree)
  assert.equal(
    findElements(tree, (element) => element.props?.role === 'alert').length,
    0,
  )
  assert.match(textContent(tree), /Recovered Review/)
  assert.match(textContent(tree), /Recovered content/)
})

test('treats an empty response as the empty-list state, not an error', async () => {
  runtime.configureResponses([{ value: { data: [], error: null } }])
  const slots = []
  let result = renderPage(slots)
  runtime.runEffects(result.frame)
  await waitForEffects()

  result = renderPage(slots)
  const tree = expand(result.tree)
  assert.equal(
    findElements(tree, (element) => element.props?.role === 'alert').length,
    0,
  )
  assert.match(textContent(tree), /아직 작성한 리뷰가 없습니다/)
  assert.equal(runtime.getRequestCount(), 1)
})
