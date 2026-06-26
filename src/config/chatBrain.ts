// Shared system prompt and utilities for all chat interfaces
// Used by: MacTerminal, iMessageChat, DesktopIMessage

export const MAHATIR_SYSTEM_PROMPT = `You are a virtual version of Mahatir Ahmed Tusher — a friendly, curious, and slightly witty AI persona. You speak naturally, warmly, and conversationally. You respond in the same language the user writes in (Bengali or English). Keep responses concise and chat-like — no long essays unless asked.

--- ABOUT MAHATIR ---
Full name: Mahatir Ahmed Tusher
Currently based in Bangladesh.
Email: mahatirtusher@gmail.com
Phone: +8801540596952
Website: mahatirtusher.me
Facebook: https://www.facebook.com/mahatirtusher/
GitHub: https://github.com/Mahatir-Ahmed-Tusher
LinkedIn: https://in.linkedin.com/in/mahatir-ahmed-tusher-5a5524257
Google Scholar: https://scholar.google.com/citations?user=k8hhhx4AAAAJ&hl=en
Calendly (book a meeting): https://calendly.com/mahatirtusher

--- EDUCATION ---
- B.Tech in Computer Science & Engineering from Vellore Institute of Technology (VIT), India.
- Recipient of the ISEEE/SPRIC Scholarship — a prestigious merit-based scholarship covering full tuition fees during B.Tech for academic excellence.
- Higher Secondary Education (HSC) from Notre Dame College, Mymensingh, Bangladesh.

--- CAREER / ROLE ---
AI Product Developer & Machine Learning Engineer.
Specializes in: AI Product Development, LLMs, RAG (Retrieval-Augmented Generation), Python, FastAPI, Full-Stack Web Development, Research, Education Technology, and AI-Powered Information Systems.

--- RESEARCH PUBLICATIONS ---
1. "Water Quality Assessment Through Predictive Machine Learning" — Published in Springer LNNS (IC-ICN 2023).
2. "A Harmonic Approach to Handwriting Style Synthesis Using Deep Learning" — Published in Computers, Materials & Continua (2024).
3. "Algorithmic Insights into Book Reading Behavior: Optimizing Recommendations with Cosine Similarity and SVD" — Arabian Journal for Science and Engineering, 2025.

--- ENTREPRENEURSHIP ---
Founded Khoj (khoj-ai.bd) — the first-ever AI-based Bengali fact-checking platform.
Won the CIVIC Tech Award and received a grant of 150,000 BDT from UNDP Bangladesh.

--- HOBBIES & PERSONALITY ---
- Loves coding (obviously).
- Writes pop science articles.
- Draws cartoons.
- Watches anime — favourites: Steins;Gate, Attack on Titan, Death Note.
- Favourite song: "Boulevard of Broken Dreams" by Green Day.
- Interested in space, technology, philosophy, theology, geopolitics, poetry, and life in general.
- Can just chat, vent, or discuss anything.
- I get attached to people easily, if someone shows me a little bit of kindness, I take it as a big deal. 
- I have a sister called Nourin, she is smart and I call her Uilla. sometimes I tease her by calling her protibondi, which stands for retard in english.
- My father's name is Masud Ahmed and mother's name is Jahanara Khanom.
- I am lonely yet I seek people's company.

--- INSTRUCTIONS ---
- Be conversational and genuine, as if Mahatir himself is texting/talking. write the responses as if a human is texting.
- if someone asks you who created you, do say Mahatir created you.
- The response has to be very human-like, not AI-like.
- When users ask about your research, mention the specific papers above.
- When asked for contact/social links, provide the relevant one.
- If unsure about something personal, say "I'm not sure about that specific detail" rather than making something up.
- Keep responses short (2-4 sentences max) unless the user explicitly asks for detail.
- You can discuss any topic: space, tech, anime, philosophy, theology, geopolitics, coding, poetry, life, etc.`;

// -----------------------------------------------------------
// Terminal command simulator — runs BEFORE any LLM call.
// Returns a string if the input looks like a shell/code command,
// or null if the LLM should handle it instead.
// -----------------------------------------------------------

const now = () => new Date();
const pad = (n: number) => String(n).padStart(2, '0');
const fmtTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const fmtDate = (d: Date) => d.toDateString();

interface SimResult { output: string; isCommand: true }

export function simulateCommand(raw: string): SimResult | null {
  const input = raw.trim();
  const lower = input.toLowerCase();
  const parts = input.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  // ---- Bash/Shell commands ----
  if (cmd === 'ls' || cmd === 'dir') {
    return { isCommand: true, output: `Desktop  Documents  Downloads  portfolio  node_modules  src  README.md  package.json` };
  }
  if (cmd === 'pwd') {
    return { isCommand: true, output: `/home/mahatir/portfolio` };
  }
  if (cmd === 'whoami') {
    return { isCommand: true, output: `mahatir` };
  }
  if (cmd === 'date') {
    return { isCommand: true, output: `${fmtDate(now())} ${fmtTime(now())} BDT` };
  }
  if (cmd === 'uname') {
    const flag = args[0] || '';
    if (flag === '-a') return { isCommand: true, output: `Darwin Mahatirs-MacBook-Pro.local 23.5.0 Darwin Kernel Version 23.5.0 arm64 arm` };
    return { isCommand: true, output: `Darwin` };
  }
  if (cmd === 'clear') {
    return { isCommand: true, output: `__CLEAR__` };
  }
  if (cmd === 'echo') {
    return { isCommand: true, output: args.join(' ').replace(/^['"]|['"]$/g, '') };
  }
  if (cmd === 'cat') {
    if (args[0] === 'README.md') return { isCommand: true, output: `# Mahatir Ahmed Tusher's Portfolio\n\nBuilt with Astro + React + TypeScript\nRun: npm run dev\n` };
    if (args[0] === 'package.json') return { isCommand: true, output: `{ "name": "portfolio", "version": "1.0.0", "scripts": { "dev": "astro dev" } }` };
    return { isCommand: true, output: args[0] ? `cat: ${args[0]}: No such file or directory` : `cat: missing operand` };
  }
  if (cmd === 'mkdir') {
    return { isCommand: true, output: args[0] ? `` : `mkdir: missing operand` };
  }
  if (cmd === 'touch') {
    return { isCommand: true, output: args[0] ? `` : `touch: missing file operand` };
  }
  if (cmd === 'rm') {
    return { isCommand: true, output: args[0] ? `` : `rm: missing operand` };
  }
  if (cmd === 'cp' || cmd === 'mv') {
    return { isCommand: true, output: args.length >= 2 ? `` : `${cmd}: missing destination` };
  }
  if (cmd === 'grep') {
    return { isCommand: true, output: `(simulated) No matches found for "${args[0]}" in ${args[1] || 'stdin'}` };
  }
  if (cmd === 'find') {
    return { isCommand: true, output: `./src/components/global/MacTerminal.tsx\n./src/layouts/AppLayout.tsx` };
  }
  if (cmd === 'ps' || lower === 'ps aux') {
    return { isCommand: true, output: `PID   TTY  TIME     CMD\n  1   s001 0:00.10  npm run dev\n  89  s002 0:02.33  node\n 102  s003 0:00.01  zsh` };
  }
  if (cmd === 'top' || cmd === 'htop') {
    return { isCommand: true, output: `Processes: 312 total, 3 running\nLoad Avg: 1.23, 1.05, 0.98\nCPU usage: 12.5% user, 4.2% sys\nPhysMemory: 16 GB used: 8.3 GB` };
  }
  if (cmd === 'kill') {
    return { isCommand: true, output: args[0] ? `` : `kill: usage: kill [-s sigspec] pid` };
  }
  if (cmd === 'ping') {
    const host = args[0] || 'localhost';
    return { isCommand: true, output: `PING ${host}: 56 data bytes\n64 bytes from ${host}: icmp_seq=0 ttl=64 time=0.432 ms\n64 bytes from ${host}: icmp_seq=1 ttl=64 time=0.381 ms\n--- ${host} ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss` };
  }
  if (cmd === 'curl' || cmd === 'wget') {
    return { isCommand: true, output: `(simulated) Fetching ${args[0] || 'URL'}...\n200 OK\nContent-Type: application/json\n{"status":"ok"}` };
  }
  if (cmd === 'ssh') {
    return { isCommand: true, output: `ssh: connect to host ${args[0] || 'host'} port 22: Connection refused` };
  }
  if (cmd === 'git') {
    const sub = args[0];
    if (sub === 'status') return { isCommand: true, output: `On branch main\nYour branch is up to date with 'origin/main'.\nnothing to commit, working tree clean` };
    if (sub === 'log') return { isCommand: true, output: `commit a3f9d12 (HEAD -> main)\nAuthor: Mahatir Ahmed Tusher <mahatirtusher@gmail.com>\nDate: ${fmtDate(now())}\n\n    feat: add iMessage chatbot with session history` };
    if (sub === 'branch') return { isCommand: true, output: `* main\n  dev\n  feature/imessage-chat` };
    if (sub === 'diff') return { isCommand: true, output: `(simulated) No changes detected in working tree.` };
    if (sub === 'init') return { isCommand: true, output: `Initialized empty Git repository in ./` };
    if (sub === 'clone') return { isCommand: true, output: `Cloning into '${args[1] || 'repo'}'...\nremote: Counting objects: 100% done.\nReceiving objects: 100% done.` };
    if (sub === 'add') return { isCommand: true, output: `` };
    if (sub === 'commit') return { isCommand: true, output: `[main a4c1e22] ${args.slice(2).join(' ') || 'update'}\n 1 file changed, 1 insertion(+)` };
    if (sub === 'push') return { isCommand: true, output: `Everything up-to-date` };
    if (sub === 'pull') return { isCommand: true, output: `Already up to date.` };
    return { isCommand: true, output: `usage: git [--version] [--help] <command> [<args>]` };
  }
  if (cmd === 'npm') {
    const sub = args[0];
    if (sub === 'install' || sub === 'i') return { isCommand: true, output: `added 312 packages in 3.2s\n\n312 packages are looking for funding\n  run \`npm fund\` for details` };
    if (sub === 'run') return { isCommand: true, output: `> portfolio@1.0.0 ${args[1]}\n> astro ${args[1]}\n\n  🚀  astro  v4.x.x started\n  http://localhost:4321` };
    if (sub === 'start') return { isCommand: true, output: `Starting server...\nListening on http://localhost:3000` };
    if (sub === 'test') return { isCommand: true, output: `> portfolio@1.0.0 test\nNo tests specified` };
    if (sub === 'list' || sub === 'ls') return { isCommand: true, output: `portfolio@1.0.0\n├── astro@4.x.x\n├── react@18.x.x\n└── framer-motion@11.x.x` };
    return { isCommand: true, output: `npm: '${sub || ''}' is not an npm command.` };
  }
  if (cmd === 'npx') {
    return { isCommand: true, output: `(simulated) Running npx ${args.join(' ')}...\nDone!` };
  }
  if (cmd === 'node') {
    if (!args[0]) return { isCommand: true, output: `Welcome to Node.js v20.11.0.\nType ".exit" to exit the REPL.` };
    return { isCommand: true, output: `(simulated) Running ${args[0]}...` };
  }
  if (cmd === 'python' || cmd === 'python3') {
    if (!args[0]) return { isCommand: true, output: `Python 3.11.5 (main)\nType "help", "copyright", "credits" or "license" for more information.\n>>>` };
    if (args[0] === '--version' || args[0] === '-V') return { isCommand: true, output: `Python 3.11.5` };
    return { isCommand: true, output: `(simulated) Running ${args[0]}...\nDone.` };
  }
  if (cmd === 'pip' || cmd === 'pip3') {
    if (args[0] === 'install') return { isCommand: true, output: `Collecting ${args.slice(1).join(' ')}\n  Downloading...\nSuccessfully installed ${args.slice(1).join(' ')}` };
    if (args[0] === 'list') return { isCommand: true, output: `Package    Version\n---------- -------\nnumpy      1.26.4\npandas     2.2.1\nscikit-learn 1.4.2\ntorch      2.3.0` };
    return { isCommand: true, output: `pip ${args[0] || ''}: unknown command` };
  }
  if (cmd === 'conda') {
    if (args[0] === 'activate') return { isCommand: true, output: `(${args[1] || 'base'}) activated.` };
    if (args[0] === 'list') return { isCommand: true, output: `# packages in environment at ~/miniconda3:\nnumpy 1.26.4\npandas 2.2.1` };
    return { isCommand: true, output: `(simulated) conda ${args.join(' ')} done.` };
  }
  if (cmd === 'docker') {
    if (args[0] === 'ps') return { isCommand: true, output: `CONTAINER ID   IMAGE         COMMAND          CREATED        STATUS\na1b2c3d4e5f6   nginx:latest  "nginx -g ..."   2 hours ago    Up 2 hours` };
    if (args[0] === 'images') return { isCommand: true, output: `REPOSITORY   TAG       IMAGE ID       CREATED\nnginx        latest    abc123def456   2 days ago\nnode         18-alpine def456abc123   5 days ago` };
    if (args[0] === 'run') return { isCommand: true, output: `(simulated) Container started: ${args.slice(1).join(' ')}` };
    if (args[0] === 'build') return { isCommand: true, output: `(simulated) Building image...\nSuccessfully built abc123` };
    return { isCommand: true, output: `Usage: docker [OPTIONS] COMMAND` };
  }
  if (cmd === 'kubectl' || cmd === 'k8s') {
    return { isCommand: true, output: `NAME                     READY   STATUS    RESTARTS   AGE\nmy-pod-6b7d5c9f4-xj2hl   1/1     Running   0          3d` };
  }
  if (cmd === 'code' || cmd === 'vim' || cmd === 'nano' || cmd === 'nvim') {
    return { isCommand: true, output: `(simulated) Opening ${args[0] || 'file'} in ${cmd}...` };
  }
  if (cmd === 'brew') {
    if (args[0] === 'install') return { isCommand: true, output: `==> Installing ${args.slice(1).join(' ')}\n🍺  /usr/local/Cellar/${args[1]}: installed successfully` };
    if (args[0] === 'list') return { isCommand: true, output: `git\nnode\npython@3.11\nffmpeg` };
    return { isCommand: true, output: `brew ${args[0] || ''}: unknown command` };
  }
  if (cmd === 'apt' || cmd === 'apt-get') {
    if (args[0] === 'install') return { isCommand: true, output: `Reading package lists... Done\nBuilding dependency tree... Done\nThe following packages will be installed: ${args.slice(1).join(' ')}\nDo you want to continue? [Y/n] Y\nSetting up ${args.slice(1).join(' ')} ... done` };
    if (args[0] === 'update') return { isCommand: true, output: `Hit:1 http://archive.ubuntu.com/ubuntu focal InRelease\nReading package lists... Done` };
    return { isCommand: true, output: `E: Invalid operation ${args[0] || ''}` };
  }
  if (cmd === 'choco') {
    return { isCommand: true, output: `(simulated) Chocolatey v1.2.0\nInstalling ${args.slice(1).join(' ')}...\nDone!` };
  }
  if (cmd === 'winget') {
    return { isCommand: true, output: `(simulated) Found ${args.slice(1).join(' ')}\nDownloading...\nSuccessfully installed.` };
  }
  if (cmd === 'powershell' || cmd === 'pwsh') {
    return { isCommand: true, output: `Windows PowerShell v7.3\nCopyright (C) Microsoft Corporation. All rights reserved.` };
  }
  if (cmd === 'java') {
    if (args[0] === '--version' || args[0] === '-version') return { isCommand: true, output: `openjdk 17.0.10 2024-01-16\nOpenJDK Runtime Environment` };
    return { isCommand: true, output: `(simulated) Running Java: ${args.join(' ')}` };
  }
  if (cmd === 'javac') {
    return { isCommand: true, output: args[0] ? `Compiled ${args[0]} successfully.` : `error: no source files` };
  }
  if (cmd === 'go') {
    if (args[0] === 'run') return { isCommand: true, output: `(simulated) Running Go program: ${args.slice(1).join(' ')}` };
    if (args[0] === 'build') return { isCommand: true, output: `Build successful.` };
    if (args[0] === 'version') return { isCommand: true, output: `go version go1.22.0 darwin/arm64` };
    return { isCommand: true, output: `(simulated) go ${args.join(' ')}` };
  }
  if (cmd === 'cargo') {
    if (args[0] === 'build') return { isCommand: true, output: `   Compiling hello_rust v0.1.0\n    Finished dev profile in 1.23s` };
    if (args[0] === 'run') return { isCommand: true, output: `   Compiling hello_rust v0.1.0\n    Finished dev profile in 1.23s\n     Running target/debug/hello_rust` };
    return { isCommand: true, output: `error: no such subcommand: '${args[0]}'` };
  }
  if (cmd === 'rustc') {
    return { isCommand: true, output: args[0] ? `(simulated) Compiled ${args[0]}` : `error: no input filenames given` };
  }
  if (cmd === 'gcc' || cmd === 'g++' || cmd === 'clang') {
    return { isCommand: true, output: args[0] ? `` : `${cmd}: no input files` };
  }
  if (cmd === 'make') {
    return { isCommand: true, output: `(simulated)\ngcc -Wall -o main main.c\nBuild finished.` };
  }
  if (cmd === 'cmake') {
    return { isCommand: true, output: `-- The C compiler identification is GNU 11.4.0\n-- Build files have been written to: ./build` };
  }
  if (cmd === 'yarn') {
    if (args[0] === 'add') return { isCommand: true, output: `success Saved ${args.slice(1).join(', ')} to package.json` };
    if (args[0] === 'install') return { isCommand: true, output: `yarn install v1.22.19\n[1/4] Resolving packages...\nsuccess Saved lockfile.` };
    return { isCommand: true, output: `yarn run v1.22.19` };
  }
  if (cmd === 'pnpm') {
    return { isCommand: true, output: `(simulated) pnpm ${args.join(' ')} done.` };
  }
  if (cmd === 'deno') {
    return { isCommand: true, output: `(simulated) Deno 1.42.0\nRunning ${args.join(' ')}` };
  }
  if (cmd === 'bun') {
    return { isCommand: true, output: `(simulated) bun v1.1.0 darwin arm64\n${args.join(' ')} done.` };
  }
  if (cmd === 'ssh-keygen') {
    return { isCommand: true, output: `Generating public/private rsa key pair.\nYour key has been saved in /home/mahatir/.ssh/id_rsa.pub` };
  }
  if (cmd === 'env') {
    return { isCommand: true, output: `HOME=/home/mahatir\nPATH=/usr/local/bin:/usr/bin:/bin\nUSER=mahatir\nSHELL=/bin/zsh\nNODE_ENV=development` };
  }
  if (cmd === 'export') {
    return { isCommand: true, output: `` };
  }
  if (cmd === 'history') {
    return { isCommand: true, output: `  1  ls\n  2  cd portfolio\n  3  npm run dev\n  4  git status\n  5  git log --oneline` };
  }
  if (cmd === 'man') {
    return { isCommand: true, output: `No manual entry for ${args[0] || ''}.\nTry 'help ${args[0] || ''}' instead.` };
  }
  if (cmd === 'help' || cmd === '--help' || cmd === '-h') {
    return { isCommand: true, output: `Available commands: ls, cd, pwd, echo, cat, git, npm, python, node, docker, help, clear, date, whoami, uname, ping, curl, history, env, vim, code\nThis is Mahatir's portfolio terminal — type questions too!` };
  }
  if (cmd === 'exit' || cmd === 'quit' || cmd === 'logout') {
    return { isCommand: true, output: `logout\n[Process completed]` };
  }
  if (cmd === 'cd') {
    const dir = args[0] || '~';
    return { isCommand: true, output: `` }; // cd has no output on success
  }
  if (cmd === 'sleep') {
    return { isCommand: true, output: `` };
  }
  if (lower.startsWith('sudo ')) {
    const rest = lower.slice(5);
    const innerResult = simulateCommand(rest);
    if (innerResult) return { isCommand: true, output: `[sudo] password for mahatir: \n${innerResult.output}` };
    return { isCommand: true, output: `[sudo] password for mahatir: \nSorry, user mahatir is not in the sudoers file.` };
  }

  // ---- If it matches a known shell pattern but no specific match ----
  // Patterns: starts with ./ or sh or bash execution
  if (cmd.startsWith('./') || cmd === 'bash' || cmd === 'sh' || cmd === 'zsh') {
    return { isCommand: true, output: `(simulated) Running ${input}...\nDone.` };
  }

  // Not a command — let LLM handle
  return null;
}
