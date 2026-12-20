import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TodoItem from '../components/TodoItem'

const todo = { id: 42, text: 'Сделать лабу', completed: false }

describe('TodoItem', () => {
  it('показывает текст задачи и состояние чекбокса', () => {
    const { rerender } = render(<TodoItem todo={todo} onToggle={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('Сделать лабу')).toBeInTheDocument()
    expect(screen.getByRole('checkbox')).not.toBeChecked()

    rerender(<TodoItem todo={{ ...todo, completed: true }} onToggle={() => {}} onDelete={() => {}} />)
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('клик «Удалить» вызывает onDelete с правильным id', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(<TodoItem todo={todo} onToggle={() => {}} onDelete={onDelete} />)

    await user.click(screen.getByRole('button', { name: /Удалить/ }))

    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledWith(42)
  })

  it('клик по чекбоксу вызывает onToggle с id, а onDelete — нет', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    const onDelete = vi.fn()
    render(<TodoItem todo={todo} onToggle={onToggle} onDelete={onDelete} />)

    await user.click(screen.getByRole('checkbox'))

    expect(onToggle).toHaveBeenCalledWith(42)
    expect(onDelete).not.toHaveBeenCalled()
  })
})
