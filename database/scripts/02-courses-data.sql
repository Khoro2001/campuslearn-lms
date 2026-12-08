-- =============================================
-- Insert 10 Computer Science Courses
-- =============================================

-- Course 1: Introduction to Programming
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS101')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Introduction to Programming', 'Fundamental concepts of programming using Python. Covers variables, control structures, functions, and basic data structures. No prior programming experience required.', 'CS101', 2, 'Computer Science', 3, 'Undergraduate', 60, '2026-01-15', '2026-05-15', 'Tue, Thu 14:00-15:30', 'Room 101', 'Topics include: Python basics, control flow, functions, lists, dictionaries, file I/O, and basic algorithms.');
END
GO

-- Course 2: Data Structures and Algorithms
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS201')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Data Structures and Algorithms', 'Study of fundamental data structures and algorithms. Includes arrays, linked lists, stacks, queues, trees, graphs, sorting, and searching algorithms.', 'CS201', 2, 'Computer Science', 4, 'Undergraduate', 50, '2026-01-15', '2026-05-15', 'Mon, Wed, Fri 10:00-11:30', 'Room 205', 'Topics include: Big O notation, arrays, linked lists, stacks, queues, trees, graphs, sorting algorithms, searching algorithms, and dynamic programming.');
END
GO

-- Course 3: Web Development
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS202')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Web Development', 'Full-stack web development using HTML, CSS, JavaScript, React, and Node.js. Covers both frontend and backend development.', 'CS202', 3, 'Computer Science', 4, 'Undergraduate', 45, '2026-01-15', '2026-05-15', 'Tue, Thu 16:00-17:30', 'Lab 301', 'Topics include: HTML5, CSS3, JavaScript, React, Node.js, Express, MongoDB, REST APIs, and deployment.');
END
GO

-- Course 4: Database Systems
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS301')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Database Systems', 'Database design, implementation, and management. Covers relational databases, SQL, normalization, and transaction management.', 'CS301', 4, 'Computer Science', 4, 'Undergraduate', 40, '2026-01-15', '2026-05-15', 'Mon, Wed 13:00-14:30', 'Room 150', 'Topics include: Entity-relationship modeling, relational algebra, SQL, database design, normalization, transactions, and NoSQL databases.');
END
GO

-- Course 5: Artificial Intelligence
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS401')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Artificial Intelligence', 'Introduction to artificial intelligence concepts including search algorithms, knowledge representation, machine learning, and neural networks.', 'CS401', 2, 'Computer Science', 4, 'Undergraduate', 35, '2026-01-15', '2026-05-15', 'Tue, Thu 10:00-11:30', 'Room 250', 'Topics include: Problem-solving, search algorithms, knowledge representation, machine learning, neural networks, natural language processing, and computer vision.');
END
GO

-- Course 6: Cybersecurity Fundamentals
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS302')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Cybersecurity Fundamentals', 'Introduction to cybersecurity principles, threats, and defenses. Covers network security, cryptography, and ethical hacking.', 'CS302', 5, 'Computer Science', 3, 'Undergraduate', 40, '2026-01-15', '2026-05-15', 'Mon, Wed 15:00-16:30', 'Room 175', 'Topics include: security fundamentals, cryptography, network security, access control, malware, and ethical hacking.');
END
GO

-- Course 7: Software Engineering
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS303')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Software Engineering', 'Software development lifecycle, design patterns, testing, and project management. Focus on building scalable and maintainable software.', 'CS303', 3, 'Computer Science', 4, 'Undergraduate', 45, '2026-01-15', '2026-05-15', 'Tue, Thu 13:00-14:30', 'Room 200', 'Topics include: software lifecycle, requirements analysis, design patterns, testing methodologies, version control, and project management.');
END
GO

-- Course 8: Machine Learning
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS402')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Machine Learning', 'Advanced machine learning concepts and algorithms. Covers supervised and unsupervised learning, deep learning, and practical applications.', 'CS402', 2, 'Computer Science', 4, 'Undergraduate', 30, '2026-01-15', '2026-05-15', 'Mon, Wed 14:00-15:30', 'Room 300', 'Topics include: linear regression, logistic regression, decision trees, random forests, SVM, neural networks, deep learning, and model evaluation.');
END
GO

-- Course 9: Computer Networks
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS304')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Computer Networks', 'Study of computer network architectures, protocols, and technologies. Covers OSI model, TCP/IP, routing, and network security.', 'CS304', 4, 'Computer Science', 4, 'Undergraduate', 40, '2026-01-15', '2026-05-15', 'Tue, Thu 15:00-16:30', 'Room 180', 'Topics include: OSI model, TCP/IP protocols, routing algorithms, network security, wireless networks, and network programming.');
END
GO

-- Course 10: Operating Systems
IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE [CourseCode] = 'CS305')
BEGIN
    INSERT INTO [dbo].[Courses] ([Title], [Description], [CourseCode], [LecturerId], [Department], [Credits], [Level], [MaxStudents], [StartDate], [EndDate], [Schedule], [Location], [Syllabus])
    VALUES ('Operating Systems', 'Operating system concepts including process management, memory management, file systems, and device drivers.', 'CS305', 4, 'Computer Science', 4, 'Undergraduate', 40, '2026-01-15', '2026-05-15', 'Mon, Wed 11:00-12:30', 'Room 220', 'Topics include: processes and threads, CPU scheduling, memory management, file systems, I/O systems, and security.');
END
GO

PRINT '10 Computer Science courses created successfully!';
GO