import QtQuick
import QtQuick.Controls
import org.kde.kirigami as Kirigami

Kirigami.FormLayout {
    property alias cfg_showNumber: number.checked
    property alias cfg_motion: motion.checked
    CheckBox {
        id: number
        Kirigami.FormData.label: "Display:"
        text: "Always show CPU and RAM percentages"
    }
    CheckBox {
        id: motion
        text: "Animate the outer rings"
    }
}
