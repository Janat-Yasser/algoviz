<p align="center">
  <a href="https://janat-yasser.github.io/algoviz/">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/pictures/hero-phone.svg">
    <img src="docs/pictures/hero.svg" width="880" alt="AlgoViz. Watch an algorithm think. Forty coloured threads run across the page, out of order at first, crossing over and under each other in a regular pattern, until they lie in the order of the rainbow. Heap sort, putting 40 numbers in order. Each thread is one number.">
  </picture>
  </a>
</p>

<p align="center">
  <a href="https://github.com/Janat-Yasser/algoviz/actions/workflows/ci.yml"><img src="https://github.com/Janat-Yasser/algoviz/actions/workflows/ci.yml/badge.svg" alt="Tests"></a>
</p>

<p align="center">
  <a href="https://janat-yasser.github.io/algoviz/"><b>Open it in your browser</b></a> &nbsp;&nbsp;
  <a href="#six-sorts-one-mess">Sorting</a> &nbsp;&nbsp;
  <a href="#one-maze-four-searches">Mazes</a> &nbsp;&nbsp;
  <a href="#five-things-to-try">Five things to try</a> &nbsp;&nbsp;
  <a href="#run-it-yourself">Run it yourself</a>
</p>

AlgoViz shows sorting, pathfinding and search trees one step at a time. You see every comparison and every swap, the line of code that does it, and a counter. Turn the sound on, and you can hear them work.

[![Four sorts racing on the same 40 numbers: merge sort finishes first, bubble sort last](docs/race.gif)](https://janat-yasser.github.io/algoviz/race/)

## Six sorts, one mess

<p align="center">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/pictures/race-phone.svg">
    <img src="docs/pictures/race.svg" width="880" alt="Six sorts, one mess. Six lanes of coloured threads, one for each sorting algorithm, all starting from the same 40 shuffled numbers. A black line marks where a lane is finished. Merge sort: 160 comparisons and swaps. Quick sort: 277. Heap sort: 463. Selection sort: 817. Insertion sort: 841. Bubble sort: 1,155.">
  </picture>
</p>

Every sort leaves its own pattern. Bubble sort carries one number at a time to the end. Insertion sort grows a tidy block from the left. Quick sort throws everything to one side or the other, then does it again with the halves.

One warning about the winner: merge sort copies numbers instead of swapping them, and the counter doesn't count copies. There were 216 here. Count those too, and quick sort wins.

## Almost sorted? All change

<p align="center">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/pictures/nearly-phone.svg">
    <img src="docs/pictures/nearly.svg" width="880" alt="Almost sorted? All change. The same race, but now only a few neighbours are in the wrong order. Insertion sort: 47 comparisons and swaps. Bubble sort: 81. Merge sort: 117. Heap sort: 522. Selection sort: 784. Quick sort: 1,438.">
  </picture>
</p>

Give them numbers that are nearly in order, and the slow ones win. Insertion sort hardly has to move anything. Quick sort goes from second place to last, because it always splits at the last number. When that's also the biggest, there is nothing on the other side, and it has to start over with one number less.

## One maze, four searches

<p align="center">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/pictures/maze-phone.svg">
    <img src="docs/pictures/maze.svg" width="880" alt="One maze, four searches. The same maze four times. The squares each search looked at are coloured in the order it reached them, from violet to red, and a black line marks the way it found. Breadth-first and Dijkstra: 302 squares looked at, a way of 40. A star: 139 looked at, a way of 40. Depth-first: 219 looked at, a way of 142.">
  </picture>
</p>

All four find a way out. Three of them find the shortest one, and A\* gets there after looking at less than half as many squares, because it knows which direction the goal is in. Depth-first follows one corridor for as long as it can. It arrives too, by a way more than three times as long.

## Five things to try

**1. Race the best against the "worst".** Open [insertion sort against quick sort](https://janat-yasser.github.io/algoviz/race/?algos=insertion,quick) and set the input to *Nearly sorted*. Then try *Reversed*, and see who's in trouble now.

**2. Listen to it.** In [merge sort](https://janat-yasser.github.io/algoviz/sorting/merge/), click **Sound off** to switch the sound on, and press play. Higher bars play higher notes, so merges climb like ladders. [Heap sort](https://janat-yasser.github.io/algoviz/sorting/heap/) sounds completely different.

**3. Build your own maze.** On [pathfinding](https://janat-yasser.github.io/algoviz/pathfinding/), draw some walls and press *Compare all four*. A table shows how much each one explored, how long its way is, and whether it's the shortest.

**4. Catch bubble sort leaving early.** Give [bubble sort](https://janat-yasser.github.io/algoviz/sorting/bubble/) a *Nearly sorted* input and step with **→**. It stops after the first round without a swap.

**5. Break a tree.** In [trees](https://janat-yasser.github.io/algoviz/trees/), insert 10, 20, 30, 40, 50 in that order. The tree falls over into a list, and a search has to walk through every number. That's the problem AVL and red-black trees solve.

| Sorting | Pathfinding | Search trees |
|---|---|---|
| ![Quick sort in the middle of its work, with the number it splits at highlighted](docs/sorting.png) | ![A star going through random walls, with the table that compares all four](docs/pathfinding.png) | ![A search for 50, with its way down the tree lit up](docs/trees.png) |

## Why you can believe it

The animation isn't an imitation. Each algorithm runs to the end first and writes down every step it took: what it compared, what it swapped, and which line of code did it. The page only plays that list back. So pausing, stepping or changing the speed can't break anything, and a race is fair: every lane gets the same numbers and one step per tick.

The pictures on this page come from the same lists. `docs/draw/draw.mjs` runs the app's own algorithms and draws what they did.

## Run it yourself

```bash
npm install
npm start              # http://localhost:3000
npm test               # 16 tests
npm run build:static   # the version on GitHub Pages, in dist/
```

On the sorting page, **Space** plays and pauses, **→** goes one step, and **R** gives new numbers.

<details>
<summary><b>What the tests check</b></summary>

<br>

The algorithms are tested without a browser. Every sort ends in order with nothing lost, and every step points at a real line of code. Breadth-first, Dijkstra and A\* agree on the shortest way. The tree keeps its order.

</details>

<details>
<summary><b>How the site is built</b></summary>

<br>

Express renders the pages, and everything you see move runs in the browser. For GitHub Pages, the same Express app renders every page once and saves it with relative links, so the site also works under `/algoviz/`.

The look is a dark workbench, so the colours of the algorithm are the only bright thing on the screen: amber compares, red swaps, violet is the number quick sort splits at, and mint is in its final place. The type is Space Grotesk and JetBrains Mono, both served from the site itself (SIL OFL).

</details>

**Next:** AVL and red-black trees, heaps, hash tables, and stepping backwards.

© 2026 Janat Yasser. All rights reserved. See [LICENSE](LICENSE).
