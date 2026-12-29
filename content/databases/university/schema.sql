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
