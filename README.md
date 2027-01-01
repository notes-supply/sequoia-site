# Sequoia's website

The website of Sequoia, a Wynncraft guild, written in [Blood](https://blood-lang.org). It takes over from [sequoia-web](https://github.com/SequoiaWynncraft/sequoia-web) at seqwawa.com.

## Run it

```sh
./build.sh
./build/site
```

Then open http://127.0.0.1:4100. `--as NAME` signs everybody on that address in as that member, so use it only on your own machine. `--demo` lets made-up raids arrive. `./build/site --help` lists the rest.

The site stores nothing itself. Events, members and results come from [the backend](https://github.com/SequoiaWynncraft/sequoia-backend), and sign-in is the one all of Sequoia shares. Without `SITE_BACKEND` the server reads recorded answers from the folder `guild`, which stays out of this repository because it holds real members.

| Setting | What it is |
| --- | --- |
| `SITE_BACKEND`, `SITE_TOKEN` | The backend's address and the key for its `/internal/site` routes |
| `SITE_ACCOUNTS` | The address that says who a session belongs to |
| `SITE_SIGN_IN`, `SITE_HOME` | Where visitors sign in, and this site's own address |
| `SITE_FACES` | Where skins come from |
| `SITE_AWARDS_LOCK` | SHA-256 of the key Leaf reads event rewards with |

## Where things are

| Folder | What it does |
| --- | --- |
| `art` | Draws skies, trees, animals and people. Reaches nothing |
| `look` | Parts every page shares: scene, tip, people, ranks, the plan of an event |
| `live` | The parts that move in the browser: bar, standings, countdown, card lanes |
| `desk` | The event editor |
| `boot` | Turns `live` into WebAssembly |
| `pages` | Every page. Reaches nothing |
| `server` | Routes, pictures, compression and the only place that touches data |

`./build.sh --check` also runs `blood check`, `blood lint` and `blood test`. All three must pass.

## Release

A push to `main` is checked, built and live within a minute ([site.yml](.github/workflows/site.yml)). To go back, run the workflow by hand with the commit to return to. Nothing is built for that, so it takes a few seconds.

## License

[MIT](LICENSE), by Notes Supply AB. The paintings are by Fire_Burns_Cold / daydreamwokeup and are not covered.
