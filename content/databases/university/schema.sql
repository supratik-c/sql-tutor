-- University sample database.
--
-- Reference date: 2026-09-01, the start of the academic year.
-- student.age is the age on this date. Some ages are intentionally wrong,
-- because a later lesson compares them with date_of_birth. Do not correct them.

CREATE TABLE student (
  id            int  PRIMARY KEY,
  name          text NOT NULL,
  age           int  NOT NULL CHECK (age >= 17),
  date_of_birth date NOT NULL,
  city          text NOT NULL,
  year          int  NOT NULL CHECK (year BETWEEN 1 AND 4)
);

-- Later lessons on groups and text search need these cases in the rows:
-- departments of different sizes, at least one department with only one course,
-- and titles that share a word.
CREATE TABLE course (
  id         int  PRIMARY KEY,
  title      text NOT NULL UNIQUE,
  department text NOT NULL,
  credits    int  NOT NULL CHECK (credits IN (10, 20, 30))
);
