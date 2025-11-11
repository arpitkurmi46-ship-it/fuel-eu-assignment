AI Agent Workflow Log
This document outlines my workflow using an AI agent (Google Gemini) to build the FuelEU Maritime assignment.

My strategy was to act as the architect and technical lead. I used the agent as a "pair programmer" to execute specific, well-defined tasks, such as generating boilerplate, implementing complex business logic, and creating first drafts of UI components. I was responsible for guiding the architecture, integrating the code, and validating all output.

Agents Used
Google Gemini: My primary AI agent for code generation, refactoring, and debugging.

My Role: Developer / Architect. I defined the tasks, provided the context, reviewed all generated code, and performed the final integration and testing.

Prompts & Outputs
Here are a few key examples of our collaboration.

Example 1: Generating the Backend Hexagonal Scaffolding
My Goal: To rapidly set up the entire backend project with the correct dependencies and architecture, following the brief.

What I Asked:

"I'm starting the backend. Please generate the setup for a strict, hexagonal Node.js project. I need:

The complete package.json with all dependencies for Express, Prisma, TypeScript, and Jest.

A strict tsconfig.json with path aliases for @/core, @/adapters, etc.

The complete, nested directory map for a Hexagonal (Ports & Adapters) architecture."

Result: The agent provided the full package.json and tsconfig.json files, along with the directory tree (for core, adapters, infrastructure, etc.). I reviewed the files to ensure strict: true was set and all dependencies were correct. This saved a significant amount of setup time and let me start on the database schema immediately.

Example 2: Implementing Core Business Logic (Article 21 Pooling)
My Goal: To correctly implement the complex greedy allocation algorithm for the pooling tab, ensuring it was free of framework code.

What I Asked:

"I need to implement the createPool use case inside my ComplianceService. This must be a pure TypeScript function. Please generate the logic that:

Accepts a year and an array of PoolMemberInput objects.

Validates the primary rule: Sum(adjustedCB) >= 0.

Implements a greedy allocation algorithm to transfer surplus from 'givers' (sorted descending) to 'takers' (sorted ascending).

Validates the final rules: 'Deficit ship cannot exit worse' and 'Surplus ship cannot exit negative'.

Returns a PoolResult object."

Result: The agent provided the complete function. I took this code and placed it in ComplianceService.ts. To validate it, I wrote my own ComplianceService.test.ts file. My test initially failed. After providing the agent with my test failure, it correctly identified a floating-point precision error in my test assertion. The agent's algorithm was correct.

Example 3: Debugging Frontend Environment Errors
My Goal: The frontend app was crashing with a TypeScript error that I didn't understand.

What I Asked:

"My React app won't compile. I'm getting TS2802: Type 'Set<string>' can only be iterated through when using the '--downlevelIteration' flag.... This is happening in the useRoutes hook you generated (in the new Set() line). How do I fix this?"

Result: The agent immediately diagnosed this as a tsconfig.json issue, not a code issue. It explained that my target (ES5) didn't support iterating on a Set and instructed me to add "downlevelIteration": true to my compilerOptions and restart the server. This fixed the problem instantly.

Example 4: Debugging the Backend Database Connection
My Goal: My backend API couldn't connect to the database. I was getting P1000: Authentication failed even though I was sure my credentials were correct.

What I Asked:

"I'm completely stuck. I'm getting a P1000: Authentication failed error. Here are my docker-compose.yml and .env files. The username and password match. What am I missing?"

Result: This was the most valuable interaction. The agent explained that since my credentials were correct, the most likely problem was a port conflict. It hypothesized that I had another Postgres database running on my machine (from another project) that had "stolen" port 5432. It instructed me to change the port in my docker-compose.yml and .env file to 5433. This was 100% correct and solved the issue.

Observations
Where the Agent Saved Time
Boilerplate: Generating package.json, tsconfig.json, schema.prisma, React components, and data-fetching hooks was instant.

Complex Logic: Writing the first draft of the pooling algorithm and the compliance balance formula was a huge time-saver.

As a "Smart Search": When I hit an error like TS2802 or P1000, asking the agent was much faster than searching forums. It provided a direct, actionable solution.

Where the Agent Struggled
Local Environment: The agent can't see my machine. We struggled with the frontend npm install failures for a long time. These were issues with my local npm cache, which the agent can't fix.

Minor Typos: It occasionally made small typos in file paths (e.g., ../componentsB/ankingTab instead of ../components/BankingTab), but these were very fast to fix.

Best Practices I Followed
I was the architect: I never asked the agent to "build the app." I defined the structure and asked it to "fill in the blanks" (e.g., "Write the Prisma repository that implements this IRouteRepository interface I've defined").

I used tests to validate: I used the agent to generate the createPool logic, but I wrote the ComplianceService.test.ts myself to prove that the agent's logic was correct.

I provided good error data: The key to debugging was giving the agent the exact terminal error log. This let it pinpoint the problem (e.g., "port conflict" or tsconfig.json issue) immediately.