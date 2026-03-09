import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("geomaster.db");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Initialize Database with new schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'teacher', 'student')) DEFAULT 'student',
    class_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_name TEXT NOT NULL,
    teacher_id INTEGER,
    class_code TEXT UNIQUE,
    FOREIGN KEY(teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    test_id INTEGER,
    topic TEXT,
    lesson TEXT,
    difficulty TEXT CHECK(difficulty IN ('Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao')),
    question_text TEXT NOT NULL,
    option_a TEXT,
    option_b TEXT,
    option_c TEXT,
    option_d TEXT,
    correct_answer TEXT,
    explanation TEXT,
    FOREIGN KEY(test_id) REFERENCES tests(id)
  );

  CREATE TABLE IF NOT EXISTS tests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    topic TEXT,
    number_question INTEGER,
    time_limit INTEGER, -- in minutes
    created_by INTEGER,
    FOREIGN KEY(created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    test_id INTEGER,
    score REAL,
    correct INTEGER,
    wrong INTEGER,
    time_spent INTEGER, -- in seconds
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(test_id) REFERENCES tests(id)
  );

  CREATE TABLE IF NOT EXISTS learning_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    activity TEXT,
    score REAL,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(student_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    result_id INTEGER,
    question_id INTEGER,
    user_id INTEGER,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(result_id) REFERENCES results(id),
    FOREIGN KEY(question_id) REFERENCES questions(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

// Add test_id column if it doesn't exist (for existing databases)
try {
  db.exec("ALTER TABLE questions ADD COLUMN test_id INTEGER REFERENCES tests(id)");
} catch (e) {
  // Column already exists
}

// Seed initial data
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)").run("Admin", "admin@geomaster.ai", "admin123", "admin");
  db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)").run("Nguyễn Văn Minh", "minh@geomaster.ai", "teacher123", "teacher");
  db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)").run("Nguyễn Văn A", "student@geomaster.ai", "student123", "student");
  
  // Seed questions
  const questions = [
    {
      topic: "Thiên nhiên",
      lesson: "Bài 2: Vị trí địa lí",
      difficulty: "Nhận biết",
      question_text: "Đặc điểm khí hậu Việt Nam là gì?",
      option_a: "Ôn đới",
      option_b: "Nhiệt đới gió mùa",
      option_c: "Cận cực",
      option_d: "Khô hạn",
      correct_answer: "B",
      explanation: "Việt Nam nằm trong vùng nội chí tuyến, chịu ảnh hưởng của gió mùa nên có khí hậu nhiệt đới ẩm gió mùa."
    },
    {
      topic: "Kinh tế",
      lesson: "Bài 20: Chuyển dịch cơ cấu kinh tế",
      difficulty: "Thông hiểu",
      question_text: "Trong cơ cấu ngành kinh tế nước ta hiện nay, ngành nào có tỉ trọng tăng nhanh nhất?",
      option_a: "Nông nghiệp",
      option_b: "Lâm nghiệp",
      option_c: "Công nghiệp và xây dựng",
      option_d: "Thủy sản",
      correct_answer: "C",
      explanation: "Quá trình công nghiệp hóa, hiện đại hóa làm tăng tỉ trọng ngành công nghiệp và xây dựng."
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO questions (test_id, topic, lesson, difficulty, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const q of questions) {
    stmt.run(1, q.topic, q.lesson, q.difficulty, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer, q.explanation);
  }

  // Seed a test
  db.prepare("INSERT INTO tests (name, topic, number_question, time_limit, created_by) VALUES (?, ?, ?, ?, ?)").run(
    "Thi thử tốt nghiệp THPT 2025 - Đề số 1", "Tổng hợp", 40, 50, 2
  );
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Auth API
  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password);
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/register", (req, res) => {
    const { name, email, password, role } = req.body;
    try {
      const result = db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)").run(name, email, password, role || 'student');
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid);
      res.json(user);
    } catch (e) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.get("/api/me", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE role = 'student' LIMIT 1").get();
    res.json(user);
  });

  // Questions API
  app.get("/api/questions", (req, res) => {
    const questions = db.prepare("SELECT * FROM questions").all();
    res.json(questions);
  });

  app.post("/api/questions", (req, res) => {
    const q = req.body;
    const result = db.prepare(`
      INSERT INTO questions (topic, lesson, difficulty, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(q.topic, q.lesson, q.difficulty, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer, q.explanation);
    res.json({ id: result.lastInsertRowid });
  });

  // Tests API
  app.get("/api/tests", (req, res) => {
    const tests = db.prepare("SELECT * FROM tests").all();
    res.json(tests);
  });

  app.get("/api/test/:id", (req, res) => {
    const test = db.prepare("SELECT * FROM tests WHERE id = ?").get(req.params.id);
    res.json(test);
  });

  app.get("/api/tests/:id/questions", (req, res) => {
    const testId = req.params.id;
    let questions = db.prepare("SELECT * FROM questions WHERE test_id = ?").all(testId);
    if (questions.length === 0) {
      const test = db.prepare("SELECT number_question FROM tests WHERE id = ?").get(testId) as any;
      if (test) {
        questions = db.prepare("SELECT * FROM questions WHERE test_id IS NULL OR test_id = 1 LIMIT ?").all(test.number_question);
      }
    }
    res.json(questions);
  });

  app.post(["/api/create-test", "/create-test"], (req, res) => {
    const { name, topic, number_question, time_limit, created_by } = req.body;
    const result = db.prepare("INSERT INTO tests (name, topic, number_question, time_limit, created_by) VALUES (?, ?, ?, ?, ?)").run(
      name, topic, number_question, time_limit, created_by
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.post("/api/create-test-ai", async (req, res) => {
    const { name, topic, number_question, time_limit, created_by } = req.body;
    
    try {
      const prompt = `Tạo ${number_question} câu hỏi trắc nghiệm môn Địa lí lớp 12, chủ đề: ${topic}. Mỗi câu hỏi phải có 4 đáp án A, B, C, D, đáp án đúng và giải thích chi tiết.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question_text: { type: Type.STRING },
                option_a: { type: Type.STRING },
                option_b: { type: Type.STRING },
                option_c: { type: Type.STRING },
                option_d: { type: Type.STRING },
                correct_answer: { type: Type.STRING, description: "A, B, C, or D" },
                explanation: { type: Type.STRING },
                difficulty: { type: Type.STRING, description: "Nhận biết, Thông hiểu, Vận dụng, or Vận dụng cao" },
                lesson: { type: Type.STRING }
              },
              required: ["question_text", "option_a", "option_b", "option_c", "option_d", "correct_answer", "explanation", "difficulty", "lesson"]
            }
          }
        }
      });

      const questionsData = JSON.parse(response.text || "[]");

      // Insert test
      const testResult = db.prepare("INSERT INTO tests (name, topic, number_question, time_limit, created_by) VALUES (?, ?, ?, ?, ?)").run(
        name, topic, number_question, time_limit, created_by
      );
      const testId = testResult.lastInsertRowid;

      // Insert questions
      const stmt = db.prepare(`
        INSERT INTO questions (test_id, topic, lesson, difficulty, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      const insertMany = db.transaction((qs) => {
        for (const q of qs) {
          stmt.run(testId, topic, q.lesson, q.difficulty, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer, q.explanation);
        }
      });
      
      insertMany(questionsData);

      res.json({ id: testId, success: true });
    } catch (error) {
      console.error("AI Generation Error:", error);
      res.status(500).json({ error: "Failed to generate test" });
    }
  });

  // Results API
  app.get("/api/results", (req, res) => {
    const results = db.prepare("SELECT r.*, t.name as test_name FROM results r JOIN tests t ON r.test_id = t.id").all();
    res.json(results);
  });

  app.post("/api/submit-test", (req, res) => {
    const { user_id, test_id, score, correct, wrong, time_spent } = req.body;
    const result = db.prepare("INSERT INTO results (user_id, test_id, score, correct, wrong, time_spent) VALUES (?, ?, ?, ?, ?, ?)").run(
      user_id, test_id, score, correct, wrong, time_spent
    );
    
    // Log activity
    db.prepare("INSERT INTO learning_logs (student_id, activity, score) VALUES (?, ?, ?)").run(
      user_id, "Completed Test: " + test_id, score
    );

    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/analytics/:studentId", (req, res) => {
    const { studentId } = req.params;
    const results = db.prepare(`
      SELECT r.*, t.topic, t.name as test_name, t.number_question 
      FROM results r 
      JOIN tests t ON r.test_id = t.id 
      WHERE r.user_id = ? 
      ORDER BY r.date DESC
    `).all(studentId);
    
    const logs = db.prepare("SELECT * FROM learning_logs WHERE student_id = ? ORDER BY date DESC").all(studentId);
    
    res.json({ results, logs });
  });

  // Comments API
  app.get("/api/results/:resultId/comments", (req, res) => {
    const { resultId } = req.params;
    const comments = db.prepare(`
      SELECT c.*, u.name as user_name, u.role as user_role 
      FROM comments c 
      JOIN users u ON c.user_id = u.id 
      WHERE c.result_id = ? 
      ORDER BY c.created_at ASC
    `).all(resultId);
    res.json(comments);
  });

  app.post("/api/results/:resultId/comments", (req, res) => {
    const { resultId } = req.params;
    const { question_id, user_id, content } = req.body;
    const result = db.prepare("INSERT INTO comments (result_id, question_id, user_id, content) VALUES (?, ?, ?, ?)").run(
      resultId, question_id, user_id, content
    );
    
    const newComment = db.prepare(`
      SELECT c.*, u.name as user_name, u.role as user_role 
      FROM comments c 
      JOIN users u ON c.user_id = u.id 
      WHERE c.id = ?
    `).get(result.lastInsertRowid);
    
    res.json(newComment);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
