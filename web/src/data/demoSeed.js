export const INITIAL_DEMO_STATE = {
  tasks: [
    {
      id: "task-1",
      title: "Send project notes to design lead",
      completed: false,
      createdAt: "09:15"
    },
    {
      id: "task-2",
      title: "Review local database schema draft",
      completed: false,
      createdAt: "10:00"
    },
    {
      id: "task-3",
      title: "Plan tomorrow's morning focus block",
      completed: true,
      createdAt: "Yesterday"
    }
  ],
  chat: [
    {
      id: "msg-1",
      sender: "luti",
      text: "Hi! I am Luti (demo mode). Ask about organising a task or pick a next step below."
    }
  ],
  memories: [
    {
      id: "mem-1",
      text: "You prefer quiet deep work blocks in the morning before 11:30."
    },
    {
      id: "mem-2",
      text: "Current focus workspace is Personal Build — keep database notes concise."
    }
  ]
};

export const DEMO_CHAT_REPLIES = [
  "Got it — let’s break that into one 15-minute starter step first. (Simulated demo reply)",
  "I added a mental note for this preview. In the desktop app, I would suggest linking it to a workspace.",
  "Sounds clear! Want to turn that thought into a checklist item on the Tasks tab?",
  "Noted! Morning focus blocks stay clearer when we group smaller errands together."
];
