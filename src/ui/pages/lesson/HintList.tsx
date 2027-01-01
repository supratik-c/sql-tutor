import { useState } from 'react'

interface Props {
  /** HTML. */
  hints: string[]
  solution: string
}

/** Opens one hint at a time. After the last hint, the learner can open the solution. */
export function HintList({ hints, solution }: Props) {
  const [opened, setOpened] = useState(0)

  return (
    <section>
      <h3>Hints</h3>
      <ol>
        {hints.slice(0, opened).map((hint, index) => (
          <li key={index} dangerouslySetInnerHTML={{ __html: hint }} />
        ))}
      </ol>
      {opened > hints.length ? (
        <pre>
          <code>{solution}</code>
        </pre>
      ) : (
        <button data-testid="open-hint" onClick={() => setOpened(opened + 1)}>
          {opened < hints.length ? `Show hint ${opened + 1} of ${hints.length}` : 'Show the solution'}
        </button>
      )}
    </section>
  )
}
