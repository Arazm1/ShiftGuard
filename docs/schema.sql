-- ShiftGuard: database schema for a real system.
-- The demo doesn't use this or any SQL database;

CREATE TABLE AREA
(
  area_id INT NOT NULL,
  name VARCHAR(50) NOT NULL,
  PRIMARY KEY (area_id)
);

CREATE TABLE AREA_TRAVEL
(
  from_area_id INT NOT NULL,
  to_area_id INT NOT NULL,
  minutes INT NOT NULL,
  PRIMARY KEY (from_area_id, to_area_id),
  FOREIGN KEY (from_area_id) REFERENCES AREA(area_id),
  FOREIGN KEY (to_area_id) REFERENCES AREA(area_id)
);

CREATE TABLE JOB_TYPE
(
  job_type_id INT NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(50) NOT NULL,
  PRIMARY KEY (job_type_id)
);

CREATE TABLE EMPLOYEE
(
  employee_id INT NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  phone_number VARCHAR(20),
  email VARCHAR(100),
  weekly_max_hours DECIMAL(4,1) NOT NULL,
  home_area_id INT NOT NULL,
  PRIMARY KEY (employee_id),
  FOREIGN KEY (home_area_id) REFERENCES AREA(area_id)
);

CREATE TABLE EMPLOYEE_SKILL
(
  employee_id INT NOT NULL,
  job_type_id INT NOT NULL,
  PRIMARY KEY (employee_id, job_type_id),
  FOREIGN KEY (employee_id) REFERENCES EMPLOYEE(employee_id),
  FOREIGN KEY (job_type_id) REFERENCES JOB_TYPE(job_type_id)
);

CREATE TABLE AVAILABILITY
(
  availability_id INT NOT NULL,
  employee_id INT NOT NULL,
  work_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  PRIMARY KEY (availability_id),
  FOREIGN KEY (employee_id) REFERENCES EMPLOYEE(employee_id)
);

CREATE TABLE ABSENCE
(
  absence_id INT NOT NULL,
  employee_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason VARCHAR(20) NOT NULL,       -- sick, holiday, ...
  reported_at TIMESTAMP NOT NULL,
  PRIMARY KEY (absence_id),
  FOREIGN KEY (employee_id) REFERENCES EMPLOYEE(employee_id)
);

CREATE TABLE CUSTOMER
(
  customer_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  address VARCHAR(200) NOT NULL,
  area_id INT NOT NULL,
  PRIMARY KEY (customer_id),
  FOREIGN KEY (area_id) REFERENCES AREA(area_id)
);

CREATE TABLE SHIFT
(
  shift_id INT NOT NULL,
  work_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  original_start_time TIME,          -- NULL = time not changed
  status VARCHAR(20) NOT NULL,       -- planned, uncovered, moved, done
  employee_id INT,                   -- NULL = uncovered
  customer_id INT NOT NULL,
  job_type_id INT NOT NULL,
  PRIMARY KEY (shift_id),
  FOREIGN KEY (employee_id) REFERENCES EMPLOYEE(employee_id),
  FOREIGN KEY (customer_id) REFERENCES CUSTOMER(customer_id),
  FOREIGN KEY (job_type_id) REFERENCES JOB_TYPE(job_type_id)
);

CREATE TABLE CUSTOMER_NOTICE
(
  notice_id INT NOT NULL,
  shift_id INT NOT NULL,
  proposed_date DATE NOT NULL,
  proposed_start TIME NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL,
  PRIMARY KEY (notice_id),
  FOREIGN KEY (shift_id) REFERENCES SHIFT(shift_id)
);

CREATE TABLE EVENT_LOG
(
  event_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL,
  event_type VARCHAR(30) NOT NULL,   -- absence, assign, reschedule, move
  description TEXT NOT NULL,
  shift_id INT,
  employee_id INT,
  PRIMARY KEY (event_id),
  FOREIGN KEY (shift_id) REFERENCES SHIFT(shift_id),
  FOREIGN KEY (employee_id) REFERENCES EMPLOYEE(employee_id)
);