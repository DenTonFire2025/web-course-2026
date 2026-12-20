import { describe, it, expect } from 'vitest'
import { countBullsAndCows, validateGuess, generateSecret, formatHint } from '../logic/bullsCows'

describe('countBullsAndCows — подсчёт быков и коров', () => {
  it('обычный случай: часть цифр на месте, часть — нет', () => {
    // 1 и 2 стоят на своих местах (быки), 3 и 4 переставлены (коровы)
    expect(countBullsAndCows('1234', '1243')).toEqual({ bulls: 2, cows: 2 })
    // 1 — бык; 3 и 2 есть, но не на своих местах — коровы; 5 в числе нет
    expect(countBullsAndCows('1234', '1352')).toEqual({ bulls: 1, cows: 2 })
  })

  it('краевой случай: полное совпадение — 4 быка, 0 коров', () => {
    expect(countBullsAndCows('5079', '5079')).toEqual({ bulls: 4, cows: 0 })
  })

  it('нет ни одного совпадения — 0 быков, 0 коров', () => {
    expect(countBullsAndCows('1234', '5678')).toEqual({ bulls: 0, cows: 0 })
  })

  it('все цифры угаданы, но ни одна не на своём месте — 0 быков, 4 коровы', () => {
    expect(countBullsAndCows('1234', '4321')).toEqual({ bulls: 0, cows: 4 })
  })

  it('учитывает ведущий ноль (число хранится строкой)', () => {
    expect(countBullsAndCows('0123', '0321')).toEqual({ bulls: 2, cows: 2 })
  })

  it('некорректная попытка игрока — бросает ошибку, ход не считается', () => {
    expect(() => countBullsAndCows('1234', '1123')).toThrow('Цифры не должны повторяться')
    expect(() => countBullsAndCows('1234', '123')).toThrow('Нужно ровно 4 цифры')
    expect(() => countBullsAndCows('1234', '12a4')).toThrow('Можно вводить только цифры')
  })
})

describe('validateGuess — валидация ввода', () => {
  it('возвращает null для корректного ввода и текст ошибки для некорректного', () => {
    expect(validateGuess('9876')).toBeNull()
    expect(validateGuess('')).toBe('Нужно ровно 4 цифры')
    expect(validateGuess('12345')).toBe('Нужно ровно 4 цифры')
    expect(validateGuess('12 4')).toBe('Можно вводить только цифры')
    expect(validateGuess('7717')).toBe('Цифры не должны повторяться')
    expect(validateGuess(1234)).toBe('Введите строку из цифр')
  })
})

describe('generateSecret — генерация загаданного числа', () => {
  it('всегда даёт 4 разные цифры (проверяем 200 генераций)', () => {
    Array.from({ length: 200 }, () => generateSecret()).forEach((secret) => {
      expect(secret).toMatch(/^\d{4}$/)
      expect(new Set(secret).size).toBe(4)
    })
  })

  it('с предсказуемым генератором случайных чисел результат детерминирован', () => {
    // ключи сортировки по убыванию → цифры идут в обратном порядке: 9, 8, 7, 6
    const values = [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].reverse()
    const fakeRandom = () => values.shift()
    expect(generateSecret(fakeRandom)).toBe('9876')
  })
})

describe('formatHint — текст подсказки для истории', () => {
  it('правильно склоняет слова «бык» и «корова»', () => {
    expect(formatHint('1234', { bulls: 1, cows: 2 })).toBe('1234 → 1 бык, 2 коровы')
    expect(formatHint('1234', { bulls: 0, cows: 0 })).toBe('1234 → 0 быков, 0 коров')
    expect(formatHint('5678', { bulls: 4, cows: 0 })).toBe('5678 → 4 быка, 0 коров')
  })
})
