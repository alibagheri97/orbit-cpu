import QtQuick
import QtQuick.Layouts
import org.kde.plasma.plasmoid
import org.kde.plasma.core as PlasmaCore
import org.kde.ksysguard.sensors as Sensors
import "Memory.js" as Memory

PlasmoidItem {
    id: root
    preferredRepresentation: fullRepresentation
    Plasmoid.backgroundHints: PlasmaCore.Types.NoBackground
    Layout.minimumWidth: 200
    Layout.minimumHeight: 200
    Layout.preferredWidth: 320
    Layout.preferredHeight: 320
    readonly property bool ready: total.status === Sensors.Sensor.Ready
    readonly property real load: ready ? Math.max(0, Math.min(100, Number(total.value) || 0)) : 0
    readonly property bool ramReady: ram.status === Sensors.Sensor.Ready
    readonly property real ramLoad: ramReady ? Math.max(0, Math.min(100, Number(ram.value) || 0)) : 0
    readonly property color ramTint: Memory.colorFor(ramLoad)
    property var cores: [0,0,0,0,0,0,0,0]
    toolTipMainText: "CPU · " + (ready ? Math.round(load) + "%" : "Connecting…") + "   RAM · " + (ramReady ? Math.round(ramLoad) + "%" : "Connecting…")
    toolTipSubText: "Outer ring: RAM. Yellow at 80%, red at 90%. Inner rings: CPU cores. Click to pin the readings."
    Accessible.name: (ready ? "CPU usage " + Math.round(load) + " percent" : "CPU sensor unavailable") + (ramReady ? ", RAM usage " + Math.round(ramLoad) + " percent" : ", RAM sensor unavailable")
    Sensors.Sensor { id: total; sensorId: "cpu/all/usage"; updateRateLimit: 1000 }
    Sensors.Sensor { id: ram; sensorId: "memory/physical/usedPercent"; updateRateLimit: 1000 }
    Repeater {
        model: 8
        Item {
            id: core
            required property int index
            Sensors.Sensor {
                sensorId: "cpu/cpu" + core.index + "/usage"
                updateRateLimit: 1000
                onValueChanged: {
                    let values = root.cores.slice();
                    values[core.index] = Math.max(0, Math.min(100, Number(value) || 0));
                    root.cores = values;
                }
            }
        }
    }
    fullRepresentation: Item {
        id: view
        implicitWidth: 320
        implicitHeight: 320
        property real elapsed: 0
        Timer {
            interval: 50
            running: view.visible && Plasmoid.configuration.motion
            repeat: true
            onTriggered: view.elapsed += 0.05
        }
        ShaderEffect {
            id: orb
            width: Math.min(parent.width, parent.height)
            height: width
            anchors.centerIn: parent
            property real clock: view.elapsed
            property real activity: root.load
            property real memoryUsage: root.ramReady ? root.ramLoad : -1
            property vector4d coresA: Qt.vector4d(root.cores[0], root.cores[1], root.cores[2], root.cores[3])
            property vector4d coresB: Qt.vector4d(root.cores[4], root.cores[5], root.cores[6], root.cores[7])
            property color memoryTint: root.ramTint
            Behavior on activity { NumberAnimation { duration: 600 } }
            fragmentShader: "../shaders/orb.frag.qsb"
        }
        Column {
            anchors.centerIn: parent
            spacing: 0
            opacity: hover.hovered || Plasmoid.configuration.showNumber ? 1 : 0
            Behavior on opacity { NumberAnimation { duration: 250 } }
            Text {
                anchors.horizontalCenter: parent.horizontalCenter
                text: root.ready ? Math.round(root.load) + "%" : "—"
                color: "#edfffc"
                font.family: "Noto Sans"
                font.pixelSize: orb.width * 0.09
                font.weight: Font.Light
                style: Text.Outline; styleColor: "#50202c40"
            }
            Text {
                anchors.horizontalCenter: parent.horizontalCenter
                text: "CPU"
                color: "#91b4bf"
                font.pixelSize: Math.max(9, orb.width * 0.027)
                font.letterSpacing: 3
            }
            Text {
                anchors.horizontalCenter: parent.horizontalCenter
                topPadding: orb.width * 0.018
                text: "RAM " + (root.ramReady ? Math.round(root.ramLoad) + "%" : "—")
                color: root.ramTint
                font.pixelSize: Math.max(9, orb.width * 0.029)
                font.letterSpacing: 1
            }
        }
        HoverHandler { id: hover }
        TapHandler { onTapped: Plasmoid.configuration.showNumber = !Plasmoid.configuration.showNumber }
    }
}
