import { useState } from 'react'
import { ROWS_PER_PAGE } from '../../../config'
import styles from './ResultTable.module.css'

interface Props {
  columns: string[]
  rows: (string | null)[][]
}

/** Shows one part of the rows, because a very large table blocks the page. */
export function ResultTable({ columns, rows }: Props) {
  const [start, setStart] = useState(0)
  const end = Math.min(start + ROWS_PER_PAGE, rows.length)

  return (
    <div className={styles.result}>
      <table>
        <thead>
          <tr>
            {/* Two columns can have the same name. */}
            {columns.map((column, index) => (
              <th key={index}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(start, end).map((row, index) => (
            <tr key={start + index}>
              {row.map((value, column) => (
                <td key={column}>{value ?? <em>NULL</em>}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>{rows.length === 0 ? 'The result has no rows.' : `Rows ${start + 1} to ${end} of ${rows.length}`}</p>
      {rows.length > ROWS_PER_PAGE && (
        <div className={styles.pages}>
          <button disabled={start === 0} onClick={() => setStart(start - ROWS_PER_PAGE)}>
            Previous rows
          </button>
          <button data-testid="next-rows" disabled={end === rows.length} onClick={() => setStart(end)}>
            Next rows
          </button>
        </div>
      )}
    </div>
  )
}
