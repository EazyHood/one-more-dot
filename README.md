# One More Dot

**Can a learner make three sensible-sounding rules give three different answers just by adding a dot?**

[Try the lesson](https://eazyhood.github.io/one-more-dot/) · [Teacher guide](https://eazyhood.github.io/one-more-dot/teach.html) · [Guía docente](https://eazyhood.github.io/one-more-dot/docentes.html) · [Offline kit](https://github.com/EazyHood/one-more-dot/releases/download/v1.2.0/one-more-dot-classroom.zip)

[Watch the 104-second walkthrough for teachers](https://www.youtube.com/watch?v=xMBB8iKdBWM). It includes the answer, the original lesson and the print set, with captions in English and Spanish. Let learners choose and explain before showing it.

![Two tins of red and blue counters. Challenge the rule by adding a single dot.](one-more-dot.png)

Tin A has four red dots and two blue ones. Tin B has three red and two blue. Which would you choose for a blind draw if you wanted red? Three very different approaches can lead to the same choice.

**The learner designs the next question.** Add just one dot so that counting reds, comparing differences and comparing chances give three different answers. Predict each vote before checking. A pair of grids reveals the margin. Two drink recipes test whether the idea carries over.

## Before, during and after

| When | In English | En español |
| --- | --- | --- |
| Before comparing two versions | [Draw the pages by pair](https://eazyhood.github.io/one-more-dot/one-more-dot-evaluacion.html#en) · [Instructions](one-more-dot-evaluacion.en.md) | [Sortea las hojas por pareja](https://eazyhood.github.io/one-more-dot/one-more-dot-evaluacion.html#es) · [Instrucciones](one-more-dot-evaluacion.md) |
| Today and tomorrow | [Six print pages](one-more-dot.en.pdf) · [Plan](TEACHING.md) | [Seis hojas](one-more-dot.es.pdf) · [Guía de evaluación](one-more-dot-evaluacion.md) |
| Score the reasons | [Fictional report](one-more-dot-ejemplo.en.pdf) | [Ejemplo ficticio](one-more-dot-ejemplo.es.pdf) |
| After the next-day check | [Design a challenge](https://eazyhood.github.io/one-more-dot/taller/one-more-dot-crea.html?lang=en) · [Teacher notes](taller/guide.en.md) | [Crea un reto](https://eazyhood.github.io/one-more-dot/taller/one-more-dot-crea.html) · [Guía](taller/guia.es.md) |

**A quick check for the teacher.** Open the notebook and compare **Choice only** with **Include the reason**. In the fictional report each group has three correct choices out of four. Requiring a sound justification changes those counts to one and two. The scores come from invented answers. No improvement in learning has been measured.

**A second design problem.** In the workshop, build a pair of tins with a shared favorite. Prove that you have found every move that separates the rules. Try a different pair without just swapping the two tins. A partner gets only the four digits. If you are testing the original lesson, wait until both groups have finished the next-day check before using this extension.

## Print and teach

Print single-sided on Letter or use “Fit” for A4. When comparing versions, draw assignments before showing the web lesson or the video. Keep page 1 for the teacher. Give each pair **either** page 2, where they choose the change, **or** page 3, where they test only the supplied change. Fold the lower section back until both partners make their first choice. Keep page 4 out of sight until they have tried the puzzle.

On page 4 all four strips have the same length. Shade a group for each red dot. Use the thin marks to see the size of the lead. Then ask each learner to explain both comparisons on page 5. Cut page 6 into two identical slips for the next day. No device or color printer is required.

En español, imprime a una cara en carta o usa «Ajustar» en A4. Reserva la página 1 para el docente. Entrega a cada pareja la página 2 o la 3 y, después de la predicción, la 4. La página 5 es individual. Corta la 6 por la mitad para el día siguiente.

## On screen

1. Open the [lesson](https://eazyhood.github.io/one-more-dot/) in a current browser. For the lesson alone, download [one-more-dot.html](https://github.com/EazyHood/one-more-dot/releases/download/v1.2.0/one-more-dot.html). The [full kit](https://github.com/EazyHood/one-more-dot/releases/download/v1.2.0/one-more-dot-classroom.zip) opens offline at `teach.html` or `docentes.html` after extraction. There is no build, server, tracking or sign-in for offline use.
2. Allow about ten minutes after learners have worked with equivalent fractions. Use one device per pair for practice. Use the printed pages for the comparison so that only one group gets to choose the change.
3. Switch between English and Spanish with **ES** or **EN**. Use Tab, arrow keys, Space and Enter for keyboard access. Dots use rings and stripes as well as color.
4. Compare the first and last checked votes in **View lesson record**. Answers stay in this tab. Print a record before restarting if needed. Browser printing uses the sheet or record currently open. Closing the record returns the print target to a blank challenge.
5. Keep names and student work out of the notebook. The teacher enters marks by code. The lesson does not send it any answers. Download and verify your files before leaving. Keep the allocation key and score file separate and private. Neither file is encrypted.

**En español.** Abre `docentes.html` para elegir el recorrido. Para empezar directamente, abre `one-more-dot.html` y pulsa **ES**. Reinicia la actividad entre estudiantes. La valoración de los motivos la hace el docente. Guarda el registro y la clave por separado en privado. No incluyas nombres ni respuestas personales. Verifica ambos archivos antes de salir.

## Reproduce the checks

In a local copy, with Node.js 22.16+ and Python 3.11+ on PATH, run the following commands. No external dependencies are required.

```sh
node --test lesson.test.cjs
node evaluacion.test.cjs
node --test taller/fuente/tins.test.cjs
python taller/fuente/exact.py
```

The lesson checks cover the starting case, all four changes, the two drink questions and 6,561 ordered pairs of tins. The notebook checks include 715 synthetic scenarios. The workshop’s independent count finds 1,444 valid starts, including four with two solutions. These are checks of the software and arithmetic. The [classroom comparison](TEACHING.md) is a proposal.

## Tools and credit

Created for [ConstructEd 2026](https://constructed-2026.devpost.com/). EazyHood set the brief and authorized publication. OpenAI Codex developed the activity, lesson materials, teacher’s notebook, workshop, graphics, tests, write-up and film. It also operated the browser. OpenAI Sound generated the original instrumental and sound effects. The film combines the activity in Edge, an offline run in Chromium, Blender models and an animated grid. The example answers are fictional and the typing is accelerated. No AI service is needed to teach the lesson or assess explanations.

See the [lesson notes](TEACHING.md) and [workshop references and font licenses](taller/fuente/FUENTES.md). Hanken Grotesk and Bricolage Grotesque are distributed under the SIL Open Font License 1.1.
