Reflection on Using AI Agents
Using an AI agent (Google's Gemini) for this assignment was a very different way of working. It felt less like I was coding everything from scratch and more like I was a technical director, with the agent acting as a very fast pair programmer.

Efficiency Gains vs. Manual Coding
The biggest and most immediate efficiency gain was the elimination of boilerplate.

Backend Setup: I had the agent generate the entire backend package.json, tsconfig.json (with strict mode and path aliases), the schema.prisma file, and the complete hexagonal folder structure. This saved at least an hour of manual setup and configuration.

Frontend Setup: Similarly, it generated the commands for setting up React, TypeScript, and Tailwind, and then provided the code for the hexagonal folder structure and the API client.

Complex Logic: The agent's real power was in generating the first draft of complex logic. I described the rules for the Article 21 pooling algorithm, and it produced the entire greedy allocation function in ComplianceService. My job shifted from writing the algorithm to validating it with a unit test.

React Hooks: Generating the data-fetching hooks (useRoutes, useBanking, usePooling) was incredibly fast. I just had to describe the state I needed and the API calls to make, and it produced the complete hook with useState, useEffect, and useMemo.

What I Learned
My main takeaway is that the agent's usefulness is directly proportional to the quality of my prompts.

I am the Architect: The agent is a tool. It doesn't understand the "why" of the Hexagonal Architecture. My job was to ask for specific pieces that fit into the structure (e.g., "Write a repository that implements this port," "Write a service that has no framework dependencies").

The Agent is a Code Generator, Not a System Debugger: The agent has no idea what's happening on my local machine. We wasted a lot of time debugging the frontend npm failures and the backend PostgreSQL authentication errors.

It's a Debugging Partner: The main moment was when I stopped asking the agent to fix the problem and instead gave it the error message. When I gave it the P1000: Authentication failed log, it immediately diagnosed the likely port conflict. When I gave it the TS2802 error, it knew to add the downlevelIteration flag. The lesson is: give the agent high-quality error data.

Improvements for Next Time
Smaller, More Specific Prompts: Instead of asking for a whole tab, I'll ask for smaller pieces. "Generate the hook," then "Generate the table component for that hook," then "Generate the form." This is more modular and easier to debug.

Trust My Environment Less: Next time a weird connection or installation error happens, I'll be much quicker to suspect my local setup (like a port conflict or a corrupted node_modules) rather than assuming the agent's code is wrong.

Use It for Documentation: I could have been more efficient by asking the agent to write JSDoc comments for the functions it generated as we went, rather than saving all documentation for the end.

Overall, the agent was a huge time-saver. It let me focus on the architecture (the ports, the adapters) and validation (the tests, the UI behavior) instead of getting bogged down in writing boilerplate fetch calls or complex sorting algorithms.