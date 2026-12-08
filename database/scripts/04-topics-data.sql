-- =============================================
-- Topics, Assignments, and Quizzes for Courses
-- =============================================

-- CS101 - Introduction to Programming Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 1 AND [Title] = 'Course Introduction and Python Basics')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (1, 'Course Introduction and Python Basics', 'Introduction to programming concepts, Python installation, and basic syntax including variables, data types, and operators.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 1 AND [Title] = 'Control Structures')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (1, 'Control Structures', 'Conditional statements (if/else), loops (for/while), and logical operators in Python.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 1 AND [Title] = 'Functions and Modules')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (1, 'Functions and Modules', 'Defining and using functions, parameters, return values, and importing modules.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 1 AND [Title] = 'Assignment 1: Basic Python Program')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (1, 'Assignment 1: Basic Python Program', 'Create a simple Python program that calculates the average of numbers entered by the user.', 'Assignment', 4, 1, '2026-02-15', 100);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 1 AND [Title] = 'Quiz 1: Python Fundamentals')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (1, 'Quiz 1: Python Fundamentals', 'Multiple choice quiz covering basic Python syntax and concepts.', 'Quiz', 5, 1, '2026-02-20', 50);
END
GO

-- CS201 - Data Structures and Algorithms Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 2 AND [Title] = 'Introduction to Algorithms and Big O Notation')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (2, 'Introduction to Algorithms and Big O Notation', 'Algorithm analysis, time complexity, space complexity, and Big O notation fundamentals.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 2 AND [Title] = 'Arrays and Linked Lists')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (2, 'Arrays and Linked Lists', 'Array operations, linked list implementation, and comparison of data structures.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 2 AND [Title] = 'Stacks and Queues')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (2, 'Stacks and Queues', 'LIFO and FIFO data structures, implementations, and applications.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 2 AND [Title] = 'Assignment 1: Data Structure Implementation')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (2, 'Assignment 1: Data Structure Implementation', 'Implement a linked list and stack data structure with all basic operations.', 'Assignment', 4, 1, '2026-02-15', 150);
END
GO

-- CS202 - Web Development Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 3 AND [Title] = 'HTML5 and CSS3 Fundamentals')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (3, 'HTML5 and CSS3 Fundamentals', 'HTML structure, semantic elements, CSS styling, flexbox, and responsive design.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 3 AND [Title] = 'JavaScript and DOM Manipulation')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (3, 'JavaScript and DOM Manipulation', 'JavaScript basics, DOM manipulation, event handling, and modern ES6+ features.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 3 AND [Title] = 'React.js Fundamentals')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (3, 'React.js Fundamentals', 'Components, props, state, hooks, and building interactive user interfaces.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 3 AND [Title] = 'Project 1: Personal Portfolio Website')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (3, 'Project 1: Personal Portfolio Website', 'Create a responsive personal portfolio website using HTML, CSS, and JavaScript.', 'Project', 4, 1, '2026-03-01', 200);
END
GO

-- CS301 - Database Systems Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 4 AND [Title] = 'Database Design and ER Modeling')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (4, 'Database Design and ER Modeling', 'Entity-relationship modeling, normalization, and database design principles.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 4 AND [Title] = 'SQL Fundamentals')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (4, 'SQL Fundamentals', 'SQL syntax, SELECT statements, JOINs, subqueries, and database operations.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 4 AND [Title] = 'Advanced SQL and Transactions')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (4, 'Advanced SQL and Transactions', 'Advanced queries, stored procedures, triggers, and transaction management.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 4 AND [Title] = 'Assignment 1: Database Design Project')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (4, 'Assignment 1: Database Design Project', 'Design and implement a database for a library management system.', 'Assignment', 4, 1, '2026-02-20', 180);
END
GO

-- CS401 - Artificial Intelligence Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 5 AND [Title] = 'Introduction to AI and Problem Solving')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (5, 'Introduction to AI and Problem Solving', 'AI history, problem-solving approaches, and search algorithms.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 5 AND [Title] = 'Knowledge Representation and Reasoning')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (5, 'Knowledge Representation and Reasoning', 'Logic, knowledge representation, and reasoning systems.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 5 AND [Title] = 'Machine Learning Fundamentals')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (5, 'Machine Learning Fundamentals', 'Introduction to machine learning, supervised and unsupervised learning.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 5 AND [Title] = 'Project 1: AI Chatbot')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (5, 'Project 1: AI Chatbot', 'Develop a simple rule-based chatbot with natural language processing capabilities.', 'Project', 4, 1, '2026-04-01', 250);
END
GO

-- CS302 - Cybersecurity Fundamentals Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 6 AND [Title] = 'Security Fundamentals and Threats')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (6, 'Security Fundamentals and Threats', 'Information security concepts, CIA triad, and common cyber threats.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 6 AND [Title] = 'Cryptography and Network Security')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (6, 'Cryptography and Network Security', 'Encryption algorithms, digital signatures, and network security protocols.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 6 AND [Title] = 'Ethical Hacking and Penetration Testing')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (6, 'Ethical Hacking and Penetration Testing', 'Penetration testing methodologies, vulnerability assessment, and ethical hacking tools.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 6 AND [Title] = 'Lab 1: Security Assessment')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (6, 'Lab 1: Security Assessment', 'Perform a security assessment on a sample network and document vulnerabilities.', 'Assignment', 4, 1, '2026-03-15', 150);
END
GO

-- CS303 - Software Engineering Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 7 AND [Title] = 'Software Development Lifecycle')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (7, 'Software Development Lifecycle', 'Waterfall, Agile, Scrum, and other software development methodologies.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 7 AND [Title] = 'Requirements Analysis and Design')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (7, 'Requirements Analysis and Design', 'Requirements gathering, use cases, UML diagrams, and software design patterns.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 7 AND [Title] = 'Testing and Quality Assurance')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (7, 'Testing and Quality Assurance', 'Testing methodologies, unit testing, integration testing, and quality assurance processes.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 7 AND [Title] = 'Project 1: Team Software Project')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (7, 'Project 1: Team Software Project', 'Develop a complete software application as a team using Agile methodology.', 'Project', 4, 1, '2026-05-01', 300);
END
GO

-- CS402 - Machine Learning Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 8 AND [Title] = 'Supervised Learning Algorithms')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (8, 'Supervised Learning Algorithms', 'Linear regression, logistic regression, decision trees, and ensemble methods.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 8 AND [Title] = 'Unsupervised Learning')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (8, 'Unsupervised Learning', 'Clustering algorithms, dimensionality reduction, and association rule learning.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 8 AND [Title] = 'Deep Learning and Neural Networks')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (8, 'Deep Learning and Neural Networks', 'Neural network architectures, backpropagation, and deep learning frameworks.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 8 AND [Title] = 'Project 1: ML Model Development')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (8, 'Project 1: ML Model Development', 'Develop and train a machine learning model for a real-world dataset.', 'Project', 4, 1, '2026-04-15', 280);
END
GO

-- CS304 - Computer Networks Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 9 AND [Title] = 'Network Fundamentals and OSI Model')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (9, 'Network Fundamentals and OSI Model', 'OSI model layers, network protocols, and basic networking concepts.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 9 AND [Title] = 'TCP/IP Protocol Suite')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (9, 'TCP/IP Protocol Suite', 'TCP/IP protocols, IP addressing, subnetting, and routing concepts.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 9 AND [Title] = 'Network Security and Applications')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (9, 'Network Security and Applications', 'Network security threats, firewalls, VPNs, and network applications.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 9 AND [Title] 'Lab 1: Network Configuration')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (9, 'Lab 1: Network Configuration', 'Configure a small network with routers, switches, and implement basic security measures.', 'Assignment', 4, 1, '2026-03-20', 160);
END
GO

-- CS305 - Operating Systems Topics
IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 10 AND [Title] = 'Process Management and Scheduling')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (10, 'Process Management and Scheduling', 'Process concepts, CPU scheduling algorithms, and process synchronization.', 'Lesson', 1, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 10 AND [Title] = 'Memory Management')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (10, 'Memory Management', 'Memory allocation, virtual memory, paging, and segmentation.', 'Lesson', 2, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 10 AND [Title] = 'File Systems and I/O')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished])
    VALUES (10, 'File Systems and I/O', 'File system structures, I/O systems, and storage management.', 'Lesson', 3, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[Topics] WHERE [CourseId] = 10 AND [Title] = 'Assignment 1: OS Simulation')
BEGIN
    INSERT INTO [dbo].[Topics] ([CourseId], [Title], [Content], [TopicType], [OrderIndex], [IsPublished], [DueDate], [TotalPoints])
    VALUES (10, 'Assignment 1: OS Simulation', 'Simulate process scheduling and memory management algorithms.', 'Assignment', 4, 1, '2026-03-25', 170);
END
GO

PRINT 'Topics, assignments, and quizzes created successfully!';
GO