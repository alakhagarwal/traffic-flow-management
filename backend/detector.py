from ultralytics import YOLO
import cv2

# Load YOLO model
model = YOLO("yolov8n.pt")

VEHICLE_CLASSES = ["car", "truck", "bus", "motorbike", "motorcycle"]


def detect_vehicles(frame):

    results = model(frame)

    vehicle_count = 0
    ambulance_detected = False

    for r in results:

        boxes = r.boxes

        for box in boxes:

            x1, y1, x2, y2 = map(int, box.xyxy[0])

            cls = int(box.cls[0])

            label = model.names[cls]

            confidence = float(box.conf[0])

            # Detect vehicles
            if label in VEHICLE_CLASSES:

                vehicle_count += 1

                # Draw bounding box
                cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)

                text = f"{label} {confidence:.2f}"

                cv2.putText(
                    frame,
                    text,
                    (x1, y1 - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.5,
                    (0, 255, 0),
                    2
                )

            # Emergency detection
            if label == "ambulance":

                ambulance_detected = True

                cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 3)

                cv2.putText(
                    frame,
                    "AMBULANCE",
                    (x1, y1 - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.7,
                    (0, 0, 255),
                    2
                )

    return vehicle_count, ambulance_detected, frame