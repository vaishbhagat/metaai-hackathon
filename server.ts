import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Mock Environment State
  let envState = {
    currentTaskIdx: 0,
    totalReward: 0,
    sessionId: uuidv4(),
    done: false
  };

  const tasks = [
    {
      id: "task_1",
      name: "Basic Triage",
      difficulty: "easy",
      ticket: {
        id: "t1",
        content: "I was charged twice for my subscription this month. Can you help?",
        sender_email: "user@example.com",
        timestamp: new Date().toISOString(),
        subject: "Double charge"
      }
    },
    {
      id: "task_2",
      name: "Data Extraction",
      difficulty: "medium",
      ticket: {
        id: "t2",
        content: "My order #ORD-9928 is stuck in 'Processing'. My email is john.doe@gmail.com. Please fix this.",
        sender_email: "john.doe@gmail.com",
        timestamp: new Date().toISOString(),
        subject: "Order stuck"
      }
    },
    {
      id: "task_3",
      name: "Complete Resolution",
      difficulty: "hard",
      ticket: {
        id: "t3",
        content: "I forgot my password and I can't access my account. I've tried the reset link but it didn't arrive.",
        sender_email: "lost_user@example.com",
        timestamp: new Date().toISOString(),
        subject: "Account access"
      }
    }
  ];

  // OpenEnv API Endpoints
  app.post("/api/reset", (req, res) => {
    envState = {
      currentTaskIdx: 0,
      totalReward: 0,
      sessionId: uuidv4(),
      done: false
    };
    res.json({
      observation: {
        current_ticket: tasks[0].ticket,
        history: [],
        knowledge_base_snippet: "Standard operating procedure for billing"
      }
    });
  });

  app.get("/api/state", (req, res) => {
    res.json({
      current_task_id: tasks[envState.currentTaskIdx].id,
      current_task_difficulty: tasks[envState.currentTaskIdx].difficulty,
      session_id: envState.sessionId,
      total_reward: envState.totalReward,
      done: envState.done
    });
  });

  app.post("/api/step", (req, res) => {
    const { action_type, category, priority, extracted_data, response_text } = req.body;
    const currentTask = tasks[envState.currentTaskIdx];
    
    let score = 0;
    if (action_type === "categorize" && category === "billing") score = 1.0;
    if (action_type === "extract_info" && extracted_data?.order_id === "ORD-9928") score = 1.0;
    if (action_type === "respond" && response_text?.length > 10) score = 1.0;

    const rewardValue = score > 0 ? score : -0.1;
    envState.totalReward += rewardValue;

    if (score >= 0.7) {
      envState.currentTaskIdx++;
      if (envState.currentTaskIdx >= tasks.length) {
        envState.done = true;
        envState.currentTaskIdx = tasks.length - 1;
      }
    }

    res.json({
      observation: {
        current_ticket: tasks[envState.currentTaskIdx].ticket,
        history: [],
        knowledge_base_snippet: "Updated guidelines"
      },
      reward: {
        value: rewardValue,
        reasoning: `Action ${action_type} processed.`,
        progress: (envState.currentTaskIdx + score) / tasks.length
      },
      done: envState.done,
      info: { task_id: currentTask.id, score }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
