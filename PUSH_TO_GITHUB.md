# Push to GitHub — Quick Steps

Your remote is already set: **https://github.com/Naman1712/careops.git**  
Branch: **main**

---

## One-time: if you get "index.lock" errors

If Git says something like "unable to unlink index.lock", delete the lock file:

```bash
del "d:\College\Hackathonproject\.git\index.lock"
```
(PowerShell: `Remove-Item "d:\College\Hackathonproject\.git\index.lock" -Force`)

---

## Every time you want to push

**1. Open terminal in your project root**  
`d:\College\Hackathonproject`

**2. Stage all changes**
```bash
git add .
```

**3. Commit**
```bash
git commit -m "Your message here"
```
Example: `git commit -m "CareOps hackathon: full platform with API, automation, deployment ready"`

**4. Push to GitHub**
```bash
git push -u origin main
```
(`-u origin main` sets upstream so next time you can just run `git push`)

---

## If the GitHub repo already has files (e.g. README)

First time push might need to pull and merge:

```bash
git pull origin main --allow-unrelated-histories
# fix any conflicts if asked, then:
git push -u origin main
```

---

## If you get "Authentication failed"

- Use **GitHub CLI**: install from https://cli.github.com, then run `gh auth login`.
- Or use a **Personal Access Token**: GitHub → Settings → Developer settings → Personal access tokens → create token (repo scope). When Git asks for password, paste the token.
