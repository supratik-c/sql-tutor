import { expect, test } from 'vitest'
import { lessonAddress, parseRoute } from '../../src/ui/routes'

test('separates the home address from an unknown address', () => {
  expect(parseRoute('').page).toBe('home')
  expect(parseRoute('#/').page).toBe('home')
  expect(parseRoute('#/unknown').page).toBe('not-found')
})

test('finds the name of the lesson in the address', () => {
  expect(parseRoute(lessonAddress('first-lesson'))).toEqual({ page: 'lesson', name: 'first-lesson' })
  expect(parseRoute('#/lessons/').page).toBe('not-found')
})
