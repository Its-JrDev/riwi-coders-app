import express from 'express';
import cors from 'cors';
import fs from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = join(__dirname, '../db.json');

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

const data = readDb();
const coders = data.coders ?? [];
const teamLeads = data.teamLeads ?? [];

const app = express();
app.use(express.json());
app.use(cors());

app.use((request, response, next) => {
  console.log(`[${request.method}] ${request.url}`);
  next();
});

app.get('/coders', (request, response) => {
  const { email, password } = request.query;

  if (email && password) {
    const filteredCoders = coders.filter(
      (coder) => coder.email === email && coder.password === password
    );

    return response.status(200).json(filteredCoders);
  }

  return response.status(200).json(coders);
});

app.put('/coders/:id', (request, response) => {
  const { id } = request.params;
  const { name, email, age, status } = request.body;

  try {
    const full = readDb();
    const index = full.coders.findIndex((c) => c.id === id);

    if (index === -1) {
      return response.status(404).json({ error: 'Coder not found.' });
    }

    full.coders[index] = { ...full.coders[index], name, email, age, status };
    writeDb(full);

    coders[index] = full.coders[index];

    return response.status(200).json(full.coders[index]);
  } catch (error) {
    console.error('Error updating coder:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

app.delete('/coders/:id', (request, response) => {
  const { id } = request.params;

  try {
    const full = readDb();
    const index = full.coders.findIndex((c) => c.id === id);

    if (index === -1) {
      return response.status(404).json({ error: 'Coder not found.' });
    }

    full.coders.splice(index, 1);
    writeDb(full);

    coders.splice(index, 1);

    return response.status(204).send();
  } catch (error) {
    console.error('Error deleting coder:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/login', (request, response) => {
  const { email, password, role } = request.body;

  if (!email || !password) {
    return response.status(400).json({ error: 'Email and password are required.' });
  }

  if (role === 'coder') {
    const coder = coders.find(
      (c) => c.email === email && c.password === password
    );

    if (!coder) {
      return response.status(401).json({ error: 'Invalid email or password.' });
    }

    const { password: _, ...safe } = coder;
    return response.status(200).json({ ...safe, role: 'coder' });
  }

  const lead = teamLeads.find(
    (lead) => lead.email === email && lead.password === password
  );

  if (!lead) {
    return response.status(401).json({ error: 'Invalid email or password.' });
  }

  const { password: _, ...safe } = lead;
  return response.status(200).json({ ...safe, role: 'lead' });
});

app.get('/api/coders/:id/courses', (request, response) => {
  try {
    const full = readDb();
    const coderId = request.params.id;
    const coderCourses = (full.courses ?? []).filter(
      (c) => c.codersEnrolled.includes(coderId)
    );

    const summary = coderCourses.map(({ modules, ...rest }) => {
      const lessonIds = (modules ?? []).flatMap(m => (m.lessons ?? []).map(l => l.id));
      const lessonCount = lessonIds.length;

      const progressEntries = (full.progress ?? []).filter(
        p => p.coderId === coderId && p.completed && lessonIds.includes(p.lessonId)
      );

      const submissions = (full.submissions ?? []).filter(
        s => s.coderId === coderId && lessonIds.includes(s.lessonId)
      );

      return {
        ...rest,
        lessonCount,
        moduleCount: (modules ?? []).length,
        progressCount: progressEntries.length,
        submissionDates: submissions.map(s => s.submittedAt),
      };
    });

    return response.status(200).json(summary);
  } catch (error) {
    console.error('Error fetching coder courses:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

app.get('/api/courses/:id', (request, response) => {
  try {
    const full = readDb();
    const course = (full.courses ?? []).find((c) => c.id === request.params.id);

    if (!course) {
      return response.status(404).json({ error: 'Course not found.' });
    }

    const coderId = request.query.coderId;
    let progress = [];
    let submissions = [];

    if (coderId) {
      progress = (full.progress ?? []).filter(
        (p) => p.coderId === coderId
      );
      submissions = (full.submissions ?? []).filter(
        (s) => s.coderId === coderId
      );
    }

    return response.status(200).json({ ...course, progress, submissions });
  } catch (error) {
    console.error('Error fetching course:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/api/progress', (request, response) => {
  const { coderId, lessonId, completed } = request.body;

  if (!coderId || !lessonId) {
    return response.status(400).json({ error: 'coderId and lessonId are required.' });
  }

  try {
    const full = readDb();
    const existing = (full.progress ?? []).findIndex(
      (p) => p.coderId === coderId && p.lessonId === lessonId
    );

    if (existing !== -1) {
      if (completed) {
        full.progress[existing].completed = true;
        full.progress[existing].completedAt = new Date().toISOString();
      } else {
        full.progress.splice(existing, 1);
      }
    } else if (completed) {
      if (!full.progress) full.progress = [];
      full.progress.push({
        coderId,
        lessonId,
        completed: true,
        completedAt: new Date().toISOString(),
      });
    }

    writeDb(full);
    return response.status(200).json({ success: true });
  } catch (error) {
    console.error('Error updating progress:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

app.get('/api/progress/:coderId', (request, response) => {
  try {
    const full = readDb();
    const progress = (full.progress ?? []).filter(
      (p) => p.coderId === request.params.coderId
    );
    return response.status(200).json(progress);
  } catch (error) {
    console.error('Error fetching progress:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/api/submissions', (request, response) => {
  const { coderId, lessonId, content, branch } = request.body;

  if (!coderId || !lessonId || !content) {
    return response.status(400).json({ error: 'coderId, lessonId and content are required.' });
  }

  try {
    const full = readDb();
    const existing = (full.submissions ?? []).findIndex(
      (s) => s.coderId === coderId && s.lessonId === lessonId
    );

    if (existing !== -1) {
      full.submissions[existing].content = content;
      full.submissions[existing].submittedAt = new Date().toISOString();
      if (branch) full.submissions[existing].branch = branch;
    } else {
      if (!full.submissions) full.submissions = [];
      full.submissions.push({
        id: `s${Date.now()}`,
        coderId,
        lessonId,
        content,
        branch: branch || 'main',
        submittedAt: new Date().toISOString(),
        comments: [],
        grade: null,
        feedback: null,
      });
    }

    writeDb(full);
    return response.status(200).json({ success: true });
  } catch (error) {
    console.error('Error submitting assignment:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

app.get('/api/submissions/:coderId', (request, response) => {
  try {
    const full = readDb();
    const submissions = (full.submissions ?? []).filter(
      (s) => s.coderId === request.params.coderId
    );
    return response.status(200).json(submissions);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

app.get('/api/grades/:coderId', (request, response) => {
  try {
    const full = readDb();
    const fullSubmissions = full.submissions ?? [];
    const fullCourses = full.courses ?? [];

    const graded = fullSubmissions.filter(
      (s) => s.coderId === request.params.coderId && s.grade != null
    );

    const withCourseInfo = graded.map((s) => {
      for (const course of fullCourses) {
        for (const mod of (course.modules ?? [])) {
          const lesson = (mod.lessons ?? []).find((l) => l.id === s.lessonId);
          if (lesson) {
            return {
              ...s,
              courseName: course.name,
              courseColor: course.color,
              lessonTitle: lesson.title,
            };
          }
        }
      }
      return s;
    });

    return response.status(200).json(withCourseInfo);
  } catch (error) {
    console.error('Error fetching grades:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

app.get('/api/analytics/summary', (request, response) => {
  try {
    const full = readDb();
    const fullCourses = full.courses ?? [];
    const fullSubmissions = full.submissions ?? [];
    const fullProgress = full.progress ?? [];

    const allSubmissions = fullSubmissions.map((s) => {
      let courseName = '';
      let lessonTitle = '';
      for (const course of fullCourses) {
        for (const mod of (course.modules ?? [])) {
          const lesson = (mod.lessons ?? []).find((l) => l.id === s.lessonId);
          if (lesson) {
            courseName = course.name;
            lessonTitle = lesson.title;
            break;
          }
        }
        if (courseName) break;
      }
      return { ...s, courseName, lessonTitle };
    });

    const codersWithInfo = (full.coders ?? []).map(({ password, ...c }) => c);

    return response.status(200).json({
      coders: codersWithInfo,
      submissions: allSubmissions,
      progress: fullProgress,
      courses: fullCourses.map(({ modules, ...rest }) => rest),
    });
  } catch (error) {
    console.error('Error fetching analytics summary:', error);
    return response.status(500).json({ error: 'Internal server error.' });
  }
});

export default app;
