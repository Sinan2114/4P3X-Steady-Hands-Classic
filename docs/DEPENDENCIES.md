# Reproducing the bundled renderer and fonts

Steady Hands™ Classic Edition · 4P3X AI™ · Kyzel Kreates™

The renderer and all three WOFF files were rebuilt byte for byte from public packages.
These steps document a verified reproduction. They do not establish the original build history.
Playing the game and building from the existing files require no package downloads.

## Inputs

The four downloaded archives matched the npm registry's SHA-512 integrity fields.
Use these SHA-256 values to check local copies before extracting or running tools.

| Package archive | Extract as | SHA-256 |
|---|---|---|
| [three 0.170.0](https://registry.npmjs.org/three/-/three-0.170.0.tgz) | `three` | `4a608a355dcaba72e0e5383cdc814303f5b6060b43c238cdf6932dceb699238d` |
| [esbuild Linux x64 0.28.1](https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.28.1.tgz) | `builder` | `9ed00ab5330c94386f3273eda99a1fb0e8f37cfd6cb5270e4ad2fe3527da3546` |
| [Expo Space Grotesk 0.4.1](https://registry.npmjs.org/@expo-google-fonts/space-grotesk/-/space-grotesk-0.4.1.tgz) | `space` | `44757e49efef16db2fbecaaaa3201086dc7bba0def7221b794296bb9e6943795` |
| [Expo Barlow Condensed 0.4.1](https://registry.npmjs.org/@expo-google-fonts/barlow-condensed/-/barlow-condensed-0.4.1.tgz) | `barlow` | `8236de8212099408d4780e5af6aec8dc1c9cb0a78ff376cf76edd8c979c874d3` |

Use a clean directory outside the project. Put the four unpacked `package` folders there under
the names in the table. Set `PROJECT` to the absolute path of the project root.

## Three.js

The executable is revision 170. The inline source header credits 2010–2024.
The separate full [MIT notice](../vendor/three-MIT.txt) matches
[the r184 notice](https://raw.githubusercontent.com/mrdoob/three.js/r184/LICENSE).
The date on that notice does not identify the executable version.
The build tool runs only for this reproduction and is absent from the game.

```sh
builder/bin/esbuild three/build/three.module.js --bundle --format=iife \
  --global-name=THREE --minify --legal-comments=inline --outfile=renderer.js
{
  printf '/*'
  cat "$PROJECT/vendor/three-MIT.txt"
  printf '*/\n'
  cat renderer.js
  printf '\n\n'
} > three.js
cmp three.js "$PROJECT/vendor/three.js"
```

The SHA-256 of `renderer.js` alone is
`1f680a9dadd40c91738b0f2167c570b841f255a1c42a51ad017f36cffa9507b1`.
The complete renderer with its licence wrapper is pinned in `build.py`.

## Font subsets

Reproduction used Python 3.12.16, fontTools 4.61.1 and zlib 1.4. Other compression libraries
can produce different bytes. Each original package's `LICENSE_FONT` matched its bundled
SIL Open Font License notice. Text checkouts may normalise line endings.

```sh
for font in space/400Regular/SpaceGrotesk_400Regular.ttf \
            space/700Bold/SpaceGrotesk_700Bold.ttf \
            barlow/700Bold_Italic/BarlowCondensed_700Bold_Italic.ttf
do
  output="$(basename "$font" .ttf).woff"
  pyftsubset "$font" --flavor=woff --output-file="$output" \
    --unicodes=U+0000-00FF,U+2010-2044,U+2122,U+2190-2199
  cmp "$output" "$PROJECT/assets/fonts/$output"
done
```

The game bundles the three derived fonts and the two notices. It does not include the Expo
JavaScript packages or the font conversion tools.
