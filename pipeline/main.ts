import { checkContent } from './check-content.ts'
import { describeProblem } from './problem.ts'

const problems = await checkContent('content')

for (const problem of problems) console.error(describeProblem(problem))

if (problems.length > 0) process.exitCode = 1
else console.log('The content is correct.')
