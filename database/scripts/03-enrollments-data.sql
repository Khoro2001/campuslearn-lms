-- =============================================
-- Student Enrollments
-- =============================================

-- Enroll students in CS101 - Introduction to Programming
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 6 AND [CourseId] = 1)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (6, 1, 'Active', 95.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 7 AND [CourseId] = 1)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (7, 1, 'Active', 88.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 8 AND [CourseId] = 1)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (8, 1, 'Active', 92.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 9 AND [CourseId] = 1)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (9, 1, 'Active', 78.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 10 AND [CourseId] = 1)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (10, 1, 'Active', 85.0);
END
GO

-- Enroll students in CS201 - Data Structures and Algorithms
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 6 AND [CourseId] = 2)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (6, 2, 'Active', 90.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 7 AND [CourseId] = 2)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (7, 2, 'Active', 94.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 8 AND [CourseId] = 2)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (8, 2, 'Active', 87.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 11 AND [CourseId] = 2)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (11, 2, 'Active', 91.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 12 AND [CourseId] = 2)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (12, 2, 'Active', 83.0);
END
GO

-- Enroll students in CS202 - Web Development
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 7 AND [CourseId] = 3)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (7, 3, 'Active', 96.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 9 AND [CourseId] = 3)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (9, 3, 'Active', 89.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 10 AND [CourseId] = 3)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (10, 3, 'Active', 93.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 13 AND [CourseId] = 3)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (13, 3, 'Active', 87.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 14 AND [CourseId] = 3)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (14, 3, 'Active', 91.0);
END
GO

-- Enroll students in CS301 - Database Systems
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 8 AND [CourseId] = 4)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (8, 4, 'Active', 88.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 11 AND [CourseId] = 4)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (11, 4, 'Active', 92.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 12 AND [CourseId] = 4)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (12, 4, 'Active', 85.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 13 AND [CourseId] = 4)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (13, 4, 'Active', 90.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 15 AND [CourseId] = 4)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (15, 4, 'Active', 86.0);
END
GO

-- Enroll students in CS401 - Artificial Intelligence
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 6 AND [CourseId] = 5)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (6, 5, 'Active', 94.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 9 AND [CourseId] = 5)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (9, 5, 'Active', 91.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 14 AND [CourseId] = 5)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (14, 5, 'Active', 88.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 15 AND [CourseId] = 5)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (15, 5, 'Active', 93.0);
END
GO

-- Enroll students in CS302 - Cybersecurity Fundamentals
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 10 AND [CourseId] = 6)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (10, 6, 'Active', 89.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 11 AND [CourseId] = 6)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (11, 6, 'Active', 92.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 13 AND [CourseId] = 6)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (13, 6, 'Active', 87.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 15 AND [CourseId] = 6)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (15, 6, 'Active', 90.0);
END
GO

-- Enroll students in CS303 - Software Engineering
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 7 AND [CourseId] = 7)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (7, 7, 'Active', 95.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 8 AND [CourseId] = 7)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (8, 7, 'Active', 91.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 12 AND [CourseId] = 7)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (12, 7, 'Active', 88.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 14 AND [CourseId] = 7)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (14, 7, 'Active', 93.0);
END
GO

-- Enroll students in CS402 - Machine Learning
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 6 AND [CourseId] = 8)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (6, 8, 'Active', 97.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 9 AND [CourseId] = 8)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (9, 8, 'Active', 94.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 13 AND [CourseId] = 8)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (13, 8, 'Active', 91.0);
END
GO

-- Enroll students in CS304 - Computer Networks
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 10 AND [CourseId] = 9)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (10, 9, 'Active', 90.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 11 AND [CourseId] = 9)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (11, 9, 'Active', 93.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 12 AND [CourseId] = 9)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (12, 9, 'Active', 87.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 15 AND [CourseId] = 9)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (15, 9, 'Active', 89.0);
END
GO

-- Enroll students in CS305 - Operating Systems
IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 8 AND [CourseId] = 10)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (8, 10, 'Active', 92.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 10 AND [CourseId] = 10)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (10, 10, 'Active', 88.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 13 AND [CourseId] = 10)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (13, 10, 'Active', 91.0);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Enrollments] WHERE [StudentId] = 14 AND [CourseId] = 10)
BEGIN
    INSERT INTO [dbo].[Enrollments] ([StudentId], [CourseId], [Status], [Attendance])
    VALUES (14, 10, 'Active', 94.0);
END
GO

PRINT 'Student enrollments created successfully!';
GO