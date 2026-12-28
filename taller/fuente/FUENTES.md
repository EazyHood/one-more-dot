# Crea un reto / Make a challenge

The assembled page is `../one-more-dot-crea.html`. Use the files here only to inspect or rebuild it. The original lesson in `../clase` is independent.

## Build and verify

From this directory, use Python 3.10+ and Node.js 20+ on PATH. No npm installation or external dependency is needed.

```sh
python build.py
node --test tins.test.cjs
python exact.py
```

The first command writes `one-more-dot-crea.html` here. It embeds the style, scripts, notices and two Latin typefaces. It leaves the distributed copy in the parent untouched. If the source is unmodified the two HTML files have the same SHA-256. The second command checks examples, invalid codes, ties, mirror symmetry, shuffled packs and all 23,104 possible prediction sets over valid starts. The third command independently checks the implementation using Python fractions and the proof in the teacher guides. It includes starts the designer rejects and evaluates each of their four possible moves as an arithmetic control.

`layout.html` is an input template. `tins.cjs` contains the integer arithmetic and response rules. `studio.js` and `studio.css` handle the bilingual interface, keyboard controls, handover and print views. No learning record is transmitted. The four-page classroom PDFs are preprinted editions for codes 43-22, 52-32, 53-32 and 32-42. The teacher editions omit personal responses and add a prompt for discussion. You can print any valid challenge, its review and the paired design slips from the application.

## Comprobación en español

Ejecuta los tres comandos en esta carpeta si deseas reconstruir y comprobar el taller. Usa Python 3.10 o posterior y Node.js 20 o posterior. El código trabaja con enteros para comparar las fracciones y la prueba independiente usa `fractions.Fraction`. Son 2.025 configuraciones iniciales y 8.100 cambios, incluidos los controles que el editor no admite como retos. El HTML generado aquí debe tener la misma huella SHA-256 que la copia de la carpeta superior. Para abrir el taller ya terminado o imprimir basta con el navegador.

## Recursos

No hacen falta descargas para usar el HTML. Las dos tipografías y sus avisos se incluyen sin cambios.

- [Hanken Grotesk variable, Latin, 6.0.0](https://www.npmjs.com/package/@fontsource-variable/hanken-grotesk/v/6.0.0), SIL Open Font License 1.1. The matching notice is `hanken-grotesk.txt`.
- [Bricolage Grotesque variable, Latin, 6.0.0](https://www.npmjs.com/package/@fontsource-variable/bricolage-grotesque/v/6.0.0), SIL Open Font License 1.1. The matching notice is `bricolage-grotesque.txt`.

The original SVG illustrations, the lesson and the problem set were made for EazyHood with OpenAI Codex. See `credits.txt` and both teacher guides for the scope and design references. No students or classroom outcomes are represented in the checks.
