(() => {
    const STORAGE_KEY = "basement-forensics-state";

    const PASSWORDS = {
        player1: "velvetharbor",
        player2: "ironcircuit",
        player3: "orchidglow",
        player4: "staticriver",
        player5: "cobaltvista",
        player6: "glacierfoil",
        player7: "ashenparallax",
        player8: "monolithtape",
    };

    const ENV_TEMPLATE = {
        SHELL: "/bin/bash",
        TERM: "xterm-256color",
        PROJECT_CODENAME: "BLACKSWAN",
    };

    const state = {
        level: 0,
        user: "player0",
        cwd: "/home/player0",
        pendingSsh: null,
    };

    function dir(readLevel, children = {}) {
        return {
            type: "dir",
            readLevel,
            children,
        };
    }

    function file(content, readLevel) {
        return {
            type: "file",
            readLevel,
            content,
        };
    }

    function normalizeKey(key) {
        return String(key || "").toLowerCase().replace(/[^a-z]/g, "");
    }

    function shiftCaesar(text, shift) {
        return String(text)
            .split("")
            .map((character) => {
                const code = character.charCodeAt(0);
                if (code >= 65 && code <= 90) {
                    return String.fromCharCode(((code - 65 + shift + 2600) % 26) + 65);
                }
                if (code >= 97 && code <= 122) {
                    return String.fromCharCode(((code - 97 + shift + 2600) % 26) + 97);
                }
                return character;
            })
            .join("");
    }

    function rot13(text) {
        return shiftCaesar(text, 13);
    }

    function vigenereEncode(text, key) {
        const cleanKey = normalizeKey(key);
        if (!cleanKey.length) {
            return text;
        }

        let keyIndex = 0;

        return String(text)
            .split("")
            .map((character) => {
                const code = character.charCodeAt(0);
                if (code >= 65 && code <= 90) {
                    const keyShift = cleanKey[keyIndex % cleanKey.length].charCodeAt(0) - 97;
                    keyIndex += 1;
                    return String.fromCharCode(((code - 65 + keyShift) % 26) + 65);
                }
                if (code >= 97 && code <= 122) {
                    const keyShift = cleanKey[keyIndex % cleanKey.length].charCodeAt(0) - 97;
                    keyIndex += 1;
                    return String.fromCharCode(((code - 97 + keyShift) % 26) + 97);
                }
                return character;
            })
            .join("");
    }

    function buildPlayfairGrid(key) {
        const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
        const sequence = `${normalizeKey(key).toUpperCase().replace(/J/g, "I")}${alphabet}`;
        const grid = [];
        const seen = new Set();

        for (const character of sequence) {
            if (character < "A" || character > "Z") {
                continue;
            }
            if (character === "J") {
                continue;
            }
            if (!seen.has(character)) {
                seen.add(character);
                grid.push(character);
            }
        }

        return grid;
    }

    function locateInGrid(grid, character) {
        const index = grid.indexOf(character);
        return {
            row: Math.floor(index / 5),
            col: index % 5,
        };
    }

    function chunkText(text, size) {
        const parts = [];
        for (let index = 0; index < text.length; index += size) {
            parts.push(text.slice(index, index + size));
        }
        return parts.join("\n");
    }

    function playfairEncode(text, key) {
        const grid = buildPlayfairGrid(key);
        const letters = String(text)
            .toUpperCase()
            .replace(/J/g, "I")
            .replace(/[^A-Z]/g, "");
        const pairs = [];

        for (let index = 0; index < letters.length;) {
            const first = letters[index];
            const second = letters[index + 1];

            if (!second) {
                pairs.push([first, "X"]);
                index += 1;
                continue;
            }

            if (first === second) {
                pairs.push([first, "X"]);
                index += 1;
                continue;
            }

            pairs.push([first, second]);
            index += 2;
        }

        const encoded = pairs
            .map(([first, second]) => {
                const left = locateInGrid(grid, first);
                const right = locateInGrid(grid, second);

                if (left.row === right.row) {
                    return (
                        grid[left.row * 5 + ((left.col + 1) % 5)] +
                        grid[right.row * 5 + ((right.col + 1) % 5)]
                    );
                }

                if (left.col === right.col) {
                    return (
                        grid[((left.row + 1) % 5) * 5 + left.col] +
                        grid[((right.row + 1) % 5) * 5 + right.col]
                    );
                }

                return grid[left.row * 5 + right.col] + grid[right.row * 5 + left.col];
            })
            .join("");

        return chunkText(encoded, 40);
    }

    function xorToHex(plaintext, key) {
        const textBytes = new TextEncoder().encode(plaintext);
        const keyBytes = new TextEncoder().encode(key);
        const hex = Array.from(textBytes, (byte, index) => {
            const keyByte = keyBytes[index % keyBytes.length];
            return (byte ^ keyByte).toString(16).padStart(2, "0");
        }).join("");

        return chunkText(hex, 32);
    }

    function buildSyslog() {
        const lines = [];

        for (let index = 1; index <= 50; index += 1) {
            const minute = String(10 + Math.floor(index / 6)).padStart(2, "0");
            const second = String((index * 7) % 60).padStart(2, "0");

            if (index === 27) {
                const encrypted = shiftCaesar("player2 password is ironcircuit", 7);
                lines.push(`May 13 10:${minute}:${second} oldkernel ERROR ${encrypted}`);
                continue;
            }

            const tags = ["INFO", "DEBUG", "NOTICE", "TRACE", "WARN"];
            const messages = [
                "fan speed normalized",
                "cache sweep completed",
                "scheduler heartbeat received",
                "thermal sensor within range",
                "disk health check passed",
            ];
            const tag = tags[index % tags.length];
            const message = messages[index % messages.length];
            lines.push(`May 13 10:${minute}:${second} oldkernel ${tag} ${message}`);
        }

        return lines.join("\n");
    }

    const level1Cipher = rot13("The password for player1 is velvetharbor.");

    const level3Key = "BASILISK";
    const level3Cipher = vigenereEncode(
        [
            "Subject: relay status",
            "The hidden keyword is BASILISK.",
            "Player3 password is orchidglow.",
            "Delete this draft after reading.",
        ].join("\n"),
        level3Key,
    );

    const level4Cipher = vigenereEncode(
        [
            "Backup note:",
            "The bash history key is ORCHID.",
            "Player4 password is staticriver.",
        ].join("\n"),
        "ORCHID",
    );

    const level5Cipher = playfairEncode("The player5 password is cobaltvista.", "SILVERSPARKVAULT");

    const level6Cipher = playfairEncode(
        [
            "[01:11] <volt> the hallway audio is clean",
            "[01:12] <moss> did you get the player6 password?",
            "[01:13] <volt> yes, it is glacierfoil",
            "[01:14] <moss> perfect, keep the relay quiet",
        ].join("\n"),
        ENV_TEMPLATE.PROJECT_CODENAME,
    );

    const dictWords = [
        "amber lantern cipher",
        "atlas",
        "basalt",
        "bramble",
        "cinder",
        "delta",
        "ember",
        "fathom",
    ].join("\n");

    const level7Cipher = xorToHex("player7 password is ashenparallax", dictWords.slice(0, 20));

    const sshdConfig = [
        "# OpenSSH server configuration file",
        "Port 2222",
        "PasswordAuthentication yes",
        "PermitRootLogin no",
        "LogLevel VERBOSE",
        "MaxAuthTries 3",
    ].join("\n");

    const level8Cipher = xorToHex("player8 password is monolithtape", sshdConfig.slice(0, 50));

    const historyText = [
        "ls -la",
        "cd /tmp",
        'echo "ORCHID" > /dev/null',
        "tar -tf backup.tar",
        "logout",
    ].join("\n");

    const VFS = dir(0, {
        home: dir(0, {
            player0: dir(0, {
                "readme.txt": file(level1Cipher, 0),
            }),
            player1: dir(1, {
                "password.txt": file(`player1 password: ${PASSWORDS.player1}`, 1),
            }),
            player2: dir(2, {
                "draft_email.txt": file(level3Cipher, 2),
                ".notes": dir(2, {
                    "reminder.md": file(`Keyword: ${level3Key}\nUse the keyword to decode the draft email.`, 2),
                }),
            }),
            player3: dir(3, {
                ".bash_history": file(historyText, 3),
            }),
            player4: dir(4, {}),
            player5: dir(5, {
                downloads: dir(5, {
                    "irc_log.txt": file(level6Cipher, 5),
                }),
            }),
            player6: dir(6, {
                "vault.bin": file(level7Cipher, 6),
            }),
            player7: dir(7, {
                "final_payload.enc": file(level8Cipher, 7),
            }),
            player8: dir(8, {}),
        }),
        var: dir(1, {
            log: dir(1, {
                syslog: file(buildSyslog(), 1),
            }),
        }),
        tmp: dir(3, {
            "backup_enc.bak": file(level4Cipher, 3),
        }),
        etc: dir(4, {
            "motd.old": file(level5Cipher, 4),
            ssh: dir(7, {
                "sshd_config": file(sshdConfig, 7),
            }),
        }),
        opt: dir(4, {
            data: dir(4, {
                part1: file("SILVER", 4),
                part2: file("SPARK", 4),
                part3: file("VAULT", 4),
            }),
        }),
        usr: dir(6, {
            share: dir(6, {
                dict: dir(6, {
                    words: file(dictWords, 6),
                }),
            }),
        }),
    });

    function loadState() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (!parsed || typeof parsed !== "object") {
                return;
            }

            if (Number.isInteger(parsed.level)) {
                state.level = Math.max(0, Math.min(8, parsed.level));
                state.user = `player${state.level}`;
            }

            if (typeof parsed.cwd === "string") {
                state.cwd = parsed.cwd;
            }
        } catch (error) {
            return;
        }
    }

    function saveState() {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                level: state.level,
                cwd: state.cwd,
            }),
        );
    }

    function currentEnv() {
        return {
            ...ENV_TEMPLATE,
            USER: state.user,
            HOME: `/home/${state.user}`,
            PWD: state.cwd,
            LEVEL: String(state.level),
        };
    }

    function splitCommand(input) {
        const matches = String(input).trim().match(/"[^"]*"|'[^']*'|\S+/g);
        if (!matches) {
            return [];
        }

        return matches.map((token) => {
            if (
                (token.startsWith('"') && token.endsWith('"')) ||
                (token.startsWith("'") && token.endsWith("'"))
            ) {
                return token.slice(1, -1);
            }
            return token;
        });
    }

    function resolvePath(inputPath, workingDirectory = state.cwd) {
        if (!inputPath || inputPath === ".") {
            return workingDirectory;
        }

        const isAbsolute = inputPath.startsWith("/");
        const parts = (isAbsolute ? inputPath : `${workingDirectory}/${inputPath}`)
            .split("/")
            .filter(Boolean);
        const resolved = [];

        for (const part of parts) {
            if (part === ".") {
                continue;
            }

            if (part === "..") {
                resolved.pop();
                continue;
            }

            resolved.push(part);
        }

        return resolved.length ? `/${resolved.join("/")}` : "/";
    }

    function walkPath(path) {
        if (path === "/") {
            return { node: VFS, path: "/" };
        }

        const parts = path.split("/").filter(Boolean);
        let node = VFS;
        let currentPath = "";

        for (const part of parts) {
            if (!node || node.type !== "dir") {
                return null;
            }

            node = node.children[part];
            currentPath += `/${part}`;

            if (!node) {
                return null;
            }
        }

        return { node, path: currentPath || "/" };
    }

    function canRead(node) {
        return node && typeof node.readLevel === "number" && node.readLevel <= state.level;
    }

    function ensureCurrentDirectory(term) {
        const current = walkPath(state.cwd);
        if (!current || current.node.type !== "dir" || !canRead(current.node)) {
            state.cwd = `/home/${state.user}`;
            saveState();
            term.set_prompt(makePrompt());
        }
    }

    function makePrompt() {
        return `${state.user}:${state.cwd}$ `;
    }

    function listDirectory(path, showHidden) {
        const target = walkPath(path);
        if (!target) {
            return null;
        }

        if (target.node.type !== "dir") {
            return { error: "not a directory" };
        }

        if (!canRead(target.node)) {
            return { error: "permission denied" };
        }

        const entries = Object.entries(target.node.children)
            .filter(([name]) => showHidden || !name.startsWith("."))
            .filter(([, child]) => canRead(child))
            .map(([name, child]) => `${name}${child.type === "dir" ? "/" : ""}`)
            .sort((left, right) => left.localeCompare(right));

        return entries;
    }

    function readFile(path) {
        const target = walkPath(path);
        if (!target) {
            return { error: "no such file or directory" };
        }

        if (target.node.type === "dir") {
            return { error: "is a directory" };
        }

        if (!canRead(target.node)) {
            return { error: "permission denied" };
        }

        return { content: target.node.content };
    }

    function printHelp(term) {
        term.echo(
            [
                "available commands:",
                "  ls [-la] [path]        list readable files and directories",
                "  cd [path]              change directory",
                "  cat [file]             display file contents",
                "  grep [pattern] [file]  search readable file text",
                "  env | printenv         show environment variables",
                "  ssh playerX [password] authenticate into the next level",
                "  help                   show this list",
            ].join("\n"),
        );
    }

    function showEnvironment(term) {
        const environment = currentEnv();
        const keys = Object.keys(environment).sort();
        term.echo(keys.map((key) => `${key}=${environment[key]}`).join("\n"));
    }

    function showReward(term) {
        term.echo(
            [
                "",
                "                    _________________________________",
                "               ____/=================================\\____",
                "              /____/___________________________________\\__\\",
                "             /____/   .---------------------------.      \\\\__\\",
                "            /____/    |   RETRO 3.5 INCH FLOPPY   |       \\\\__\\",
                "           /____/     |                           |        \\\\__\\",
                "          /____/      |   _______________         |         \\\\__\\",
                "         /____/       |  |               |        |          \\\\__\\",
                "        /____/        |  |   1995 HEIST   |        |           \\\\__\\",
                "       /____/         |  |_______________|        |            \\\\__\\",
                "      /____/          |   ______   ______         |             \\\\__\\",
                "     /____/           |  |  []  | |  []  |        |              \\\\__\\",
                "    /____/            |  |______| |______|        |               \\\\__\\",
                "   /____/             |     ____      ____        |                \\\\__\\",
                "  /____/              |    / __ \    / __ \       |                 \\\\__\\",
                " /____/               |   / /  \ \  / /  \ \      |                  \\\\__\\",
                "/____/________________|__/ /____\ \/ /____\ \____|___________________\\__\\",
                "|    |                /_______________________________________________/  |",
                "|____|               /_______________________________________________/   |",
                "",
                "MANIFESTO OF THE 1995 DIGITAL HEIST",
                "1. Archive the noise.",
                "2. Keep the signal hidden in plain text.",
                "3. Treat every log line like a confession.",
                "4. Never trust a prompt that looks too clean.",
                "5. Leave the system better documented than you found it.",
                "6. A forgotten disk can still carry a revolution.",
                "7. The final payload is the story you leave behind.",
                "",
                "Grand prize unlocked. The basement laptop is yours now.",
            ].join("\n"),
        );
    }

    function authenticateSsh(targetUser, password, term) {
        const expected = PASSWORDS[targetUser];

        if (!expected) {
            term.error(`ssh: unknown user ${targetUser}`);
            return;
        }

        if (password !== expected) {
            term.error("Permission denied, please try again.");
            state.pendingSsh = null;
            term.set_prompt(makePrompt());
            return;
        }

        state.level = Number(targetUser.replace("player", ""));
        state.user = targetUser;
        state.cwd = `/home/${targetUser}`;
        state.pendingSsh = null;
        saveState();
        term.set_prompt(makePrompt());
        term.echo(`Welcome to ${targetUser}.`);

        if (targetUser === "player8") {
            showReward(term);
        }
    }

    function requestPassword(targetUser, term) {
        state.pendingSsh = targetUser;
        saveState();

        if (typeof term.push === "function") {
            term.push(
                (password) => {
                    term.pop();
                    authenticateSsh(targetUser, password, term);
                },
                {
                    prompt: `password for ${targetUser}: `,
                    name: "ssh-password",
                    greetings: false,
                },
            );
            return;
        }

        term.echo(`password for ${targetUser}:`);
        term.set_prompt("password> ");
    }

    function handleLs(args, term) {
        const flags = args.filter((argument) => argument.startsWith("-"));
        const positional = args.filter((argument) => !argument.startsWith("-"));
        const path = positional[0] ? resolvePath(positional[0]) : state.cwd;
        const showHidden = flags.some((flag) => flag.includes("a"));
        const result = listDirectory(path, showHidden);

        if (!result) {
            term.error("ls: no such file or directory");
            return;
        }

        if (result.error) {
            term.error(`ls: ${result.error}`);
            return;
        }

        term.echo(result.length ? result.join("  ") : "");
    }

    function handleCd(args, term) {
        const destination = args[0] ? resolvePath(args[0]) : `/home/${state.user}`;
        const target = walkPath(destination);

        if (!target) {
            term.error("cd: no such file or directory");
            return;
        }

        if (target.node.type !== "dir") {
            term.error("cd: not a directory");
            return;
        }

        if (!canRead(target.node)) {
            term.error("cd: permission denied");
            return;
        }

        state.cwd = destination;
        saveState();
        term.set_prompt(makePrompt());
    }

    function handleCat(args, term) {
        const targetPath = args[0] ? resolvePath(args[0]) : null;
        if (!targetPath) {
            term.error("cat: missing file operand");
            return;
        }

        const result = readFile(targetPath);
        if (result.error) {
            term.error(`cat: ${result.error}`);
            return;
        }

        term.echo(result.content);
    }

    function handleGrep(args, term) {
        if (args.length < 2) {
            term.error("grep: usage: grep [pattern] [file]");
            return;
        }

        const pattern = args[0];
        const filePath = resolvePath(args[1]);
        const result = readFile(filePath);

        if (result.error) {
            term.error(`grep: ${result.error}`);
            return;
        }

        const matches = result.content
            .split("\n")
            .filter((line) => line.includes(pattern));

        term.echo(matches.join("\n"));
    }

    function handleSsh(args, term) {
        if (!args[0]) {
            term.error("ssh: usage: ssh playerX [password]");
            return;
        }

        const targetUser = args[0];
        if (!/^player[0-8]$/.test(targetUser)) {
            term.error(`ssh: unknown user ${targetUser}`);
            return;
        }

        if (args[1]) {
            authenticateSsh(targetUser, args[1], term);
            return;
        }

        requestPassword(targetUser, term);
    }

    function processPendingSsh(input, term) {
        const targetUser = state.pendingSsh;
        state.pendingSsh = null;
        saveState();
        authenticateSsh(targetUser, input, term);
    }

    function processCommand(command, term) {
        const input = String(command || "").trim();
        if (!input) {
            return;
        }

        ensureCurrentDirectory(term);

        if (state.pendingSsh) {
            processPendingSsh(input, term);
            return;
        }

        const tokens = splitCommand(input);
        if (!tokens.length) {
            return;
        }

        const [cmd, ...args] = tokens;

        switch (cmd) {
            case "help":
                printHelp(term);
                break;
            case "ls":
                handleLs(args, term);
                break;
            case "cd":
                handleCd(args, term);
                break;
            case "cat":
                handleCat(args, term);
                break;
            case "grep":
                handleGrep(args, term);
                break;
            case "env":
            case "printenv":
                showEnvironment(term);
                break;
            case "ssh":
                handleSsh(args, term);
                break;
            default:
                term.error(`command not found: ${cmd}`);
                break;
        }
    }

    function startTerminal() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (parsed && typeof parsed === "object") {
                if (Number.isInteger(parsed.level)) {
                    state.level = Math.max(0, Math.min(8, parsed.level));
                    state.user = `player${state.level}`;
                }

                if (typeof parsed.cwd === "string") {
                    state.cwd = parsed.cwd;
                }
            }
        } catch (error) {
            state.level = 0;
            state.user = "player0";
            state.cwd = "/home/player0";
        }

        if (!state.cwd || !walkPath(state.cwd)) {
            state.cwd = `/home/${state.user}`;
        }

        const terminal = $("#terminal").terminal(processCommand, {
            greetings: false,
            prompt: makePrompt(),
            exit: false,
            keydown: function (event) {
                if (event.key === "Tab") {
                    event.preventDefault();
                }
            },
        });

        terminal.echo("The Basement Forensics recovered shell online.");
        terminal.echo("Type help for command hints.");
        terminal.set_prompt(makePrompt());

        if (state.level === 8) {
            terminal.echo("Recovered player8 access is still active.");
            showReward(terminal);
        }
    }

    $(startTerminal);
})();