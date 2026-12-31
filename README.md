# Sequoia's website

The website of Sequoia, a Wynncraft guild, written in [Blood](https://blood-lang.org). It will replace [sequoia-web](https://github.com/SequoiaWynncraft/sequoia-web) at seqwawa.com and is not live yet.

## Run it

```sh
./build.sh
./build/site
```

Then open http://127.0.0.1:4100. `--as NAME` signs everybody on that address in as that member, so use it only on your own machine. `--demo` lets made-up raids arrive. `./build/site --help` lists the rest.

The site reads its data from the folder `guild`, which stays out of this repository because it holds real members. Without it the server does not start.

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

`blood check`, `blood lint` and `blood test` must pass.

## License

[MIT](LICENSE), by Notes Supply AB / SequoiaWynncraft. The paintings are by Fire_Burns_Cold / daydreamwokeup and are not covered.
