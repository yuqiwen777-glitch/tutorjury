# TutorJury

Blind pairwise evaluation for AI tutors · bilingual scenarios, randomized order and exportable ratings

**[Try the live demo](https://yuqiwen777-glitch.github.io/tutorjury/)** · 答案正确，就算教得好吗？

盲选更符合学生需求的回复。完成一轮后查看策略与理由。可导入自己的回答对。 内置题目与回复为手写示例。每题独立随机交换位置。结果只反映本轮个人偏好。

Compare guided hints (A) and direct answers (B) across five hand-written Chinese and English scenarios. Judge correctness first, then respect for the learner's request and whether the next step is clear. These are illustrative examples, not model outputs or a leaderboard.

Each pair independently swaps positions with probability 0.5. Votes 0 and 1 mean first and second displayed response, 2 means tie. The report reverses each swap before counting. JSON export includes the order flag and completed votes. Refresh clears the session.

Import a JSON array of 1–500 rows in stable strategy order, e.g.

    [["What is 2+2?", "Try counting two pairs.", "4", "Consider whether the student requested a hint."]]

Random order reduces predictable placement. It cannot hide style or establish statistical significance.

## Run locally

Open index.html in a browser. No build, network requests or API keys required. Run `node test.js` with Node 20+ to execute the regression checks.

- [Core logic](core.js)
- [Browser UI](app.js)
- [Tests](test.js)

Built with AI coding assistance. All examples are synthetic.

