// bullsCows.js — логика игры «Быки и коровы» (модель из лабораторной №4).
// Чистые функции без DOM: их удобно тестировать отдельно от интерфейса.

export const SECRET_LENGTH = 4

// Проверка строки, которую ввёл игрок. Возвращает текст ошибки или null.
export function validateGuess(guess) {
  if (typeof guess !== 'string') return 'Введите строку из цифр'
  if (guess.length !== SECRET_LENGTH) return `Нужно ровно ${SECRET_LENGTH} цифры`
  if (!/^\d+$/.test(guess)) return 'Можно вводить только цифры'
  if (new Set(guess).size !== SECRET_LENGTH) return 'Цифры не должны повторяться'
  return null
}

// Подсчёт быков (цифра на своём месте) и коров (цифра есть, но на другом месте).
// При некорректных данных бросает ошибку — игра не должна считать такой ход.
export function countBullsAndCows(secret, guess) {
  const secretError = validateGuess(secret)
  if (secretError) throw new Error(`Некорректное загаданное число: ${secretError}`)
  const guessError = validateGuess(guess)
  if (guessError) throw new Error(guessError)

  const digits = [...guess]
  const bulls = digits.filter((digit, index) => secret[index] === digit).length
  const matches = digits.filter((digit) => secret.includes(digit)).length
  return { bulls, cows: matches - bulls }
}

// Случайное 4-значное число из неповторяющихся цифр (0 в начале допустим, хранится строкой).
// random передаётся параметром, чтобы в тестах можно было подставить предсказуемую функцию.
export function generateSecret(random = Math.random) {
  const pool = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
  const shuffled = pool
    .map((digit) => ({ digit, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map((item) => item.digit)
  return shuffled.slice(0, SECRET_LENGTH).join('')
}

// Текст подсказки для истории: «1234 → 1 бык, 2 коровы»
export function formatHint(guess, { bulls, cows }) {
  return `${guess} → ${bulls} ${plural(bulls, 'бык', 'быка', 'быков')}, ${cows} ${plural(cows, 'корова', 'коровы', 'коров')}`
}

function plural(n, one, few, many) {
  if (n % 10 === 1 && n % 100 !== 11) return one
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return few
  return many
}
