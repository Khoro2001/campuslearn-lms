-- =============================================
-- CampusLearn Complete Database Schema
-- =============================================
-- File: 01-complete-schema.sql
-- Description: Creates all tables for CampusLearn platform with sample data
-- =============================================

USE [CampusLearnDB]
GO

-- =============================================
-- Drop existing tables if they exist
-- =============================================
IF OBJECT_ID('[dbo].[Enrollments]', 'U') IS NOT NULL
    DROP TABLE [dbo].[Enrollments]
GO

IF OBJECT_ID('[dbo].[Topics]', 'U') IS NOT NULL
    DROP TABLE [dbo].[Topics]
GO

IF OBJECT_ID('[dbo].[Courses]', 'U') IS NOT NULL
    DROP TABLE [dbo].[Courses]
GO

IF OBJECT_ID('[dbo].[Users]', 'U') IS NOT NULL
    DROP TABLE [dbo].[Users]
GO

-- =============================================
-- Users Table
-- Stores user information for all roles (Student, Lecturer, Admin)
-- =============================================
CREATE TABLE [dbo].[Users] (
    [Id] INT IDENTITY(1,1) PRIMARY KEY,
    [Email] NVARCHAR(255) NOT NULL UNIQUE,
    [PasswordHash] NVARCHAR(255) NOT NULL,
    [Role] NVARCHAR(50) NOT NULL CHECK ([Role] IN ('Student', 'Lecturer', 'Admin')),
    [FirstName] NVARCHAR(100) NOT NULL,
    [LastName] NVARCHAR(100) NOT NULL,
    [StudentId] NVARCHAR(50) NULL, -- For students
    [Department] NVARCHAR(100) NULL,
    [Bio] NVARCHAR(MAX) NULL,
    [ProfileImage] NVARCHAR(255) NULL,
    [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
    [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
    [IsActive] BIT NOT NULL DEFAULT 1
);
GO

-- Create indexes for Users table
CREATE INDEX [IX_Users_Email] ON [dbo].[Users] ([Email]);
CREATE INDEX [IX_Users_Role] ON [dbo].[Users] ([Role]);
CREATE INDEX [IX_Users_StudentId] ON [dbo].[Users] ([StudentId]);
GO

-- =============================================
-- Courses Table
-- Stores course information with reference to the lecturer
-- =============================================
CREATE TABLE [dbo].[Courses] (
    [Id] INT IDENTITY(1,1) PRIMARY KEY,
    [Title] NVARCHAR(255) NOT NULL,
    [Description] NVARCHAR(MAX) NULL,
    [CourseCode] NVARCHAR(50) NOT NULL UNIQUE,
    [LecturerId] INT NOT NULL,
    [Department] NVARCHAR(100) NOT NULL,
    [Credits] INT NOT NULL DEFAULT 3,
    [Level] NVARCHAR(50) NOT NULL DEFAULT 'Undergraduate' CHECK ([Level] IN ('Undergraduate', 'Graduate', 'PhD')),
    [MaxStudents] INT NULL,
    [StartDate] DATETIME NOT NULL,
    [EndDate] DATETIME NOT NULL,
    [Schedule] NVARCHAR(255) NULL, -- e.g., "Mon, Wed, Fri 10:00-11:30"
    [Location] NVARCHAR(100) NULL,
    [Syllabus] NVARCHAR(MAX) NULL,
    [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
    [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
    [IsActive] BIT NOT NULL DEFAULT 1,
    CONSTRAINT [FK_Courses_Users] FOREIGN KEY ([LecturerId]) REFERENCES [dbo].[Users]([Id])
);
GO

-- Create indexes for Courses table
CREATE INDEX [IX_Courses_LecturerId] ON [dbo].[Courses] ([LecturerId]);
CREATE INDEX [IX_Courses_CourseCode] ON [dbo].[Courses] ([CourseCode]);
CREATE INDEX [IX_Courses_Department] ON [dbo].[Courses] ([Department]);
GO

-- =============================================
-- Topics Table
-- Stores course topics/lessons within each course
-- =============================================
CREATE TABLE [dbo].[Topics] (
    [Id] INT IDENTITY(1,1) PRIMARY KEY,
    [CourseId] INT NOT NULL,
    [Title] NVARCHAR(255) NOT NULL,
    [Content] NVARCHAR(MAX) NULL,
    [TopicType] NVARCHAR(50) NOT NULL DEFAULT 'Lesson' CHECK ([TopicType] IN ('Lesson', 'Assignment', 'Quiz', 'Resource', 'Project')),
    [OrderIndex] INT NOT NULL DEFAULT 0,
    [IsPublished] BIT NOT NULL DEFAULT 1,
    [DueDate] DATETIME NULL, -- For assignments and quizzes
    [TotalPoints] INT NULL, -- For assignments and quizzes
    [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
    [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
    [IsActive] BIT NOT NULL DEFAULT 1,
    CONSTRAINT [FK_Topics_Courses] FOREIGN KEY ([CourseId]) REFERENCES [dbo].[Courses]([Id]) ON DELETE CASCADE
);
GO

-- Create indexes for Topics table
CREATE INDEX [IX_Topics_CourseId] ON [dbo].[Topics] ([CourseId]);
CREATE INDEX [IX_Topics_TopicType] ON [dbo].[Topics] ([TopicType]);
CREATE INDEX [IX_Topics_OrderIndex] ON [dbo].[Topics] ([CourseId], [OrderIndex]);
GO

-- =============================================
-- Enrollments Table
-- Stores student enrollments in courses
-- =============================================
CREATE TABLE [dbo].[Enrollments] (
    [Id] INT IDENTITY(1,1) PRIMARY KEY,
    [StudentId] INT NOT NULL,
    [CourseId] INT NOT NULL,
    [EnrollmentDate] DATETIME NOT NULL DEFAULT GETDATE(),
    [Status] NVARCHAR(50) NOT NULL DEFAULT 'Active' CHECK ([Status] IN ('Active', 'Completed', 'Dropped', 'Withdrawn')),
    [FinalGrade] DECIMAL(5,2) NULL, -- Final grade for the course
    [LetterGrade] NVARCHAR(2) NULL, -- A, B, C, D, F
    [Attendance] DECIMAL(5,2) NULL DEFAULT 0.0, -- Attendance percentage
    [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
    [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [UQ_Enrollments_StudentCourse] UNIQUE ([StudentId], [CourseId]),
    CONSTRAINT [FK_Enrollments_Students] FOREIGN KEY ([StudentId]) REFERENCES [dbo].[Users]([Id]),
    CONSTRAINT [FK_Enrollments_Courses] FOREIGN KEY ([CourseId]) REFERENCES [dbo].[Courses]([Id])
);
GO

-- Create indexes for Enrollments table
CREATE INDEX [IX_Enrollments_StudentId] ON [dbo].[Enrollments] ([StudentId]);
CREATE INDEX [IX_Enrollments_CourseId] ON [dbo].[Enrollments] ([CourseId]);
CREATE INDEX [IX_Enrollments_Status] ON [dbo].[Enrollments] ([Status]);
GO

PRINT 'Database schema created successfully!';
GO

-- =============================================
-- Insert Sample Data
-- =============================================

-- Insert Admin user
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'admin@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [Bio], [Department])
    VALUES ('admin@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'System', 'Administrator', 'CampusLearn System Administrator', 'IT Department');
END
GO

-- Insert Lecturers
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'dr.smith@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [Bio], [Department])
    VALUES ('dr.smith@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Lecturer', 'John', 'Smith', 'PhD in Computer Science, specializing in Artificial Intelligence and Machine Learning. 15 years of teaching experience.', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'dr.johnson@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [Bio], [Department])
    VALUES ('dr.johnson@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Lecturer', 'Sarah', 'Johnson', 'PhD in Software Engineering, expert in web development and software architecture. Published author of several programming textbooks.', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'dr.williams@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [Bio], [Department])
    VALUES ('dr.williams@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Lecturer', 'Michael', 'Williams', 'PhD in Data Science, specializing in big data analytics and database systems. Industry experience with Fortune 500 companies.', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'dr.brown@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [Bio], [Department])
    VALUES ('dr.brown@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Lecturer', 'Emily', 'Brown', 'PhD in Cybersecurity, expert in network security and ethical hacking. Certified CISSP and CEH instructor.', 'Computer Science');
END
GO

-- Insert Students
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'alice.wong@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('alice.wong@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'Alice', 'Wong', 'CS2021001', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'bob.chen@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('bob.chen@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'Bob', 'Chen', 'CS2021002', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'carol.davis@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('carol.davis@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'Carol', 'Davis', 'CS2021003', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'david.miller@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('david.miller@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'David', 'Miller', 'CS2021004', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'emma.garcia@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('emma.garcia@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'Emma', 'Garcia', 'CS2021005', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'frank.taylor@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('frank.taylor@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'Frank', 'Taylor', 'CS2021006', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'grace.lee@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('grace.lee@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'Grace', 'Lee', 'CS2021007', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'henry.wilson@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('henry.wilson@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'Henry', 'Wilson', 'CS2021008', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'ivy.martinez@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('ivy.martinez@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'Ivy', 'Martinez', 'CS2021009', 'Computer Science');
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Email] = 'jack.anderson@campuslearn.com')
BEGIN
    INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [Role], [FirstName], [LastName], [StudentId], [Department])
    VALUES ('jack.anderson@campuslearn.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student', 'Jack', 'Anderson', 'CS2021010', 'Computer Science');
END
GO

PRINT 'Sample users created successfully!';
GO