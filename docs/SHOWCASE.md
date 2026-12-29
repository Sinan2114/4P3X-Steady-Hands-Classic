# Community world showcase

[Play the original 200 worlds](https://kyzelkreates.github.io/4P3X-Steady-Hands-Classic/) · [Community roadmap](ROADMAP.md) · [Contributing](../CONTRIBUTING.md)

Open **Challenges → Community worlds** to play three starter packs by Kyzel Kreates™. Try Lantern Harbour, Midnight Railway or Cloud Kitchen. Each has a separate local save. Choose **Save example** for an editable pack, then use **Load JSON** for a private test. Imported pack progress lasts until reload or replacement.

## Lantern Harbour

**Starter pack by Kyzel Kreates™ and 4P3X AI™** · [View the JSON](lantern-harbour.json) · [Download the pack](https://raw.githubusercontent.com/kyzelkreates/4P3X-Steady-Hands-Classic/main/docs/lantern-harbour.json)

The harbour lights are out. Take the first shift with Nell at the lighthouse, then find a missing tide chart, a kettle whistle and a ferry ticket among the other nine characters. Can you clear Nell’s board without a buzz?

This example changes names and part labels using the existing board artwork. It replaces World 043 in a separate local build. The public beta and its saves stay intact.

### Try it locally

Get a [checkout of main](https://github.com/kyzelkreates/4P3X-Steady-Hands-Classic/archive/refs/heads/main.zip), extract it and open a terminal in the folder with `build.py`. Use Python 3.10 or later.

```sh
python tools/worlds.py validate docs/lantern-harbour.json
python build.py --world-pack docs/lantern-harbour.json --output custom/index.html
```

Open `custom/index.html` in a browser. Tap the world name, select **043 · Lantern Harbour** and choose **Nell**. World slots start at zero, so JSON key 42 selects World 043. The tutorial slot is reserved. Changing the pack creates a new save space. Export first if you want to keep earlier progress.

## Community submissions

The first guest slot is open. The starter pack above is the project’s own example. Credit for each accepted guest pack will appear here with the creator’s chosen public name, a short challenge and a link to the reviewed files.

1. Use the [world template](../README.md#make-a-world) or copy the example. Write an original theme with ten characters and ten piece labels per character.
2. Check the JSON with `python tools/worlds.py validate my-world.json`. Build it locally and try the first and last character on a small screen.
3. Open a pull request containing your pack, the world number, one challenge, a public credit and your test results. Use only content you can share under MIT. Avoid personal information, private saves, third-party characters and executable code.
4. A maintainer reviews the labels, authorship, input handling and offline play before listing the pack.

For a suggestion without a code change, [open an improvement proposal](https://github.com/kyzelkreates/4P3X-Steady-Hands-Classic/issues/new/choose).
