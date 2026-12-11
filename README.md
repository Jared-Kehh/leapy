# Leapy

A word ladder game: change one letter per leap to turn the start word into the goal word.
Includes Ripple Radar, which shows the fewest leaps left after every move.

It ships as a Docker image: nginx, running as a non-root user, serving one static page on port 8080.

## Run it

With Docker Compose, from this folder:

```
docker compose up --build
```

Then open http://localhost:8080.

Or run the published image (replace the owner if you forked it):

```
docker run -d --name leapy -p 8080:8080 ghcr.io/jared-kehh/leapy:latest
```

The container serves the game at `/`, and `/healthz` returns `ok` for health checks.
It works with a read-only filesystem as long as `/tmp` is writable (see `compose.yaml`).

## What's in here

| File | What it does |
| --- | --- |
| `template.html` | The game's source. Edit this one. |
| `gen.js`, `build.js` | Build the word lists and `index.html` from `template.html`. |
| `check.js` | Smoke test: the script parses, and every built-in puzzle can be solved. |
| `Dockerfile` | Stage 1 (Node) builds and tests the game. Stage 2 (nginx, non-root) serves it. |
| `nginx.conf` | Port 8080, gzip, security headers, 60-second browser cache, `/healthz`. |
| `compose.yaml` | Local run with a read-only container. |
| `.github/workflows/docker.yml` | The CI/CD pipeline. |

`index.html`, `words.txt` and `common.txt` are build outputs. The image regenerates them, so local copies are never baked in.

## CI/CD pipeline

`.github/workflows/docker.yml` runs on GitHub Actions:

| Trigger | Build + `npm test` | Test-run the container | Publish to GHCR |
| --- | --- | --- | --- |
| Pull request | Yes | Yes | No |
| Push to `main` | Yes | Yes | Yes, as `latest` and `sha-<commit>` |
| Tag `v1.2.3` | Yes | Yes | Yes, as `1.2.3` and `1.2` |

Steps:

1. **Build.** Builds the image. The Dockerfile runs `npm test` inside it, so a failing test fails the build.
2. **Test-run.** Starts the container read-only, then checks that `/healthz` answers, the game page loads, unknown paths fall back to the game, security headers are set, and the container isn't running as root.
3. **Publish.** Pushes the image for `linux/amd64` and `linux/arm64` to `ghcr.io/<owner>/<repo>`. It signs in with the built-in `GITHUB_TOKEN`, so there are no secrets to set up.

Docker layers are cached between runs, so later builds are faster.

**First publish:** GitHub creates the package under your profile's **Packages** tab.
If it shows as private and you want anyone to be able to pull it, open the package and change
**Package settings > Danger Zone > Change visibility** to public.

**Release a version:**

```
git tag v1.0.0 && git push origin v1.0.0
```

## Cost

For a public repo, GitHub Actions minutes and GitHub Container Registry storage are free.
Running the container 24/7 depends on where you host it.

## Work on the game without Docker

```
npm ci
npm run build   # regenerates the word lists and index.html
npm test
python3 -m http.server 8000   # then open http://localhost:8000
```

The puzzle list is the `P` array near the top of the script in `template.html`.
