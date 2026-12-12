-- CampusLearn schema for SQL Server 2019+.
-- Column names match the application's field names, so the data layer needs no mapping.
-- Business rules that the database can enforce are constraints here, not just application code.

CREATE TABLE [users] (
    [id]            INT IDENTITY(1,1) CONSTRAINT PK_users PRIMARY KEY,
    [email]         NVARCHAR(160) NOT NULL CONSTRAINT UQ_users_email UNIQUE,
    [passwordHash]  NVARCHAR(100) NOT NULL,
    [role]          NVARCHAR(20)  NOT NULL CONSTRAINT CK_users_role CHECK ([role] IN ('student', 'lecturer', 'admin')),
    [title]         NVARCHAR(20)  NULL,
    [firstName]     NVARCHAR(80)  NOT NULL,
    [lastName]      NVARCHAR(80)  NOT NULL,
    [department]    NVARCHAR(100) NULL,
    [bio]           NVARCHAR(600) NULL,
    [studentNumber] NVARCHAR(30)  NULL,
    [active]        BIT NOT NULL CONSTRAINT DF_users_active DEFAULT 1,
    [createdAt]     DATETIME2(3) NOT NULL,
    [lastLoginAt]   DATETIME2(3) NULL
);
GO
CREATE UNIQUE INDEX UQ_users_studentNumber ON [users] ([studentNumber]) WHERE [studentNumber] IS NOT NULL;
GO

CREATE TABLE [courses] (
    [id]            INT IDENTITY(1,1) CONSTRAINT PK_courses PRIMARY KEY,
    [code]          NVARCHAR(20)  NOT NULL CONSTRAINT UQ_courses_code UNIQUE,
    [title]         NVARCHAR(160) NOT NULL,
    [summary]       NVARCHAR(300) NULL,
    [description]   NVARCHAR(MAX) NULL,
    [department]    NVARCHAR(100) NOT NULL,
    [credits]       INT NOT NULL CONSTRAINT CK_courses_credits CHECK ([credits] BETWEEN 1 AND 60),
    [level]         NVARCHAR(20)  NOT NULL CONSTRAINT CK_courses_level CHECK ([level] IN ('Undergraduate', 'Honours', 'Postgraduate')),
    [term]          NVARCHAR(40)  NULL,
    [capacity]      INT NULL CONSTRAINT CK_courses_capacity CHECK ([capacity] > 0),
    [startDate]     DATETIME2(3) NULL,
    [endDate]       DATETIME2(3) NULL,
    [schedule]      NVARCHAR(120) NULL,
    [location]      NVARCHAR(120) NULL,
    [enrolmentOpen] BIT NOT NULL CONSTRAINT DF_courses_open DEFAULT 1,
    [lecturerId]    INT NULL CONSTRAINT FK_courses_lecturer REFERENCES [users] ([id]),
    [status]        NVARCHAR(20) NOT NULL CONSTRAINT CK_courses_status CHECK ([status] IN ('draft', 'published', 'archived')),
    [createdAt]     DATETIME2(3) NOT NULL,
    CONSTRAINT CK_courses_dates CHECK ([endDate] IS NULL OR [startDate] IS NULL OR [endDate] >= [startDate])
);
GO

CREATE TABLE [enrolments] (
    [id]         INT IDENTITY(1,1) CONSTRAINT PK_enrolments PRIMARY KEY,
    [courseId]   INT NOT NULL CONSTRAINT FK_enrolments_course REFERENCES [courses] ([id]),
    [userId]     INT NOT NULL CONSTRAINT FK_enrolments_user REFERENCES [users] ([id]),
    [status]     NVARCHAR(20) NOT NULL CONSTRAINT CK_enrolments_status CHECK ([status] IN ('active', 'dropped', 'completed')),
    [enrolledAt] DATETIME2(3) NOT NULL,
    CONSTRAINT UQ_enrolments UNIQUE ([courseId], [userId])
);
GO

CREATE TABLE [modules] (
    [id]        INT IDENTITY(1,1) CONSTRAINT PK_modules PRIMARY KEY,
    [courseId]  INT NOT NULL CONSTRAINT FK_modules_course REFERENCES [courses] ([id]),
    [title]     NVARCHAR(160) NOT NULL,
    [summary]   NVARCHAR(600) NULL,
    [position]  INT NOT NULL,
    [published] BIT NOT NULL,
    [unlockAt]  DATETIME2(3) NULL
);
GO

CREATE TABLE [lessons] (
    [id]          INT IDENTITY(1,1) CONSTRAINT PK_lessons PRIMARY KEY,
    [courseId]    INT NOT NULL CONSTRAINT FK_lessons_course REFERENCES [courses] ([id]),
    [moduleId]    INT NOT NULL CONSTRAINT FK_lessons_module REFERENCES [modules] ([id]),
    [title]       NVARCHAR(160) NOT NULL,
    [kind]        NVARCHAR(20)  NOT NULL CONSTRAINT CK_lessons_kind CHECK ([kind] IN ('reading', 'video', 'lab')),
    [content]     NVARCHAR(MAX) NOT NULL,
    [videoUrl]    NVARCHAR(500) NULL,
    [durationMin] INT NOT NULL,
    [resources]   NVARCHAR(MAX) NULL CONSTRAINT CK_lessons_resources CHECK ([resources] IS NULL OR ISJSON([resources]) = 1),
    [position]    INT NOT NULL,
    [published]   BIT NOT NULL
);
GO

CREATE TABLE [lessonProgress] (
    [id]          INT IDENTITY(1,1) CONSTRAINT PK_lessonProgress PRIMARY KEY,
    [lessonId]    INT NOT NULL CONSTRAINT FK_progress_lesson REFERENCES [lessons] ([id]),
    [userId]      INT NOT NULL CONSTRAINT FK_progress_user REFERENCES [users] ([id]),
    [courseId]    INT NOT NULL CONSTRAINT FK_progress_course REFERENCES [courses] ([id]),
    [completedAt] DATETIME2(3) NOT NULL,
    CONSTRAINT UQ_lessonProgress UNIQUE ([lessonId], [userId])
);
GO

CREATE TABLE [announcements] (
    [id]        INT IDENTITY(1,1) CONSTRAINT PK_announcements PRIMARY KEY,
    [courseId]  INT NULL CONSTRAINT FK_announcements_course REFERENCES [courses] ([id]),
    [authorId]  INT NOT NULL CONSTRAINT FK_announcements_author REFERENCES [users] ([id]),
    [title]     NVARCHAR(160) NOT NULL,
    [body]      NVARCHAR(MAX) NOT NULL,
    [pinned]    BIT NOT NULL,
    [createdAt] DATETIME2(3) NOT NULL
);
GO

CREATE TABLE [threads] (
    [id]             INT IDENTITY(1,1) CONSTRAINT PK_threads PRIMARY KEY,
    [courseId]       INT NOT NULL CONSTRAINT FK_threads_course REFERENCES [courses] ([id]),
    [authorId]       INT NOT NULL CONSTRAINT FK_threads_author REFERENCES [users] ([id]),
    [title]          NVARCHAR(160) NOT NULL,
    [body]           NVARCHAR(MAX) NOT NULL,
    [pinned]         BIT NOT NULL,
    [locked]         BIT NOT NULL,
    [createdAt]      DATETIME2(3) NOT NULL,
    [lastActivityAt] DATETIME2(3) NOT NULL
);
GO

CREATE TABLE [posts] (
    [id]        INT IDENTITY(1,1) CONSTRAINT PK_posts PRIMARY KEY,
    [threadId]  INT NOT NULL CONSTRAINT FK_posts_thread REFERENCES [threads] ([id]),
    [authorId]  INT NOT NULL CONSTRAINT FK_posts_author REFERENCES [users] ([id]),
    [body]      NVARCHAR(MAX) NOT NULL,
    [createdAt] DATETIME2(3) NOT NULL,
    [editedAt]  DATETIME2(3) NULL,
    [isAnswer]  BIT NOT NULL
);
GO

CREATE TABLE [assignments] (
    [id]                INT IDENTITY(1,1) CONSTRAINT PK_assignments PRIMARY KEY,
    [courseId]          INT NOT NULL CONSTRAINT FK_assignments_course REFERENCES [courses] ([id]),
    [moduleId]          INT NULL CONSTRAINT FK_assignments_module REFERENCES [modules] ([id]),
    [title]             NVARCHAR(160) NOT NULL,
    [instructions]      NVARCHAR(MAX) NOT NULL,
    [dueAt]             DATETIME2(3) NOT NULL,
    [points]            INT NOT NULL CONSTRAINT CK_assignments_points CHECK ([points] > 0),
    [weight]            DECIMAL(5,2) NOT NULL CONSTRAINT CK_assignments_weight CHECK ([weight] BETWEEN 0 AND 100),
    [submissionType]    NVARCHAR(10) NOT NULL CONSTRAINT CK_assignments_type CHECK ([submissionType] IN ('text', 'file', 'both')),
    [allowLate]         BIT NOT NULL,
    [latePenaltyPerDay] DECIMAL(5,2) NOT NULL CONSTRAINT CK_assignments_penalty CHECK ([latePenaltyPerDay] BETWEEN 0 AND 100),
    [published]         BIT NOT NULL,
    [createdAt]         DATETIME2(3) NOT NULL
);
GO

CREATE TABLE [submissions] (
    [id]           INT IDENTITY(1,1) CONSTRAINT PK_submissions PRIMARY KEY,
    [assignmentId] INT NOT NULL CONSTRAINT FK_submissions_assignment REFERENCES [assignments] ([id]),
    [courseId]     INT NOT NULL CONSTRAINT FK_submissions_course REFERENCES [courses] ([id]),
    [userId]       INT NOT NULL CONSTRAINT FK_submissions_user REFERENCES [users] ([id]),
    [attempt]      INT NOT NULL,
    [text]         NVARCHAR(MAX) NULL,
    [files]        NVARCHAR(MAX) NULL CONSTRAINT CK_submissions_files CHECK ([files] IS NULL OR ISJSON([files]) = 1),
    [submittedAt]  DATETIME2(3) NOT NULL,
    [late]         BIT NOT NULL,
    [status]       NVARCHAR(20) NOT NULL CONSTRAINT CK_submissions_status CHECK ([status] IN ('submitted', 'graded')),
    [rawScore]     DECIMAL(8,2) NULL,
    [score]        DECIMAL(8,2) NULL,
    [feedback]     NVARCHAR(MAX) NULL,
    [gradedAt]     DATETIME2(3) NULL,
    [gradedBy]     INT NULL CONSTRAINT FK_submissions_grader REFERENCES [users] ([id]),
    CONSTRAINT UQ_submissions UNIQUE ([assignmentId], [userId]),
    CONSTRAINT CK_submissions_graded CHECK ([status] <> 'graded' OR [score] IS NOT NULL)
);
GO

CREATE TABLE [quizzes] (
    [id]               INT IDENTITY(1,1) CONSTRAINT PK_quizzes PRIMARY KEY,
    [courseId]         INT NOT NULL CONSTRAINT FK_quizzes_course REFERENCES [courses] ([id]),
    [moduleId]         INT NULL CONSTRAINT FK_quizzes_module REFERENCES [modules] ([id]),
    [title]            NVARCHAR(160) NOT NULL,
    [description]      NVARCHAR(MAX) NULL,
    [kind]             NVARCHAR(10) NOT NULL CONSTRAINT CK_quizzes_kind CHECK ([kind] IN ('quiz', 'test', 'exam')),
    [timeLimitMin]     INT NULL CONSTRAINT CK_quizzes_time CHECK ([timeLimitMin] > 0),
    [attemptsAllowed]  INT NOT NULL CONSTRAINT CK_quizzes_attempts CHECK ([attemptsAllowed] BETWEEN 1 AND 20),
    [opensAt]          DATETIME2(3) NULL,
    [closesAt]         DATETIME2(3) NULL,
    [shuffleQuestions] BIT NOT NULL,
    [showAnswers]      NVARCHAR(20) NOT NULL CONSTRAINT CK_quizzes_show CHECK ([showAnswers] IN ('immediately', 'after_close', 'never')),
    [weight]           DECIMAL(5,2) NOT NULL,
    [passMark]         INT NOT NULL,
    [published]        BIT NOT NULL,
    [createdAt]        DATETIME2(3) NOT NULL,
    CONSTRAINT CK_quizzes_window CHECK ([opensAt] IS NULL OR [closesAt] IS NULL OR [closesAt] > [opensAt])
);
GO

CREATE TABLE [questions] (
    [id]          INT IDENTITY(1,1) CONSTRAINT PK_questions PRIMARY KEY,
    [quizId]      INT NOT NULL CONSTRAINT FK_questions_quiz REFERENCES [quizzes] ([id]),
    [position]    INT NOT NULL,
    [type]        NVARCHAR(12) NOT NULL CONSTRAINT CK_questions_type CHECK ([type] IN ('single', 'multiple', 'truefalse', 'short', 'numeric', 'essay')),
    [prompt]      NVARCHAR(MAX) NOT NULL,
    [options]     NVARCHAR(MAX) NULL CONSTRAINT CK_questions_options CHECK ([options] IS NULL OR ISJSON([options]) = 1),
    [answer]      NVARCHAR(MAX) NULL,
    [points]      DECIMAL(6,2) NOT NULL CONSTRAINT CK_questions_points CHECK ([points] > 0),
    [explanation] NVARCHAR(2000) NULL
);
GO

CREATE TABLE [attempts] (
    [id]            INT IDENTITY(1,1) CONSTRAINT PK_attempts PRIMARY KEY,
    [quizId]        INT NOT NULL CONSTRAINT FK_attempts_quiz REFERENCES [quizzes] ([id]),
    [userId]        INT NOT NULL CONSTRAINT FK_attempts_user REFERENCES [users] ([id]),
    [courseId]      INT NOT NULL CONSTRAINT FK_attempts_course REFERENCES [courses] ([id]),
    [startedAt]     DATETIME2(3) NOT NULL,
    [deadlineAt]    DATETIME2(3) NOT NULL,
    [submittedAt]   DATETIME2(3) NULL,
    [answers]       NVARCHAR(MAX) NULL,
    [questionOrder] NVARCHAR(MAX) NOT NULL,
    [score]         DECIMAL(8,2) NULL,
    [maxScore]      DECIMAL(8,2) NOT NULL,
    [marks]         NVARCHAR(MAX) NULL,
    [needsMarking]  BIT NOT NULL,
    CONSTRAINT CK_attempts_deadline CHECK ([deadlineAt] > [startedAt])
);
GO

CREATE TABLE [auditLog] (
    [id]       INT IDENTITY(1,1) CONSTRAINT PK_auditLog PRIMARY KEY,
    [userId]   INT NULL CONSTRAINT FK_audit_user REFERENCES [users] ([id]),
    [action]   NVARCHAR(40) NOT NULL,
    [entity]   NVARCHAR(40) NOT NULL,
    [entityId] INT NULL,
    [detail]   NVARCHAR(400) NULL,
    [at]       DATETIME2(3) NOT NULL
);
GO

-- Indexes for the foreign keys and the lookups the application makes most.
CREATE INDEX IX_courses_lecturer      ON [courses] ([lecturerId]);
CREATE INDEX IX_enrolments_user       ON [enrolments] ([userId], [status]);
CREATE INDEX IX_modules_course        ON [modules] ([courseId], [position]);
CREATE INDEX IX_lessons_module        ON [lessons] ([moduleId], [position]);
CREATE INDEX IX_lessons_course        ON [lessons] ([courseId]);
CREATE INDEX IX_progress_course_user  ON [lessonProgress] ([courseId], [userId]);
CREATE INDEX IX_announcements_course  ON [announcements] ([courseId]);
CREATE INDEX IX_threads_course        ON [threads] ([courseId]);
CREATE INDEX IX_posts_thread          ON [posts] ([threadId]);
CREATE INDEX IX_assignments_course    ON [assignments] ([courseId]);
CREATE INDEX IX_submissions_course    ON [submissions] ([courseId], [userId]);
CREATE INDEX IX_quizzes_course        ON [quizzes] ([courseId]);
CREATE INDEX IX_questions_quiz        ON [questions] ([quizId], [position]);
CREATE INDEX IX_attempts_quiz_user    ON [attempts] ([quizId], [userId]);
CREATE INDEX IX_attempts_course       ON [attempts] ([courseId]);
GO
