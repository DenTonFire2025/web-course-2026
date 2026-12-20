import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TodoForm from '../components/TodoForm'

describe('TodoForm', () => {
  it('рендерится: есть поле ввода, выбор статуса и кнопка «Добавить»', () => {
    render(<TodoForm onAdd={() => {}} />)
    expect(screen.getByPlaceholderText('Новая задача')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Статус задачи' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument()
  })

  it('ввод текста + клик «Добавить» вызывает onAdd с текстом и статусом, поле очищается', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn() // «шпион»: запоминает, с какими аргументами его вызвали
    render(<TodoForm onAdd={onAdd} />)

    const input = screen.getByPlaceholderText('Новая задача')
    await user.type(input, '  Сделать лабу  ')
    await user.click(screen.getByRole('button', { name: 'Добавить' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith('Сделать лабу', false) // пробелы по краям обрезаны
    expect(input).toHaveValue('')
  })

  it('добавление уже выполненной задачи и отправка по Enter', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoForm onAdd={onAdd} />)

    await user.selectOptions(screen.getByRole('combobox', { name: 'Статус задачи' }), 'done')
    await user.type(screen.getByPlaceholderText('Новая задача'), 'Купить хлеб{Enter}')

    expect(onAdd).toHaveBeenCalledWith('Купить хлеб', true)
  })

  it('пустой ввод: onAdd не вызывается, показывается ошибка', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoForm onAdd={onAdd} />)

    await user.type(screen.getByPlaceholderText('Новая задача'), '   ')
    await user.click(screen.getByRole('button', { name: 'Добавить' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Введите текст задачи')
  })
})
