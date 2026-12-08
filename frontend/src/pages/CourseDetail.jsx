import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Capacity, Modal, Spinner, TypeBadge, fmtDate } from '../ui';

// Course page with its topics, used by every role.
export default function CourseDetail({ id, onClose, actions }) {
  const [course, setCourse] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.course(id).then(setCourse).catch((e) => setError(e.message)); }, [id]);

  return (
    <Modal title={course ? course.title : 'Course'} onClose={onClose} wide>
      {error && <p className="text-clay-600">{error}</p>}
      {!course && !error && <Spinner />}
      {course && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-ink px-2.5 py-1 text-paper">{course.courseCode}</span>
            <span className="rounded-full bg-ink/5 px-2.5 py-1">{course.department}</span>
            <span className="rounded-full bg-ink/5 px-2.5 py-1">{course.level}</span>
            <span className="rounded-full bg-ink/5 px-2.5 py-1">{course.credits} credits</span>
          </div>
          <p className="text-ink/80">{course.description}</p>
          <dl className="grid grid-cols-2 gap-4 rounded-2xl bg-white p-4 text-sm sm:grid-cols-4">
            <div><dt className="text-xs text-ink/50">Lecturer</dt><dd className="font-semibold">{course.lecturerName}</dd></div>
            <div><dt className="text-xs text-ink/50">Schedule</dt><dd className="font-semibold">{course.schedule || '—'}</dd></div>
            <div><dt className="text-xs text-ink/50">Venue</dt><dd className="font-semibold">{course.location || '—'}</dd></div>
            <div><dt className="text-xs text-ink/50">Runs</dt><dd className="font-semibold">{fmtDate(course.startDate)} – {fmtDate(course.endDate)}</dd></div>
          </dl>
          <Capacity enrolled={course.enrolledCount} max={course.maxStudents} />
          {actions && <div className="flex flex-wrap gap-2">{actions(course)}</div>}
          <div>
            <h3 className="mb-3 font-display text-xl">Topics <span className="text-ink/40">({course.topics.length})</span></h3>
            {course.topics.length === 0 && <p className="text-sm text-ink/50">No topics published yet.</p>}
            <ol className="space-y-2">
              {course.topics.map((t, i) => (
                <li key={t.id} className="card flex gap-4 p-4">
                  <span className="font-display text-lg text-ink/30">{String(i + 1).padStart(2, '0')}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{t.title}</p>
                      <TypeBadge type={t.topicType} />
                    </div>
                    {t.content && <p className="mt-1 text-sm text-ink/70">{t.content}</p>}
                    {(t.dueDate || t.totalPoints) && (
                      <p className="mt-2 text-xs font-semibold text-clay-600">
                        {t.dueDate && `Due ${fmtDate(t.dueDate)}`}{t.dueDate && t.totalPoints && ' · '}{t.totalPoints && `${t.totalPoints} points`}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
          {course.syllabus && (
            <div className="rounded-2xl border border-dashed border-ink/20 p-4 text-sm">
              <p className="label">Syllabus</p>
              <p className="text-ink/80">{course.syllabus}</p>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
