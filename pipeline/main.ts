import { checkDatabases } from './check-databases.ts'

const problems = await checkDatabases('content/databases')

for (const { file, message } of problems) console.error(`${file}\n  ${message}\n`)

if (problems.length > 0) process.exitCode = 1
else console.log('The sample databases are correct.')
