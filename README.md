# Orbit CPU

A transparent KDE Plasma 6 desktop widget that shows CPU and RAM usage in concentric rings. It reads KDE System Monitor sensors once a second and runs entirely inside Plasma.

| Plasma desktop screenshot | Preview with sample readings |
|:---:|:---:|
| [<img src="orbit-cpu-screenshot.png" width="360" alt="Orbit CPU on a forest wallpaper with percentages hidden">](orbit-cpu-screenshot.png) | [<img src="preview.png" width="360" alt="Orbit CPU showing 47% CPU and 68% RAM on a dark background">](preview.png) |

## Install

Download the `.plasmoid` file from the [latest release](https://github.com/alibagheri97/orbit-cpu/releases/latest). In the download directory, run

```sh
kpackagetool6 --type Plasma/Applet --install ./orbit-cpu-1.1.0.plasmoid
```

Open **Add Widgets** on your Plasma desktop, search for **Orbit CPU**, and drag it onto the desktop. A square layout around 320 × 320 pixels works well.

You can also install from a checkout. The package includes a compiled Qt 6 shader.

```sh
git clone https://github.com/alibagheri97/orbit-cpu.git
cd orbit-cpu
kpackagetool6 --type Plasma/Applet --install ./package
```

For an existing installation, use `--upgrade` in place of `--install`. If Plasma keeps showing an older version, log out and back in.

## Read the rings

- **Center** shows total CPU usage across all logical processors and physical RAM usage.
- **Eight inner rings** show logical CPUs 0 through 7, from the inside out. The lit fraction of each ring shows its load. The ring count is fixed. Missing cores stay unlit and additional cores only contribute to the total.
- **Outer ring** shows RAM usage clockwise from the top. It turns yellow at 80% and red at 90%, using the unrounded reading. The ring disappears if the RAM sensor is unavailable.
- **Rotating arcs** are decorative. Turn them off under **Configure Orbit CPU → Appearance** to keep the meters live without the rotation.

Click to toggle the percentages. Hover to reveal them when hidden. Use desktop edit mode to move or resize the widget.

## Development

The widget requires the KDE `org.kde.ksysguard.sensors` QML module and a Qt Quick renderer with shader support. After editing the fragment shader, rebuild it with Qt 6 Shader Tools. Adjust the Qt paths for your distribution.

```sh
/usr/lib/qt6/bin/qsb --glsl '100 es,120,150' --hlsl 50 --msl 12 \
  -o package/contents/shaders/orb.frag.qsb package/contents/shaders/orb.frag
qmllint -I /usr/lib/qt6/qml package/contents/ui/*.qml package/contents/config/config.qml
(cd package && zip -X -r ../orbit-cpu-1.1.0.plasmoid metadata.json contents)
```

## Remove

```sh
kpackagetool6 --type Plasma/Applet --remove local.orbit.cpu
```

[MIT License](LICENSE)
