A database keeps its data in **tables**. A table has columns and rows, like a sheet in a spreadsheet. Each column has a name and contains one type of information. Each row describes one thing.

The database on this page belongs to a university. In the `student` table, each row is one student. In the `course` table, each row is one course.

## Choose a column

To read data, you write a **query**. This query shows the city of each student:

```sql
SELECT city FROM student
```

The query has two parts:

- `SELECT` names the column that you want to see.
- `FROM` names the table that contains the column.

## Choose all the columns

The symbol `*` means "all the columns". This query shows the complete `student` table:

```sql
SELECT * FROM student
```

## Choose two or more columns

Write a comma between the names of the columns. The result shows the columns in the order that you write them. This query shows the department first, and then the title:

```sql
SELECT department, title FROM course
```

Do not write a comma after the last column.

## Capital letters

Words such as `SELECT` and `FROM` are **keywords**. Many people write keywords in capital letters, because the query is then easier to read. The database also accepts small letters:

```sql
select city from student
```

## Try it

Select **Run** to see the result of a query. You can run as many queries as you want. When you think that your query answers the question, select **Submit**.

Some queries change the data in the tables. If you want the original data again, select **Reset**.
