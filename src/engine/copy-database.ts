import { PGlite, type PGliteInterface, type PGliteOptions } from '@electric-sql/pglite'

/** The files that PGlite downloads itself if we do not supply them. */
export type EngineFiles = Pick<PGliteOptions, 'pgliteWasmModule' | 'initdbWasmModule' | 'fsBundle'>

/** Saves the current state of a database. Later changes to the database do not change the snapshot. */
export function saveSnapshot(db: PGliteInterface): Promise<Blob> {
  return db.dumpDataDir('none')
}

/**
 * Creates a separate database from a snapshot.
 * Do not use `clone()` of PGlite. It downloads a file again, and never settles if the download fails.
 */
export function createCopy(snapshot: Blob, files: EngineFiles = {}): Promise<PGlite> {
  return PGlite.create({ ...files, loadDataDir: snapshot })
}
