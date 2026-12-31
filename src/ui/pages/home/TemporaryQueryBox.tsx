// Temporary: the lesson page replaces this file. Before you delete it, read the
// notes for the lesson page in docs/plans/README.md. They tell what to do with its tests.
import { useEffect, useState, type FormEvent } from 'react'
import { QUERY_TIMEOUT_SECONDS } from '../../../config'
import { startEngine, type Engine, type RunResult } from '../../../engine/engine'
import { getSampleDatabase } from '../../sample-databases'

/** A very large table can block the page. */
const MAX_ROWS = 100

interface StartedEngine {
  engine: Engine
  seconds: number
}

// React runs effects two times in development, and the learner can leave this page and return.
// This variable makes sure that the site starts only one engine.
let start: Promise<StartedEngine> | undefined

function getEngine(): Promise<StartedEngine> {
  const startTime = performance.now()
  start ??= startEngine(getSampleDatabase('university'), [], QUERY_TIMEOUT_SECONDS * 1000).then((engine) => ({
    engine,
    seconds: (performance.now() - startTime) / 1000,
  }))
  return start
}

export function TemporaryQueryBox() {
  const [started, setStarted] = useState<StartedEngine>()
  const [startFailed, setStartFailed] = useState(false)
  const [running, setRunning] = useState(false)
  const [sql, setSql] = useState('')
  const [result, setResult] = useState<RunResult>()

  function showStartError(error: unknown) {
    console.error(error)
    setStartFailed(true)
  }

  useEffect(() => {
    getEngine().then(setStarted, showStartError)
  }, [])

  async function run(event: FormEvent) {
    event.preventDefault()
    if (!started) return
    setRunning(true)
    try {
      setResult(await started.engine.run(sql))
    } catch (error) {
      showStartError(error)
    } finally {
      setRunning(false)
    }
  }

  if (startFailed) return <p role="alert">The database did not start. Reload the page to try again.</p>

  return (
    <form onSubmit={run}>
      <p>{started ? `The database started in ${started.seconds.toFixed(1)} seconds.` : 'The database starts…'}</p>
      <label htmlFor="sql">SQL</label>
      <br />
      <textarea id="sql" rows={6} cols={80} value={sql} onChange={(event) => setSql(event.target.value)} />
      <br />
      <button disabled={!started || running}>Run</button>
      {running ? <p>The query runs…</p> : result && <Result result={result} />}
    </form>
  )
}

function Result({ result }: { result: RunResult }) {
  switch (result.status) {
    case 'no-sql':
      return <p>Write a query first.</p>
    case 'no-rows':
      return <p>The SQL ran and returned no rows.</p>
    case 'sql-error':
      return (
        <p role="alert">
          {result.message}
          {result.position !== undefined && ` (character ${result.position})`}
          {result.hint && <><br />{result.hint}</>}
        </p>
      )
    case 'restarted':
      return (
        <p role="alert">
          {result.reason === 'time-limit'
            ? `The query ran for longer than ${QUERY_TIMEOUT_SECONDS} seconds.`
            : 'The database had an unexpected error.'}{' '}
          The database restarted, and your changes are lost.
        </p>
      )
    case 'rows':
      return (
        <>
          <p>
            Rows: {result.rows.length}
            {result.rows.length > MAX_ROWS && `. The table shows the first ${MAX_ROWS}.`}
          </p>
          <table>
            <thead>
              <tr>{result.columns.map((column, index) => <th key={index}>{column}</th>)}</tr>
            </thead>
            <tbody>
              {result.rows.slice(0, MAX_ROWS).map((row, index) => (
                <tr key={index}>{row.map((value, column) => <td key={column}>{value ?? 'NULL'}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </>
      )
  }
}
