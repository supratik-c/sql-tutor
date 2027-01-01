The tables on this page are small. A real table can have millions of rows, and you rarely want to see all of them. `LIMIT` shows only some of the rows.

## Limit the number of rows

Write `LIMIT` and a number at the end of the query. This query shows the names of 4 students:

```sql
SELECT name FROM student LIMIT 4
```

In these lessons, `LIMIT` is the last part of the query, after `FROM` and the name of the table.

## Ask for more rows than the table has

The `course` table has fewer than 100 rows. This query is still correct, and it shows all the rows:

```sql
SELECT department FROM course LIMIT 100
```

## Which rows do you get?

`LIMIT` does not choose the best rows or the newest rows. If you do not ask for an order, the database can return any rows. Use `LIMIT` alone only to see an example of the data.

A later lesson explains `ORDER BY`, which puts the rows in order.
