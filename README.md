# Bulk ring size converter

Paste a whole list of ring sizes and convert every one between US, UK, EU, Japan and millimetres at once.

**Use it here: https://surajjha13.github.io/ring-size-converter/**

- Reads mixed lists: `7`, `UK N 1/2`, `54 EU`, `17.3 mm`, `JP 11`
- Keeps names or order numbers next to each size
- Says which lines it could not read instead of guessing
- CSV download
- Runs in the browser with no dependencies, no analytics and no server

## Ring size chart

| US | UK, AU | EU | Japan | Inside diameter | Inside circumference |
|---:|:---|---:|---:|---:|---:|
| 3 | F | 44 | 4 | 14.07 mm | 44.20 mm |
| 3.5 | G | 45 | 5 | 14.47 mm | 45.47 mm |
| 4 | H | 47 | 7 | 14.88 mm | 46.75 mm |
| 4.5 | I | 48 | 8 | 15.29 mm | 48.03 mm |
| 5 | J | 49 | 9 | 15.69 mm | 49.30 mm |
| 5.5 | K | 51 | 11 | 16.10 mm | 50.58 mm |
| 6 | L | 52 | 12 | 16.51 mm | 51.86 mm |
| 6.5 | M | 53 | 13 | 16.91 mm | 53.13 mm |
| 7 | N | 54 | 14 | 17.32 mm | 54.41 mm |
| 7.5 | O | 56 | 16 | 17.73 mm | 55.69 mm |
| 8 | P | 57 | 17 | 18.13 mm | 56.96 mm |
| 8.5 | Q | 58 | 18 | 18.54 mm | 58.24 mm |
| 9 | R | 60 | 20 | 18.95 mm | 59.52 mm |
| 9.5 | S | 61 | 21 | 19.35 mm | 60.79 mm |
| 10 | T | 62 | 22 | 19.76 mm | 62.07 mm |
| 10.5 | U | 63 | 23 | 20.16 mm | 63.35 mm |
| 11 | V | 65 | 25 | 20.57 mm | 64.63 mm |
| 11.5 | W | 66 | 26 | 20.98 mm | 65.90 mm |
| 12 | X | 67 | 27 | 21.38 mm | 67.18 mm |
| 12.5 | Y | 68 | 28 | 21.79 mm | 68.46 mm |
| 13 | Z | 70 | 30 | 22.20 mm | 69.73 mm |
| 13.5 | Z+1 | 71 | 31 | 22.60 mm | 71.01 mm |
| 14 | Z+2 | 72 | 32 | 23.01 mm | 72.29 mm |
| 14.5 | Z+3 | 74 | 34 | 23.42 mm | 73.56 mm |
| 15 | Z+4 | 75 | 35 | 23.82 mm | 74.84 mm |
| 15.5 | Z+5 | 76 | 36 | 24.23 mm | 76.12 mm |
| 16 | Z+6 | 77 | 37 | 24.63 mm | 77.39 mm |

## Data files

| File | Rows | What it holds |
|---|---:|---|
| `data/ring-sizes` (`.csv`, `.json`) | 27 | US 3 to 16 in half sizes with UK, EU, Japan, mm and inches |
| `data/diameter-to-ring-size` (`.csv`, `.json`) | 106 | Every inside diameter from 14.1 to 24.6 mm, in 0.1 mm steps, with its ring size |

`npm run data` rebuilds them from the library. `npm test` runs the tests.

The CSV files are also on [Zenodo](https://doi.org/10.5281/zenodo.25650365) and [Kaggle](https://www.kaggle.com/datasets/surajkumarjha1/ring-size-conversion-us-uk-eu-japan-and-mm). To cite them:

> Ring Sizer Hub (2026). Ring size conversion data: US, UK, EU, Japan, millimetres and inches (1.0.0). Zenodo. https://doi.org/10.5281/zenodo.25650365

## Use the code

`lib/ring-size.js` is a single ES module for browsers and Node 18+.

```js
import { convertSize, convertList } from './lib/ring-size.js';

convertSize('UK N').us;             // 7
convertSize('17.3 mm').uk;          // "N"
convertList('Asha, 7\nTom, EU 62'); // [{ label, input, result }, ...]
```

## How the sizes are worked out

- **US and Canada:** inside diameter in mm = 11.63 + 0.8128 × size
- **EU (ISO 8653):** inside circumference in mm, rounded
- **Japan:** inside circumference in mm minus 40, rounded
- **UK and Australia:** one letter per US half size, with US 3 = F

Limits worth knowing: shops print slightly different UK letter charts, and the Japan rule is the common explanation rather than a check against the national standard. Expect differences of about a quarter size between charts. The [notes on how these numbers are checked](https://ringsizerhub.com/how-we-check-the-numbers/) go into detail.

This converts sizes; it does not measure fingers. Ring Sizer Hub, by the same author, has a [printable ring sizer](https://ringsizerhub.com/printable-ring-sizer/) with a scale check for that.

## License

Code: [MIT](LICENSE). Data files in `data/`: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Reuse them for anything, with credit to [Ring Sizer Hub](https://ringsizerhub.com/).
