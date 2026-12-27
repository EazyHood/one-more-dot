# One More Dot

[Open the English and Spanish lesson](https://eazyhood.github.io/one-more-dot/) · [Download the whole activity as one HTML file](https://github.com/EazyHood/one-more-dot/releases/latest/download/one-more-dot.html) · [Teaching notes and pilot plan](TEACHING.md)

![Two tins of red and blue counters. Challenge the rule by adding a single dot.](one-more-dot.png)

Tin A has four red dots and two blue ones. Tin B has three red and two blue. Which would you choose for a blind draw if you wanted red? Three very different approaches can lead to the same choice.

**The learner designs the next question.** Add just one dot so that counting reds, comparing differences and comparing chances give three different answers. Predict each vote before checking. A pair of grids reveals the margin. Two drink recipes test whether the idea carries over.

## Print and teach

[Six pages in English](one-more-dot.en.pdf) · [Seis páginas en español](one-more-dot.es.pdf) · [Download the offline classroom kit](https://github.com/EazyHood/one-more-dot/releases/latest/download/one-more-dot-classroom.zip)

Print single-sided on Letter or use “Fit” for A4. Keep page 1 for the teacher. Give each pair **either** page 2, where they choose the change, **or** page 3, where you give them the change. Fold the lower section back until both partners make their first choice. Keep page 4 out of sight until they have tried the puzzle.

On page 4 all four strips have the same length. Shade a group for each red dot. Use the thin marks to see the size of the lead. Then ask each learner to explain both comparisons on page 5. Cut page 6 into two identical slips for the next day. No device or color printer is required.

En español, imprime a una cara en carta o usa «Ajustar» en A4. Reserva la página 1 para el docente. Entrega a cada pareja la página 2 o la 3 y, después de la predicción, la 4. La página 5 es individual. Corta la 6 por la mitad para el día siguiente.

## On screen

1. Open the [lesson](https://eazyhood.github.io/one-more-dot/) in a current browser. For an offline copy, download [one-more-dot.html](https://github.com/EazyHood/one-more-dot/releases/latest/download/one-more-dot.html) and open the file directly. There is no build, server, tracking or sign-in.
2. Allow about ten minutes after learners have worked with equivalent fractions. Use one device per pair, or choose **Classroom sheets** for the printable student challenge, supplied example and next-day check.
3. Switch between English and Spanish with **ES** or **EN**. Use Tab, arrow keys, Space and Enter for keyboard access. The colors are also encoded as dots and stripes.
4. Compare the first and last checked votes in **View lesson record**. Ask a follow-up question. Answers stay in this tab, so print a record before restarting if you need it. Browser printing uses the sheet or record currently open. Closing it returns the print target to a blank challenge. Do not include names or personal information.

**En español.** Pulsa **ES** para ver la actividad y la guía docente. En **Hojas para clase** puedes imprimir el reto, el ejemplo asignado y una pregunta para el día siguiente. En un equipo compartido, reinicia la actividad entre estudiantes. La lección no califica las explicaciones.

## Reproduce the checks

Run `node --test lesson.test.cjs` with Node.js 20 or newer. The tests read the implementation inside the actual distributed HTML. They cover the starting case, all four changes, the two transfer problems and 6,561 ordered pairs of tins. In-memory event tests also check both languages, retries, discarded drafts, the current print selection and restarting. The classroom pilot in [TEACHING.md](TEACHING.md) is a proposal. No learning gain has been measured.

## Build notes

Created for [ConstructEd 2026](https://constructed-2026.devpost.com/). EazyHood set the brief and authorized publication. OpenAI Codex developed the lesson, SVG artwork, materials, software, copy and tests. It also operated the browser. All logic runs on the device without an AI service. Sources and limitations appear in the teaching notes.
