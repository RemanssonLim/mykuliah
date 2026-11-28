-- ============================================================
-- Kuliahku — Skema InnoDB (non-destructif, aman dijalankan ulang)
-- ============================================================
CREATE DATABASE IF NOT EXISTS kuliahku_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE kuliahku_db;

CREATE TABLE IF NOT EXISTS roles (
    id INT UNSIGNED AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(255) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_roles_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS permissions (
    id INT UNSIGNED AUTO_INCREMENT,
    code VARCHAR(100) NOT NULL,
    description VARCHAR(255) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_permissions_code (code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id INT UNSIGNED NOT NULL,
    permission_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    KEY idx_rp_permission (permission_id),
    CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    CONSTRAINT fk_rp_permission FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    role_id INT UNSIGNED NOT NULL,
    nim_or_nidn VARCHAR(40) NULL,
    full_name VARCHAR(150) NOT NULL,
    major VARCHAR(120) NULL,
    class_name VARCHAR(40) NULL,
    semester_code VARCHAR(15) NULL,
    faculty VARCHAR(120) NULL,
    academic_year SMALLINT UNSIGNED NULL,
    birth_place VARCHAR(100) NULL,
    birth_date DATE NULL,
    gender ENUM('male', 'female', 'other') NULL,
    address VARCHAR(255) NULL,
    needs_validation BOOLEAN NOT NULL DEFAULT FALSE,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NULL,
    password_hash VARCHAR(255) NOT NULL,
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    UNIQUE KEY uq_users_nim_or_nidn (nim_or_nidn),
    KEY idx_users_role (role_id),
    KEY idx_users_semester (semester_code),
    KEY idx_users_deleted (deleted_at),
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS academic_categories (
    id INT UNSIGNED AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    is_archive_or_non_prodi BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_categories_name (name),
    KEY idx_categories_deleted (deleted_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS courses (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    category_id INT UNSIGNED NOT NULL,
    lecturer_id BIGINT UNSIGNED NULL,
    course_name VARCHAR(200) NOT NULL,
    semester_code VARCHAR(15) NOT NULL,
    credits TINYINT UNSIGNED NOT NULL DEFAULT 3,
    is_lab BOOLEAN NOT NULL DEFAULT FALSE,
    needs_validation BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_courses_category_name_semester (category_id, course_name, semester_code),
    KEY idx_courses_category (category_id),
    KEY idx_courses_semester (semester_code),
    KEY idx_courses_lecturer (lecturer_id),
    KEY idx_courses_deleted (deleted_at),
    CONSTRAINT fk_courses_category FOREIGN KEY (category_id) REFERENCES academic_categories(id) ON DELETE RESTRICT,
    CONSTRAINT fk_courses_lecturer FOREIGN KEY (lecturer_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_courses_credits CHECK (credits BETWEEN 1 AND 12)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS lab_schedules (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    course_id BIGINT UNSIGNED NOT NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    module_no INT UNSIGNED NOT NULL,
    module_title VARCHAR(180) NOT NULL,
    day_of_week ENUM('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room VARCHAR(100) NOT NULL,
    target_class VARCHAR(40) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    PRIMARY KEY (id),
    KEY idx_schedules_course (course_id),
    KEY idx_schedules_deleted (deleted_at),
    CONSTRAINT fk_schedules_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT fk_schedules_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_schedules_module CHECK (module_no >= 1),
    CONSTRAINT chk_schedules_time CHECK (end_time > start_time)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    course_id BIGINT UNSIGNED NOT NULL,
    lab_schedule_id BIGINT UNSIGNED NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category ENUM('daily_task', 'homework', 'project', 'jobsheet') NOT NULL,
    target_class VARCHAR(40) NULL,
    deadline DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    PRIMARY KEY (id),
    KEY idx_tasks_course (course_id),
    KEY idx_tasks_deadline (deadline),
    KEY idx_tasks_schedule (lab_schedule_id),
    KEY idx_tasks_deleted (deleted_at),
    CONSTRAINT fk_tasks_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT fk_tasks_schedule FOREIGN KEY (lab_schedule_id) REFERENCES lab_schedules(id) ON DELETE SET NULL,
    CONSTRAINT fk_tasks_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS task_attachments (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    task_id BIGINT UNSIGNED NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size_bytes BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_task_attachments_task (task_id),
    CONSTRAINT fk_task_attachments_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS task_submissions (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    task_id BIGINT UNSIGNED NOT NULL,
    student_id BIGINT UNSIGNED NOT NULL,
    status ENUM('not_started', 'in_progress', 'submitted', 'revision_needed', 'completed') NOT NULL DEFAULT 'not_started',
    submission_url VARCHAR(500) NULL,
    file_name VARCHAR(255) NULL,
    file_path VARCHAR(500) NULL,
    file_ext VARCHAR(24) NULL,
    file_size_bytes BIGINT UNSIGNED NULL,
    submitted_at DATETIME NULL,
    score DECIMAL(5,2) NULL,
    feedback TEXT NULL,
    graded_by BIGINT UNSIGNED NULL,
    graded_at DATETIME NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_task_student (task_id, student_id),
    KEY idx_submissions_student (student_id),
    KEY idx_submissions_status (status),
    CONSTRAINT fk_submissions_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_submissions_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_submissions_grader FOREIGN KEY (graded_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_submissions_score CHECK (score IS NULL OR (score >= 0 AND score <= 100))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS announcements_and_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    record_type ENUM('announcement', 'activity_log') NOT NULL,
    user_id BIGINT UNSIGNED NULL,
    course_id BIGINT UNSIGNED NULL,
    target_class VARCHAR(40) NULL,
    title VARCHAR(200) NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_logs_type_created (record_type, created_at),
    KEY idx_logs_user (user_id),
    KEY idx_logs_course (course_id),
    CONSTRAINT fk_logs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_logs_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Migrasi idempoten: dukung semua ekstensi berkas pengumpulan.
ALTER TABLE task_submissions MODIFY COLUMN file_ext VARCHAR(24) NULL;
