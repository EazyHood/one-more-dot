# One More Dot · Make a challenge

**Teacher guide · Ages 10–13 · One screen or sheet per pair**  
This extension contains answers. If you are evaluating the original lesson, save it until both groups have completed the next-day check. Introducing it earlier could give away the idea you are trying to assess.

## A ten-minute round

**Minutes 0–2.** Open `one-more-dot-crea.html` and choose EN. For paper, give each pair a copy of page 1 of `retos.en.pdf` and keep `claves.en.pdf` separate. Ask “You draw one dot without looking. Every dot in the tin you choose is equally likely to come out. Which tin gives you the better chance of red?” Ask for a reason before showing either screen or sheet if you want unprompted ideas. Both show the initial votes.

**Minutes 2–5.** In `43-22`, tin A starts with four red and three blue dots. B has two of each. Codes always give reds then blues, A first. Select every move that gives three distinct votes. Take the added dot back out before trying the next row. If no move works, choose “None of these work”. An empty answer means there is no prediction yet.

**Minutes 5–7.** Before checking, ask “How do you know you didn’t miss another move?” There are two colors and two tins, so four rows cover every possible change. Showing one correct row does not establish that it is unique. After checking, select any row. On a phone use “See the math”. Compare “Before” and “After”, then return to the votes. The added dot has a light outline.

**Minutes 7–10.** The designer privately chooses a goal of zero, one or two solutions. Both colors must be in each tin, with at most ten dots per tin and a single shared favorite. Adding a dot can take a tin to eleven. The designer checks all four rows. They can print their review and hand over a clean screen or share just the code. Their partner finds and justifies the full set. On paper, cut `inventar.en.pdf` along the dashed line. The designer takes the top half, the solver the bottom half. Keep the two tables hidden until both finish. Switch roles with a fresh sheet and try swapping the tins.

## What counts as proof

1. **Reds** picks the tin with more reds.
2. **Subtract** picks the larger value of reds minus blues. With −2 and −5, for example, −2 wins.
3. **Chance** picks the larger fraction of reds out of all dots in the tin. This answers the probability question when all dots in a tin are equally likely to be drawn.

Equal values always produce a tie. A move works when **A, B and a tie** all occur once. If two rules tie or two favor the same tin, the move fails.

For `43-22`, adding red to B gives 4/7 against 3/5. Draw two equally long number lines from 0 to 1. Mark seven groups of five parts on one and five groups of seven on the other. The first reaches 20/35, the second 21/35. A single part decides the vote. White lines mark groups and the yellow marker shows the fraction. With many parts, multiply the size of one group by the red count. Nobody needs to count a hundred tiny marks.

## Four questions to compare

| Page | Code | Full set | Ask next |
| --- | --- | --- | --- |
| 1 | 43-22 | Red to B | Why are there two ties if you add blue to A? |
| 2 | 52-32 | None | The differences are 3 and 1. Can one dot close a gap of two? |
| 3 | 53-32 | Blue to A and red to B | What changed from page two? Compare 25/45 with 27/45 and 15/24 with 16/24. |
| 4 | 32-42 | Blue to B | What happens to the votes when you swap the tins? |

On page one, blue to A gives 4/8 and 2/4. Both differences are zero. On page four, the tin with more reds still has four and loses the chance vote by one part in 35.

Listen for three things separately. Can the learner name the full set, justify the fractions using a common unit and show that no move was missed? The app checks the selection. Discuss the optional written explanation in person. No classroom outcomes have been measured.

## Why two solutions are rare

**For discussion.** Suppose all three start by favoring A. Adding red to A strengthens all three votes. Adding blue to B leaves its red count unchanged and weakens its other two measures. That rules out two moves. Only blue to A or red to B can work. Reverse the letters if everyone starts by picking B. This proves the upper bound of two.

**For a construction.** Make the favorite’s difference exactly one higher. Give the other tin more reds than blues. Give the favorite at least two more reds than the other tin. Check that all three favor the same tin at the start. The design screen includes an optional hint. The four working codes under the ten-dot cap are `53-32`, `64-43` and their two reversals.

**For the full criterion.** Call the starting favorite A with `a` red and `b` blue dots. B has `c` red and `d` blue. Either remaining move reduces the lead in reds and in the difference by at most one. Neither rule can switch to B. Chance must therefore pick B. A tie on reds cannot work because with equal red counts, fewer blues wins both the difference and the chance vote. Only the differences can tie. We need `a − b = c − d + 1`.

When the resulting differences are both `t`, a tin with `n` dots has red fraction `1/2 + t/(2n)`. With equal differences and more reds, A also has more dots in total. The smaller tin B wins on chance exactly when `t` is positive. Under the condition above, blue to A works when `c > d`. Red to B works when `c ≥ d` and `a ≥ c + 2`. This proof holds independently of the ten-dot limit.

## Use and checks

- “New challenge” shuffles groups of three, one of each solution count. The initial example and custom challenges are separate. Do not estimate frequencies from that sequence.
- With both colors and no more than ten dots per tin, there are 45 possible tins and 2,025 ordered pairs. Of those, 581 have no common initial favorite. Of the 1,444 valid starts, 1,396 have no solution, 44 have one and four have two.
- Use Tab, Shift + Tab, Space or Enter. Escape closes the dialog. EN and ES change languages. Red has a light center and blue has stripes. Paper uses a central ring and diagonal marks.
- Leave out names. The workshop needs no account or network and does not store attempts. Choose “Clear my attempt and pass” before handing over the device. A saved or printed review can include your note. Print single-sided on Letter or fit to A4 with browser headers and footers turned off.
- Find the original lesson in `clase`. Use `fuente` to rebuild this extension and check the calculations. The original lesson in this kit is unchanged from version 1.1.0.

### Design references

The invitation to convince a partner draws on [NRICH’s Primary Proof?](https://nrich.maths.org/articles/primary-proof). The four-row search gives a concrete form to working systematically in [Developing Excellence in Problem Solving With Young Learners](https://nrich.maths.org/articles/developing-excellence-problem-solving-young-learners). Parallel number lines use ideas from [IES guidance on fractions as numbers](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/wwc_fr_pg_rec02.pdf). These informed the design. The classification and proof are derived and checked here.

EazyHood set the brief. OpenAI Codex designed this extension and prepared the code, artwork, materials and tests.
