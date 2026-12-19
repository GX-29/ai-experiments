# VENTO V12 · Interactive mechanical study

[Open the engine](https://husain-alfadhli.hkfaaf.chatgpt.site/v12.html) · [العربية](https://husain-alfadhli.hkfaaf.chatgpt.site/v12.html?lang=ar) · [Lightweight diagram](https://husain-alfadhli.hkfaaf.chatgpt.site/v12.html?view=diagram)

What links a piston moving in a straight line to the rotation of a crankshaft? Follow cylinder 1, pause at a spark and turn the engine to see its connecting rod.

## A one-minute walkthrough

1. Choose **Cutaway** and select **Piston** to highlight the moving pistons. Drag to orbit and pinch or scroll to zoom. Use the arrow keys and + or − with the view focused.
2. Choose **Cylinder 1** in the firing order. This pauses at top dead centre. Select **Next spark** to advance 60° and see cylinder 12 fire. Select a stroke to jump to its midpoint.
3. Adjust the speed and press **Play**. At 1,800 RPM and 1/40 display speed the crankshaft turns 0.75 times per displayed second.
4. Choose **Exploded** for a separated view or **Film** for the original 54-second sequence. The lightweight renderer has its own simplified 54-second sequence.

## Linkage and timing

The model has two six-cylinder banks 60° apart. Each crankpin serves two connecting rods. Angles are measured from the start of cylinder 1's power stroke. A four-stroke cycle spans two revolutions. Twelve equally spaced firing events therefore occur at 60° intervals.

| Crank angle | 0° | 60° | 120° | 180° | 240° | 300° | 360° | 420° | 480° | 540° | 600° | 660° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cylinder | 1 | 12 | 5 | 8 | 3 | 10 | 6 | 7 | 2 | 11 | 4 | 9 |

In bank-local coordinates, let θ be the crank angle minus the cylinder's firing phase. With throw radius r = 0.47 and rod length L = 1.57 in model units, the crankpin sits at x = −r sin θ and y = r cos θ. The piston pin is constrained to the cylinder axis. Its height is **y + √(L² − x²)**. Evaluating the expression at every frame keeps the rod length constant when the viewer seeks through the cycle.

## Running and testing

Open `index.html` with its adjacent scripts and stylesheet. No package install is required. WebGL 2 renders the full Three.js assembly. Browsers without it use a projected Canvas diagram. In either view, the temperatures, flame colours and timing are illustrative. The model does not predict power, emissions or stress.

Run `node --test engine.test.js` with Node.js 18 or newer. The tests exercise the actual geometry with a stand-in for GPU output. They check ignition order, linkage length, highlighted meshes, camera motion and finite transforms.

## Contributions

Husain AlFadhli defined the visual requirements, evaluated the original AI-assisted animation and requested manual inspection of the mechanism. Codex adapted that model for the portfolio, including bilingual controls, the diagram renderer and tests. The included Three.js r160 distribution retains its MIT licence and copyright notice in [three.min.js](three.min.js).
