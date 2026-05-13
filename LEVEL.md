# The Basement Forensics - Level Guide

A hacker's manual for breaking into each level of the basement laptop. Each level requires you to find a password by solving a cipher or discovering a hidden key.

---

## Level 1: Caesar Cipher (ROT-13)

**Objective:** Find the password for player1.

**Ciphertext Location:** `/home/player0/readme.txt`

**Cipher Type:** ROT-13 (Caesar shift by 13 positions)

**Hints:**

1. Read the file with `cat /home/player0/readme.txt` to see the encrypted message.
2. ROT-13 shifts each letter 13 positions forward in the alphabet (A→N, B→O, etc.).
3. Since ROT-13 applied twice gives the original text, decryption is the same as encryption.
4. You can manually apply ROT-13 or use an online tool.
5. The decrypted text will contain the password for player1.

**How to Proceed:**

```
cat /home/player0/readme.txt
ssh player1 [decrypted_password]
```

---

## Level 2: Caesar Cipher (Shift +7)

**Objective:** Find the password for player2.

**Ciphertext Location:** `/var/log/syslog` (50 lines of fake system logs)

**Cipher Type:** Caesar shift by +7 positions

**Key Hint:** One line in the syslog contains an "ERROR" message with the encrypted password.

**Hints:**

1. The syslog file has 50 lines of normal system messages.
2. Use `grep ERROR /var/log/syslog` to find the line containing the encrypted password.
3. The ERROR line will show a Caesar-shifted string.
4. Apply a reverse Caesar shift of -7 (or equivalently, +19) to decrypt it.
5. Manually shift each letter or use a Caesar decoder tool.
6. The decoded message will contain the password for player2.

**How to Proceed:**

```
grep ERROR /var/log/syslog
ssh player2 [decrypted_password]
```

---

## Level 3: Vigenère Cipher

**Objective:** Find the password for player3.

**Ciphertext Location:** `/home/player2/draft_email.txt`

**Key Location:** `/home/player2/.notes/reminder.md` (hidden directory)

**Cipher Type:** Vigenère cipher

**Hints:**

1. First, use `ls -la` in `/home/player2` to see all files, including hidden ones (files starting with a dot).
2. You'll find a hidden `.notes` directory. Enter it with `cd .notes`.
3. Read `reminder.md` with `cat reminder.md` to find the keyword needed to decrypt the email.
4. Once you have the keyword, read the draft email: `cat /home/player2/draft_email.txt`.
5. Use a Vigenère cipher decoder online with the keyword to decrypt the email.
6. The decrypted email will contain the password for player3.

**How to Proceed:**

```
ls -la
cd .notes
cat reminder.md
cd ..
cat draft_email.txt
ssh player3 [decrypted_password]
```

---

## Level 4: Vigenère Cipher

**Objective:** Find the password for player4.

**Ciphertext Location:** `/tmp/backup_enc.bak`

**Key Location:** `/home/player3/.bash_history` (hidden file)

**Cipher Type:** Vigenère cipher

**Hints:**

1. The keyword is hidden in the bash history of player3.
2. Use `cat /home/player3/.bash_history` to read the history file.
3. Look for a command that echoes or outputs a keyword (e.g., `echo "KEYWORD" > /dev/null`).
4. Extract that keyword—it's the Vigenère key.
5. Read the encrypted backup: `cat /tmp/backup_enc.bak`.
6. Use a Vigenère decoder with the keyword to decrypt it.
7. The decrypted text will contain the password for player4.

**How to Proceed:**

```
cat /home/player3/.bash_history
cat /tmp/backup_enc.bak
ssh player4 [decrypted_password]
```

---

## Level 5: Playfair Cipher

**Objective:** Find the password for player5.

**Ciphertext Location:** `/etc/motd.old`

**Key Parts Location:** `/opt/data/part1`, `/opt/data/part2`, `/opt/data/part3`

**Cipher Type:** Playfair cipher (5×5 grid-based)

**Hints:**

1. The Playfair key is split across three files in the `/opt/data` directory.
2. Read each part: `cat /opt/data/part1`, `cat /opt/data/part2`, `cat /opt/data/part3`.
3. Concatenate the three parts in order to form the complete keyword.
4. Read the encrypted MOTD: `cat /etc/motd.old`.
5. Use a Playfair cipher decoder online with the assembled keyword.
6. Playfair works on letter pairs and uses a 5×5 grid with no 'J' (merged with 'I').
7. The decrypted text will contain the password for player5.

**How to Proceed:**

```
cat /opt/data/part1
cat /opt/data/part2
cat /opt/data/part3
cat /etc/motd.old
ssh player5 [decrypted_password]
```

---

## Level 6: Playfair Cipher

**Objective:** Find the password for player6.

**Ciphertext Location:** `/home/player5/downloads/irc_log.txt`

**Key Location:** Environment variable `PROJECT_CODENAME`

**Cipher Type:** Playfair cipher

**Hints:**

1. The key for this level is stored in an environment variable, not a file.
2. Use `env` or `printenv` to display all environment variables.
3. Look for a variable named `PROJECT_CODENAME`—its value is your Playfair key.
4. Read the encrypted chat log: `cat /home/player5/downloads/irc_log.txt`.
5. Use a Playfair decoder with the keyword from the environment variable.
6. The decrypted conversation will reveal the password for player6.

**How to Proceed:**

```
env
cat /home/player5/downloads/irc_log.txt
ssh player6 [decrypted_password]
```

---

## Level 7: Vernam Cipher (One-Time Pad / XOR)

**Objective:** Find the password for player7.

**Ciphertext Location:** `/home/player6/vault.bin` (hex string)

**Key Location:** First 20 characters of `/usr/share/dict/words`

**Cipher Type:** Vernam cipher (XOR with a key)

**Hints:**

1. Read the dictionary file: `cat /usr/share/dict/words`.
2. Extract the first 20 characters of the file (including spaces and newlines).
3. The vault file contains a hex-encoded string: `cat /home/player6/vault.bin`.
4. Vernam is an XOR cipher: each byte of plaintext is XORed with a byte of the key.
5. To decrypt: convert the hex string to bytes, then XOR with the 20-character key (repeating if needed).
6. You'll need to use a hex-to-ASCII converter and an XOR cipher tool, or write a short script.
7. The decrypted result will be the password for player7.

**How to Proceed:**

```
$ cat /usr/share/dict/words
$ cat /home/player6/vault.bin
[Use an online XOR decoder or write a script to decrypt]
$ ssh player7 [decrypted_password]
```

---

## Level 8: Vernam Cipher (One-Time Pad / XOR)

**Objective:** Find the password for player8 and unlock the grand prize!

**Ciphertext Location:** `/home/player7/final_payload.enc` (hex string)

**Key Location:** First 50 characters of `/etc/ssh/sshd_config`

**Cipher Type:** Vernam cipher (XOR with a key)

**Hints:**

1. Read the SSH config file: `cat /etc/ssh/sshd_config`.
2. Extract the first 50 characters of the file (exactly 50, starting from byte 0).
3. Read the final payload: `cat /home/player7/final_payload.enc`.
4. The payload is a hex-encoded string encrypted with the 50-character key using XOR.
5. Convert hex to bytes, then XOR each byte with the corresponding byte of the key (repeating the key if needed).
6. Use an online XOR decoder or write a script to decrypt the hex payload.
7. The decrypted result is the password for player8.
8. When you successfully log in as player8, you'll unlock the grand prize: a massive ASCII art floppy disk and the "Manifesto of the 1995 Digital Heist."

**How to Proceed:**

```
$ cat /etc/ssh/sshd_config
$ cat /home/player7/final_payload.enc
[Use an online XOR decoder or write a script to decrypt]
$ ssh player8 [decrypted_password]
[Enjoy the grand prize!]
```

---

## Quick Reference Table

| Level | Cipher Type | Ciphertext | Key/Hint Location |
|-------|-------------|-----------|-------------------|
| 1 | ROT-13 | `/home/player0/readme.txt` | Embedded in file |
| 2 | Caesar +7 | `/var/log/syslog` | In ERROR line; grep it |
| 3 | Vigenère | `/home/player2/draft_email.txt` | `/home/player2/.notes/reminder.md` |
| 4 | Vigenère | `/tmp/backup_enc.bak` | `/home/player3/.bash_history` |
| 5 | Playfair | `/etc/motd.old` | `/opt/data/part{1,2,3}` (concatenate) |
| 6 | Playfair | `/home/player5/downloads/irc_log.txt` | `PROJECT_CODENAME` env var |
| 7 | Vernam/XOR | `/home/player6/vault.bin` (hex) | First 20 chars of `/usr/share/dict/words` |
| 8 | Vernam/XOR | `/home/player7/final_payload.enc` (hex) | First 50 chars of `/etc/ssh/sshd_config` |

---

## General Tips

1. **Hidden Files:** Use `ls -la` (not just `ls`) to see files starting with a dot (`.`).
2. **Path Navigation:** Use `cd [directory]` to navigate, `cat [file]` to read files, and `grep [pattern] [file]` to search.
3. **Permissions:** You can only read files at your current level or below. If you get "permission denied," you don't have access yet.
4. **Environment Variables:** Use `env` or `printenv` to inspect variables that might contain clues or keys.
5. **Cipher Resources:**
   - ROT-13: Rotate each letter 13 positions.
   - Caesar: Shift each letter by a fixed amount.
   - Vigenère: Use an online Vigenère decoder with the key.
   - Playfair: Use an online Playfair decoder; remember to remove spaces and punctuation.
   - Vernam/XOR: Convert hex to ASCII/bytes, then XOR with the key.

---

## The Grand Prize

When you successfully log in as player8, you'll see a massive ASCII art representation of a retro 3.5-inch floppy disk alongside the "Manifesto of the 1995 Digital Heist." This is your reward for breaking into all 8 levels.

Good luck, hacker! 🔓
