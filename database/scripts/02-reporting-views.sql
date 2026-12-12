-- Reporting views for analysts (for example a Power BI connection). The application does not use them.

CREATE VIEW [vw_course_enrolment] AS
SELECT c.[code], c.[title], c.[department], c.[status],
       COUNT(e.[id]) AS [activeStudents], c.[capacity],
       CAST(100.0 * COUNT(e.[id]) / NULLIF(c.[capacity], 0) AS DECIMAL(5,1)) AS [fillPercent]
FROM [courses] c
LEFT JOIN [enrolments] e ON e.[courseId] = c.[id] AND e.[status] = 'active'
GROUP BY c.[id], c.[code], c.[title], c.[department], c.[status], c.[capacity];
GO

CREATE VIEW [vw_assignment_marks] AS
SELECT c.[code] AS [course], a.[title] AS [assignment], a.[dueAt], a.[points],
       COUNT(s.[id]) AS [submissions],
       SUM(CASE WHEN s.[late] = 1 THEN 1 ELSE 0 END) AS [late],
       SUM(CASE WHEN s.[status] = 'graded' THEN 1 ELSE 0 END) AS [marked],
       CAST(AVG(CASE WHEN s.[status] = 'graded' THEN 100.0 * s.[score] / a.[points] END) AS DECIMAL(5,1)) AS [averagePercent]
FROM [assignments] a
JOIN [courses] c ON c.[id] = a.[courseId]
LEFT JOIN [submissions] s ON s.[assignmentId] = a.[id]
GROUP BY c.[code], a.[id], a.[title], a.[dueAt], a.[points];
GO

CREATE VIEW [vw_lesson_progress] AS
SELECT c.[code] AS [course], u.[studentNumber], u.[firstName], u.[lastName],
       COUNT(p.[id]) AS [lessonsDone],
       (SELECT COUNT(*) FROM [lessons] l WHERE l.[courseId] = c.[id] AND l.[published] = 1) AS [lessonsPublished]
FROM [enrolments] e
JOIN [courses] c ON c.[id] = e.[courseId]
JOIN [users] u ON u.[id] = e.[userId]
LEFT JOIN [lessonProgress] p ON p.[courseId] = c.[id] AND p.[userId] = u.[id]
WHERE e.[status] = 'active'
GROUP BY c.[id], c.[code], u.[studentNumber], u.[firstName], u.[lastName];
GO
