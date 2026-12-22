import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import { orderingOptions } from '../lib/catalogParams'

const SEARCH_DELAY = 300

export default function Filters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const searchTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(searchTimer.current), [])

  function update(name: string, value: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(name, value)
        else next.delete(name)
        // Смена условия поиска всегда возвращает на первую страницу.
        next.delete('page')
        return next
      },
      // Ввод букв не засоряет историю браузера.
      { replace: name === 'q' },
    )
  }

  // Задержка живёт в обработчике, а не в эффекте: реакция на действие пользователя —
  // это обработчик, а эффект нужен для синхронизации с внешним миром.
  function handleSearch(value: string) {
    setQuery(value)
    window.clearTimeout(searchTimer.current)
    searchTimer.current = window.setTimeout(() => update('q', value.trim()), SEARCH_DELAY)
  }

  return (
    <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
      <label>
        Поиск
        <input type="search" value={query} onChange={(event) => handleSearch(event.target.value)} />
      </label>
      <label>
        Цена от
        <input
          type="number"
          min={0}
          defaultValue={searchParams.get('price_min') ?? ''}
          onBlur={(event) => update('price_min', event.target.value)}
        />
      </label>
      <label>
        до
        <input
          type="number"
          min={0}
          defaultValue={searchParams.get('price_max') ?? ''}
          onBlur={(event) => update('price_max', event.target.value)}
        />
      </label>
      <label className="inline">
        <input
          type="checkbox"
          checked={searchParams.get('in_stock') === 'true'}
          onChange={(event) => update('in_stock', event.target.checked ? 'true' : '')}
        />
        В наличии
      </label>
      <label className="inline">
        <input
          type="checkbox"
          checked={searchParams.get('on_sale') === 'true'}
          onChange={(event) => update('on_sale', event.target.checked ? 'true' : '')}
        />
        Со скидкой
      </label>
      <label>
        Сортировка
        <select
          value={searchParams.get('ordering') ?? ''}
          onChange={(event) => update('ordering', event.target.value)}
        >
          {orderingOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </form>
  )
}
