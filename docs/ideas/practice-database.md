# Practice database

The learner gets a separate database for free practice, and the browser saves it. The lessons do not need this.

- **Benefit:** the learner can create tables and keep them for later visits.
- **Cost:** the site must prevent two tabs that [overwrite the changes of each other](https://pglite.dev/docs/multi-tab-worker). It must also handle saved databases after a PostgreSQL version change.
- **Recommendation:** do not include it in the first version.
