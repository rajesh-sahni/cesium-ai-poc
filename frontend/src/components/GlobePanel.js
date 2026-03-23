import { useEffect, useRef } from "react";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import "./GlobePanel.css";

function GlobePanel({ command }) {
  const containerRef = useRef(null);
  const viewerRef = useRef(null);

  useEffect(() => {
    try {
      Cesium.Ion.defaultAccessToken = process.env.REACT_APP_CESIUM_ION_TOKEN || "";

      const viewer = new Cesium.Viewer(containerRef.current, {
        timeline: false,
        animation: false,
        geocoder: false,
        homeButton: true,
        sceneModePicker: false,
        navigationHelpButton: false,
        baseLayerPicker: true
      });

      viewerRef.current = viewer;
    } catch (error) {
      console.error("Cesium viewer initialization failed:", error);
    }

    return () => {
      const viewer = viewerRef.current;
      if (viewer && !viewer.isDestroyed()) {
        viewer.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (!command || command.action !== "flyTo" || !command.target) return;
    if (!viewerRef.current) return;

    const { longitude, latitude, height } = command.target;
    viewerRef.current.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(longitude, latitude, height || 25000),
      duration: 2
    });

    viewerRef.current.entities.add({
      position: Cesium.Cartesian3.fromDegrees(longitude, latitude),
      point: {
        pixelSize: 12,
        color: Cesium.Color.YELLOW,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 1
      },
      label: {
        text: command.target.city || "Target",
        font: "14px sans-serif",
        pixelOffset: new Cesium.Cartesian2(0, -30),
        fillColor: Cesium.Color.WHITE,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        outlineWidth: 2
      }
    });
  }, [command]);

  return (
    <section className="globe-panel">
      <div className="globe-panel__viewer" ref={containerRef} />
    </section>
  );
}

export default GlobePanel;
